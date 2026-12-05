import { test, expect, type Page } from '@playwright/test';
import { trackErrors, expectNoHorizontalScroll, expectImagesLoaded, parseMoney, countH1 } from './helpers';
import { calcBudget, houses, filterHouses, floorArea, type BudgetInput } from '../src/data/construction';

const HOME = 'demos/construction/';

test.describe('Рельеф — главная', () => {
  test('загружается без ошибок, один h1, без горизонтальной прокрутки, фото на месте, есть ссылка в портфолио', async ({ page }) => {
    const errors = trackErrors(page);
    await page.goto(HOME);
    expect(await countH1(page)).toBe(1);
    await expectNoHorizontalScroll(page);
    await expectImagesLoaded(page);
    await expect(page.getByTestId('back-to-portfolio')).toHaveAttribute('href', /\/web-studio\/$/);
    await expect(page.locator('.rf-footnote')).toContainText('стоковые иллюстрации');
    expect(errors).toEqual([]);
  });

  test('мобильное меню', async ({ page }) => {
    await page.setViewportSize({ width: 390, height: 844 });
    await page.goto(HOME);
    const btn = page.locator('[data-nav-toggle]');
    await btn.click();
    await expect(page.locator('#rf-menu')).toBeVisible();
    await page.keyboard.press('Escape');
    await expect(btn).toHaveAttribute('aria-expanded', 'false');
    await btn.click();
    await page.locator('#rf-menu a', { hasText: 'Бюджет' }).click();
    await expect(page.locator('#rf-menu')).toBeHidden();
  });

  test('фильтры каталога: счётчик и пустое состояние', async ({ page }) => {
    await page.goto(HOME);
    const count = page.locator('[data-filter-count]');
    const btn = (g: string, v: string) => page.locator(`[data-filter-btn][data-group="${g}"][data-value="${v}"]`);
    await expect(count).toHaveText(String(houses.length));
    await btn('floors', '1').click();
    await expect(count).toHaveText(String(filterHouses(houses, { floors: '1' }).length));
    await btn('tech', 'frame').click();
    await expect(count).toHaveText(String(filterHouses(houses, { floors: '1', tech: 'frame' }).length));
    await expect(page.locator('.rf-plate:visible .rf-plate__name')).toHaveText(['Крона']);
    await btn('floors', 'all').click();
    await btn('area', 'l').click();
    await btn('tech', 'all').click();
    await expect(count).toHaveText(String(filterHouses(houses, { area: 'l' }).length));
    await btn('tech', 'frame').click();
    await expect(count).toHaveText('0');
    await expect(page.locator('[data-filter-empty]')).toBeVisible();
    await page.locator('[data-filter-reset]').click();
    await expect(count).toHaveText(String(houses.length));
  });
});

async function setCalc(page: Page, i: BudgetInput) {
  const f = page.locator('form[data-calc]');
  await expect(f).toHaveAttribute('data-ready', '1');
  await f.locator('input[name="areaNum"]').fill(String(i.area));
  await f.locator('input[name="areaNum"]').dispatchEvent('change');
  for (const k of ['tech', 'foundation', 'roof', 'facade', 'finish'] as const) {
    await f.locator(`input[name="${k}"][value="${i[k]}"]`).evaluate((el: HTMLInputElement) => { if (!el.checked) el.click(); });
  }
  for (const box of await f.locator('input[name="options"]').all()) {
    const v = (await box.getAttribute('value')) as BudgetInput['options'][number];
    await box.evaluate((el: HTMLInputElement, on) => { if (el.checked !== on) el.click(); }, i.options.includes(v));
  }
  return f;
}

test.describe('Рельеф — калькулятор бюджета', () => {
  const cases: BudgetInput[] = [
    { area: 150, tech: 'aerated', foundation: 'strip', roof: 'metal', facade: 'plaster', finish: 'whitebox', options: [] },
    { area: 96, tech: 'frame', foundation: 'piles', roof: 'metal', facade: 'wood', finish: 'shell', options: ['terrace'] },
    { area: 240, tech: 'glulam', foundation: 'slab', roof: 'seam', facade: 'wood', finish: 'turnkey', options: ['floorHeat', 'sauna', 'smart'] },
    { area: 320, tech: 'brick', foundation: 'slab', roof: 'flat', facade: 'clinker', finish: 'turnkey', options: ['garage', 'utilities', 'terrace'] },
  ];
  for (const c of cases) {
    test(`${c.area} м², ${c.tech}, ${c.finish}, опций: ${c.options.length}`, async ({ page }) => {
      await page.goto(HOME);
      const f = await setCalc(page, c);
      const r = calcBudget(c);
      await expect.poll(async () => parseMoney(await f.locator('[data-out="min"]').textContent())).toBe(r.min);
      expect(parseMoney(await f.locator('[data-out="max"]').textContent())).toBe(r.max);
      await expect(f.locator('[data-out="months"]')).toHaveText(String(r.months).replace('.', ','));
      await expect(f.locator('[data-area-out]')).toHaveText(String(r.area));
      expect(parseMoney(await f.locator('[data-part="walls"] .rf-bars__v').textContent())).toBe(r.parts[0].sum);
    });
  }

  test('площадь ограничена 80–350 м²', async ({ page }) => {
    await page.goto(HOME);
    const f = page.locator('form[data-calc]');
    await f.locator('input[name="areaNum"]').fill('20');
    await f.locator('input[name="areaNum"]').dispatchEvent('change');
    await expect(f.locator('[data-area-out]')).toHaveText('80');
    expect(calcBudget({ ...cases[0], area: 999 }).area).toBe(350);
  });
});

