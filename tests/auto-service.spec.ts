import { test, expect, type Page } from '@playwright/test';
import { trackErrors, expectNoHorizontalScroll, expectImagesLoaded, parseMoney, countH1 } from './helpers';
import { calcEstimate, works, categories } from '../src/data/auto-service';

const PAGE = 'demos/auto-service/';
/** В dev-режиме панель Astro перекрывает нижнюю мобильную панель — скрываем её (в сборке её нет). */
async function go(page: Page) {
  await page.goto(PAGE);
  await page.addStyleTag({ content: 'astro-dev-toolbar{display:none!important}' });
  // ждём инициализации клиентских скриптов
  await page.waitForFunction(() => [...document.querySelectorAll('[data-filter-root]')].every((r) => r.hasAttribute('data-filter-ready')));
}
const isMobile = (page: Page) => (page.viewportSize()?.width ?? 1440) < 1024;

async function openOrder(page: Page) {
  if (isMobile(page)) {
    await page.locator('[data-order-open]').click();
    await expect(page.locator('#as-order')).toHaveAttribute('data-open', 'true');
  }
}
async function closeOrder(page: Page) {
  if (isMobile(page)) {
    await page.locator('[data-order-close]').click();
    await expect(page.locator('#as-order')).toHaveAttribute('data-open', 'false');
  }
}
async function pick(page: Page, codes: string[]) {
  for (const c of codes) await page.locator(`#chk-${c}`).check();
}
async function setClass(page: Page, id: string) {
  await openOrder(page);
  await page.locator(`#as-order label:has(input[value="${id}"])`).click();
}
async function total(page: Page) {
  return parseMoney(await page.getByTestId('estimate-total').textContent());
}

test('страница загружается без ошибок, без горизонтальной прокрутки, все фото на месте', async ({ page }) => {
  const errors = trackErrors(page);
  await go(page);
  expect(await countH1(page)).toBe(1);
  await expect(page.locator('#as-h1')).toContainText('Ремонт');
  await expectNoHorizontalScroll(page);
  await expectImagesLoaded(page);
  expect(errors).toEqual([]);
});

test('ссылка на портфолио в демо-панели', async ({ page }) => {
  await go(page);
  const back = page.getByTestId('back-to-portfolio');
  await expect(back).toBeVisible();
  await expect(back).toHaveAttribute('href', /\/web-studio\/$/);
});

test('навигация: мобильное меню или ссылки в шапке', async ({ page }) => {
  await go(page);
  if ((page.viewportSize()?.width ?? 1440) >= 1280) {
    await expect(page.locator('.as-head__nav a', { hasText: 'Прайс и смета' })).toBeVisible();
    return;
  }
  const toggle = page.locator('[data-nav-toggle]');
  await toggle.click();
  await expect(toggle).toHaveAttribute('aria-expanded', 'true');
  const menu = page.locator('#as-menu');
  await expect(menu).toBeVisible();
  await menu.getByRole('link', { name: /Вопросы/ }).click();
  await expect(toggle).toHaveAttribute('aria-expanded', 'false');
  await expect(page.locator('#faq')).toBeInViewport();
});

test('прайс: фильтр по разделу и поиск', async ({ page }) => {
  await go(page);
  const rows = page.locator('#as-price-root tr[data-work-row]:visible');
  await expect(rows).toHaveCount(works.length);

  await page.locator('[data-filter-btn][data-value="tyre"]').click();
  await expect(rows).toHaveCount(works.filter((w) => w.cat === 'tyre').length);
  await expect(page.locator('[data-work-count]')).toHaveText(String(works.filter((w) => w.cat === 'tyre').length));

  await page.locator('[data-filter-btn][data-value="all"]').click();
  await page.locator('[data-filter-search]').fill('стук');
  const expected = works.filter((w) =>
    `${w.code} ${w.name} ${w.kw ?? ''} ${categories.find((c) => c.id === w.cat)!.name}`.toLowerCase().includes('стук'),
  ).length;
  expect(expected).toBeGreaterThan(0);
  await expect(rows).toHaveCount(expected);

  await page.locator('[data-filter-search]').fill('абракадабра');
  await expect(rows).toHaveCount(0);
  await expect(page.locator('[data-filter-empty]')).toBeVisible();
});

