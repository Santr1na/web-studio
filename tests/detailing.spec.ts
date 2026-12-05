import { test, expect, type Page } from '@playwright/test';
import { trackErrors, expectNoHorizontalScroll, expectImagesLoaded, countH1, parseMoney } from './helpers';
import { calcEstimate, works, services } from '../src/data/detailing';

const PAGE = 'demos/detailing/';

async function open(page: Page) {
  const errors = trackErrors(page);
  await page.goto(PAGE);
  return errors;
}

test.describe('Lumen Garage — детейлинг', () => {
  test('загружается без ошибок, один h1, без горизонтальной прокрутки, все фото на месте', async ({ page }) => {
    const errors = await open(page);
    await expect(page.locator('#lg-h1')).toHaveText(/Детейлинг\s*премиум-класса/i);
    expect(await countH1(page)).toBe(1);
    await expectNoHorizontalScroll(page);
    await expectImagesLoaded(page);
    expect(errors).toEqual([]);
  });

  test('ссылка на портфолио в демо-панели', async ({ page }) => {
    await open(page);
    const back = page.getByTestId('back-to-portfolio');
    await expect(back).toBeVisible();
    await expect(back).toHaveAttribute('href', /\/web-studio\/$/);
  });

  test('мобильное меню открывается и закрывается по ссылке', async ({ page, isMobile }) => {
    test.skip(!isMobile, 'только для мобильной раскладки');
    await open(page);
    const toggle = page.locator('[data-nav-toggle]');
    const menu = page.locator('#lg-menu');
    await expect(menu).toBeHidden();
    await toggle.click();
    await expect(toggle).toHaveAttribute('aria-expanded', 'true');
    await expect(menu).toBeVisible();
    await menu.getByRole('link', { name: /Расчёт/ }).click();
    await expect(toggle).toHaveAttribute('aria-expanded', 'false');
    await expect(menu).toBeHidden();
    await expect(page.locator('#calc')).toBeInViewport();
  });

  test('каталог услуг: вкладки переключают панель', async ({ page }) => {
    await open(page);
    for (const s of [services[3], services[6], services[0]]) {
      await page.locator(`#lg-tab-${s.id}`).click();
      const panel = page.locator(`#lg-panel-${s.id}`);
      await expect(panel).toBeVisible();
      await expect(panel.locator('h3')).toHaveText(s.title);
      await expect(page.locator('.lg-svc__panel:visible')).toHaveCount(1);
    }
  });

  test('калькулятор: три набора входных данных — точные суммы и срок', async ({ page }) => {
    await open(page);
    const min = page.locator('[data-calc-min]');
    const max = page.locator('[data-calc-max]');
    const days = page.locator('[data-calc-days]');

    // 0. Начальное состояние: класс II, передняя часть PPF
    let r = calcEstimate('c2', { ppf: 'front' });
    await expect.poll(async () => parseMoney(await min.textContent())).toBe(r.min);
    await expect.poll(async () => parseMoney(await max.textContent())).toBe(r.max);

    // 1. Кроссовер: полный кузов PPF + керамика 2 слоя + тонировка
    await page.locator('.lg-class', { hasText: 'Кроссовер' }).click();
    await page.locator('[data-group-row="ppf"] label', { hasText: 'Полный кузов' }).click();
    await page.locator('[data-group-row="ceramic"] label', { hasText: '2 слоя' }).click();
    await page.locator('[data-group-row="tint"] .lg-toggle').click();
    r = calcEstimate('c3', { ppf: 'full', ceramic: 'two', tint: 'on' });
    await expect.poll(async () => parseMoney(await min.textContent())).toBe(r.min);
    await expect.poll(async () => parseMoney(await max.textContent())).toBe(r.max);
    await expect(days).toHaveText(new RegExp(`^${r.days} `));
    await expect(page.locator('[data-calc-lines] li')).toHaveCount(3);

    // 2. Компакт: без плёнки, восстановительная полировка + салон
    await page.locator('.lg-class', { hasText: 'Компакт' }).click();
    await page.locator('[data-group-row="ppf"] label', { hasText: 'Нет' }).click();
    await page.locator('[data-group-row="ceramic"] label', { hasText: 'Нет' }).click();
    await page.locator('[data-group-row="tint"] .lg-toggle').click();
    await page.locator('[data-group-row="polish"] label', { hasText: 'Восстановительная' }).click();
    await page.locator('[data-group-row="interior"] .lg-toggle').click();
    r = calcEstimate('c1', { polish: 'deep', interior: 'on' });
    await expect.poll(async () => parseMoney(await min.textContent())).toBe(r.min);
    await expect.poll(async () => parseMoney(await max.textContent())).toBe(r.max);
    await expect(days).toHaveText(new RegExp(`^${r.days} `));

    // 3. Большой внедорожник: цветная оклейка + антихром + полировка + салон
    await page.locator('.lg-class', { hasText: 'Большой внедорожник' }).click();
    await page.locator('[data-group-row="color"] .lg-toggle').click();
    await page.locator('[data-group-row="antichrome"] .lg-toggle').click();
    r = calcEstimate('c5', { color: 'on', antichrome: 'on', polish: 'deep', interior: 'on' });
    await expect.poll(async () => parseMoney(await min.textContent())).toBe(r.min);
    await expect.poll(async () => parseMoney(await max.textContent())).toBe(r.max);
    await expect(days).toHaveText(new RegExp(`^${r.days} `));
    expect(r.days).toBe(4 + 1 + 2); // кузовные последовательно, салон параллельно

    // 4. Всё снято — пустое состояние, кнопка записи недоступна
    for (const g of ['color', 'antichrome', 'interior']) await page.locator(`[data-group-row="${g}"] .lg-toggle`).click();
    await page.locator('[data-group-row="polish"] label', { hasText: 'Нет' }).click();
    await expect(page.locator('[data-calc-empty]')).toBeVisible();
    await expect(page.locator('[data-calc-book]')).toBeDisabled();
    await expect.poll(async () => parseMoney(await min.textContent())).toBe(0);
  });

  test('«Добавить в расчёт» из каталога выбирает услугу в калькуляторе', async ({ page }) => {
    await open(page);
    await page.locator('#lg-tab-polish').click();
    await page.locator('#lg-panel-polish [data-calc-add]').click();
    await expect(page.locator('input[name="g-polish"][value="light"]')).toBeChecked();
    const r = calcEstimate('c2', { ppf: 'front', polish: 'light' });
    await expect.poll(async () => parseMoney(await page.locator('[data-calc-min]').textContent())).toBe(r.min);
  });

  test('работы: фильтры по кузову и виду работ, пустой результат, лайтбокс', async ({ page }) => {
    await open(page);
    const visible = page.locator('.lg-work:visible');
    await expect(visible).toHaveCount(works.length);

    await page.locator('[data-group="body"][data-value="sport"]').click();
    await expect(visible).toHaveCount(works.filter((w) => w.body === 'sport').length);

    await page.locator('[data-group="service"][data-value="ceramic"]').click();
    await expect(visible).toHaveCount(works.filter((w) => w.body === 'sport' && w.tags.includes('ceramic')).length);
    await expect(page.locator('[data-filter-count]')).toHaveText(
      String(works.filter((w) => w.body === 'sport' && w.tags.includes('ceramic')).length),
    );

    await page.locator('[data-group="body"][data-value="suv"]').click();
    await expect(visible).toHaveCount(0);
    await expect(page.locator('[data-filter-empty]')).toBeVisible();

    await page.locator('[data-group="service"][data-value="all"]').click();
    await expect(visible).toHaveCount(works.filter((w) => w.body === 'suv').length);

    await visible.first().locator('a[data-lightbox]').click();
    const dlg = page.locator('dialog.ws-lightbox');
    await expect(dlg).toBeVisible();
    await expect(dlg.locator('img')).toHaveAttribute('src', /.+/);
    await page.keyboard.press('Escape');
    await expect(dlg).toBeHidden();
  });

  test('«до / после» двигает шторку', async ({ page }) => {
    await open(page);
    const range = page.locator('[data-ba-range]');
    await range.fill('20');
    await expect(page.locator('[data-ba]')).toHaveAttribute('style', /--ba:\s*20%/);
  });

  test('пустая форма записи не отправляется', async ({ page }) => {
    await open(page);
    await page.locator('.lg-book button[type="submit"]').click();
    await expect(page.locator('#lg-name')).toHaveAttribute('aria-invalid', 'true');
    await expect(page.locator('[data-demo-result]')).toBeHidden();
  });

  test('полный сценарий: расчёт → запись → демо-результат', async ({ page }) => {
    await open(page);
    await page.locator('.lg-class', { hasText: 'Спорткар' }).click();
    await page.locator('[data-group-row="ceramic"] label', { hasText: '1 слой' }).click();
    const r = calcEstimate('c4', { ppf: 'front', ceramic: 'one' });
    await page.locator('[data-calc-book]').click();

    await expect(page.locator('#booking')).toBeInViewport();
    const est = page.locator('#lg-estimate');
    await expect(est).toBeVisible();
    await expect(est).toHaveValue(new RegExp(`Итого ${r.min.toLocaleString('ru-RU')}`.replace(/\s/g, '\\s')));
    await expect(page.locator('#lg-class')).toHaveValue('IV · Спорткар');

    await page.locator('#lg-name').fill('Андрей');
    await page.locator('#lg-phone').fill('+7 900 000-00-00');
    await page.locator('#lg-car').fill('Porsche 911, 2021');

    // без времени форма не уходит
    await page.locator('.lg-dates .ds-day:not(.is-off)').nth(1).click();
    await page.locator('.lg-book button[type="submit"]').click();
    await expect(page.locator('[data-demo-result]')).toBeHidden();

    await expect(page.locator('.lg-slot').first()).toBeVisible();
    const free = page.locator('.lg-slot:not(.is-busy)');
    expect(await free.count()).toBeGreaterThan(0);
    const time = (await free.first().locator('input').getAttribute('value'))!;
    await free.first().click();
    await page.locator('#lg-comment').fill('Скол на капоте');
    await page.locator('.lg-book button[type="submit"]').click();

    const res = page.locator('[data-demo-result]');
    await expect(res).toBeVisible();
    await expect(res).toContainText('Запись сформирована');
    await expect(res).toContainText('Андрей');
    await expect(res).toContainText('Porsche 911');
    await expect(res).toContainText(time);
    await expect(res).toContainText('Спорткар');
    await expect(res).toContainText('не отправлены');
  });
});