test.describe('Рельеф — проект и заявка', () => {
  test('страница «Сосны»: галерея, вкладки этажей, план, переход в калькулятор с префиллом', async ({ page }) => {
    const errors = trackErrors(page);
    await page.goto('demos/construction/houses/sosny/');
    expect(await countH1(page)).toBe(1);
    await expect(page.locator('main h1')).toHaveText('Сосны');
    await expectNoHorizontalScroll(page);
    await expectImagesLoaded(page);
    const sosny = houses.find((h) => h.slug === 'sosny')!;
    const tabs = page.getByRole('tab');
    await expect(tabs).toHaveCount(sosny.plans.length);
    await expect(page.locator('#panel-f1')).toBeVisible();
    await tabs.nth(1).click();
    await expect(page.locator('#panel-f2')).toBeVisible();
    await expect(page.locator('#panel-f1')).toBeHidden();
    await expect(page.locator('#panel-f2 .rf-rooms tfoot td')).toHaveText(floorArea(sosny.plans[1]).toLocaleString('ru-RU'));
    await page.locator('a[data-lightbox]').first().click();
    await expect(page.locator('dialog.ws-lightbox')).toBeVisible();
    await page.waitForFunction(() => { const i = document.querySelector<HTMLImageElement>('dialog.ws-lightbox img'); return !!i && i.complete && i.naturalWidth > 0; });
    await page.keyboard.press('Escape');
    await page.locator('[data-calc-link]').click();
    await expect(page).toHaveURL(/house=sosny/);
    const f = page.locator('form[data-calc]');
    await expect(f.locator('[data-area-out]')).toHaveText(String(sosny.area));
    await expect(f.locator('input[name="tech"][value="glulam"]')).toBeChecked();
    await expect(f.locator('[data-calc-house]')).toContainText('Сосны');
    await expect(page.locator('#rq-project')).toHaveValue('«Сосны», 186 м²');
    expect(errors).toEqual([]);
  });

  test('все страницы проектов открываются без ошибок', async ({ page }) => {
    const errors = trackErrors(page);
    for (const h of houses) {
      const res = await page.goto(`demos/construction/houses/${h.slug}/`);
      expect(res?.status()).toBe(200);
      await expect(page.locator('main h1')).toHaveText(h.name);
    }
    // уход со страницы обрывает догружающиеся фото — это не ошибка; JS-ошибки и HTTP ≥ 400 по-прежнему ловятся
    expect(errors.filter((e) => !e.startsWith('requestfailed:'))).toEqual([]);
  });

  test('заявка: пустая блокируется, полная — демо-результат с расчётом', async ({ page }) => {
    await page.goto(HOME);
    const form = page.locator('form[data-request]');
    await form.getByRole('button', { name: 'Отправить заявку' }).click();
    await expect(form.locator('[data-demo-result]')).toBeHidden();
    await expect(form.locator('[aria-invalid="true"]')).toHaveCount(1);
    await setCalc(page, { area: 180, tech: 'frame', foundation: 'slab', roof: 'metal', facade: 'wood', finish: 'whitebox', options: [] });
    await page.locator('[data-calc-send]').click();
    await expect(form.locator('[data-estimate-box]')).toBeVisible();
    await form.locator('#rq-name').fill('Мария');
    await form.locator('#rq-phone').fill('+7 900 000-00-00');
    await form.locator('#rq-project').selectOption('«Крона», 124 м²');
    await form.locator('input[name="plot"][value="search"]').evaluate((el: HTMLInputElement) => el.click());
    await form.locator('input[name="consent"]').evaluate((el: HTMLInputElement) => el.click());
    await form.getByRole('button', { name: 'Отправить заявку' }).click();
    const res = form.locator('[data-demo-result]');
    await expect(res).toBeVisible();
    await expect(res).toContainText('Заявка сформирована');
    await expect(res).toContainText('«Крона», 124 м²');
    await expect(res).toContainText('Ищем участок');
    await expect(res).toContainText('180 м², каркас');
    await expect(res).toContainText('никуда не отправлены');
  });
});