const sets: [string[], string][] = [
  [['Д-01', 'ТО-03', 'М-01'], 'car'],
  [['СР-02', 'П-05', 'Э-01'], 'cross'],
  [['К-02', 'СР-06'], 'premium'],
  [['Ш-02', 'ТО-05', 'Д-02', 'П-01'], 'commercial'],
];
for (const [codes, cls] of sets) {
  test(`смета: ${codes.join(', ')} — класс ${cls}`, async ({ page }) => {
    await go(page);
    await pick(page, codes);
    await setClass(page, cls);
    const exp = calcEstimate(codes, cls);
    expect(exp.total).toBeGreaterThan(0);
    await expect.poll(() => total(page)).toBe(exp.total);
    await expect(page.locator('[data-order-lines] li')).toHaveCount(codes.length);
    if (isMobile(page)) await expect(page.locator('[data-order-count]')).toHaveText(String(codes.length));
    // убрать одну строку из наряда
    await page.locator(`[data-rm="${codes[0]}"]`).click();
    await expect.poll(() => total(page)).toBe(calcEstimate(codes.slice(1), cls).total);
    // очистить
    await page.locator('[data-order-clear]').click();
    await expect.poll(() => total(page)).toBe(0);
    await expect(page.locator(`#chk-${codes[1]}`)).not.toBeChecked();
  });
}

test('поиск-палитра добавляет работу в смету', async ({ page }) => {
  await go(page);
  await page.locator('.as-head__search').click();
  const dlg = page.locator('#as-palette');
  await expect(dlg).toBeVisible();
  await page.locator('#as-pal-q').fill('компрессия');
  await expect(dlg.locator('[data-pal-item]:visible')).toHaveCount(1);
  await page.keyboard.press('Enter');
  await expect(dlg.locator('[data-pal-item="Д-04"]')).toContainText('в смете');
  await page.keyboard.press('Escape');
  await expect(dlg).toBeHidden();
  await expect(page.locator('#chk-Д-04')).toBeChecked();
  await openOrder(page);
  await expect.poll(() => total(page)).toBe(calcEstimate(['Д-04'], 'car').total);
});

test('позиция на чертеже ведёт к строке прайса', async ({ page }) => {
  await go(page);
  await page.locator('.as-hero__spec a[data-goto="СР-05"]').click();
  await expect(page.locator('#w-СР-05')).toBeInViewport();
});

test('заявка: пустая форма не отправляется', async ({ page }) => {
  await go(page);
  await page.locator('form[data-demo-form] button[type="submit"]').click();
  await expect(page.locator('[data-demo-result]')).toBeHidden();
  await expect(page.locator('#rq-model')).toHaveAttribute('aria-invalid', 'true');
});

test('полный сценарий: смета → заявка → демо-результат', async ({ page }) => {
  await go(page);
  const codes = ['Д-01', 'СР-01'];
  await pick(page, codes);
  await setClass(page, 'cross');
  const sum = calcEstimate(codes, 'cross').total;
  await expect.poll(() => total(page)).toBe(sum);
  if (isMobile(page)) {
    await closeOrder(page);
    await page.locator('.as-mbar [data-order-submit]').click();
  } else {
    await page.locator('#as-order [data-order-submit]').click();
  }
  const form = page.locator('form[data-demo-form]');
  await expect(form.locator('input[name="works"]')).toHaveCount(2);
  await expect(form.locator('[data-req-works-sum]')).toContainText(String(sum).replace(/\B(?=(\d{3})+(?!\d))/g, ' '));
  await expect(form.locator('input[name="carClass"][value="cross"]')).toBeChecked();

  await form.locator('#rq-model').fill('Škoda Octavia');
  await form.locator('#rq-year').fill('2019');
  await form.locator('#rq-km').fill('98000');
  await form.locator('label.as-tag', { hasText: 'Скрип при торможении' }).click();
  await form.locator('label.ds-day:not(.is-off)').first().click();
  await form.locator('label.as-slot:has(input:not([disabled]))').first().click();
  await form.locator('#rq-name').fill('Тест');
  await form.locator('#rq-phone').fill('+7 900 000-00-00');
  await form.locator('.as-consent input').check();
  await form.locator('button[type="submit"]').click();

  const res = page.locator('[data-demo-result]');
  await expect(res).toBeVisible();
  await expect(res).toContainText('Заявка сформирована');
  await expect(res).toContainText('Škoda Octavia');
  await expect(res).toContainText('Д-01');
  await expect(res).toContainText('Кроссовер');
  await expect(res).toContainText('Скрип при торможении');
  await expect(res).toContainText('никуда не отправлены');
});

test('галерея открывается в лайтбоксе', async ({ page }) => {
  await go(page);
  await page.locator('a[data-lightbox="as-workshop"]').first().click();
  const dlg = page.locator('dialog.ws-lightbox');
  await expect(dlg).toBeVisible();
  await expect(dlg.locator('figcaption')).toContainText('иллюстрация');
  await page.keyboard.press('Escape');
  await expect(dlg).toBeHidden();
});
