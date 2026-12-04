import { test, expect, type Locator } from '@playwright/test';
import { trackErrors, expectNoHorizontalScroll, expectImagesLoaded, countH1, parseMoney } from './helpers';
import { filterPrices, suggestForTooth, suggestForConcern, directions, doctorsFor, prices } from '../src/data/dental';

const PAGE = 'demos/dental/';
/** В dev-режиме Vite иногда прерывает загрузку собственных зависимостей тулбара — это не ошибки сайта. */
const real = (errors: string[]) => errors.filter((e) => !e.includes('/node_modules/.vite'));
/** Радио/чекбоксы визуально скрыты (оформлены плашками) — переключаем DOM-кликом, как клик по label. */
async function tick(loc: Locator, on = true) {
  await loc.evaluate((el: HTMLInputElement, want) => { if (el.checked !== want) el.click(); }, on);
}

test.describe('Тридцать два', () => {
  test('загружается без ошибок, без горизонтальной прокрутки, фото на месте', async ({ page }) => {
    const errors = trackErrors(page);
    await page.goto(PAGE);
    expect(await countH1(page)).toBe(1);
    await expectNoHorizontalScroll(page);
    await page.waitForLoadState('networkidle');
    expect(real(errors)).toEqual([]);
    await expectImagesLoaded(page);
    await expect(page.getByTestId('back-to-portfolio')).toHaveAttribute('href', /\/web-studio\/$/);
    await expect(page.locator('.dn-tooth')).toHaveCount(32);
  });

  test('мобильное меню', async ({ page, isMobile }) => {
    test.skip(!isMobile, 'только для мобильного');
    await page.goto(PAGE);
    const burger = page.locator('[data-nav-toggle]');
    await burger.click();
    await expect(burger).toHaveAttribute('aria-expanded', 'true');
    await expect(page.locator('#dn-menu')).toBeVisible();
    await page.locator('#dn-menu').getByRole('link', { name: 'Цены' }).click();
    await expect(page.locator('#dn-menu')).toBeHidden();
    await expect(page.locator('.dn-mbar')).toBeVisible();
  });

  test('схема зубов: выбор зуба и жалобы даёт подсказку', async ({ page }) => {
    await page.goto(PAGE);
    const arch = page.locator('[data-arch]');
    for (const fdi of [36, 11, 48]) {
      await arch.locator(`.dn-tooth[data-fdi="${fdi}"]`).click();
      await expect(arch.locator(`.dn-tooth[data-fdi="${fdi}"]`)).toHaveAttribute('aria-pressed', 'true');
      const s = suggestForTooth(fdi);
      await expect(arch.locator('[data-hint-title]')).toHaveText(s.title);
      await expect(arch.locator('[data-hint-dirs] li')).toHaveCount(s.directions.length);
      await expect(arch.locator('[data-hint-dirs]')).toContainText(directions.find((d) => d.id === s.directions[0])!.name);
    }
    // клавиатура: стрелка вправо переносит фокус, Enter выбирает
    await arch.locator('.dn-tooth[data-fdi="11"]').focus();
    await page.keyboard.press('ArrowRight');
    await page.keyboard.press('Enter');
    await expect(arch.locator('.dn-tooth[data-fdi="21"]')).toHaveAttribute('aria-pressed', 'true');
    // жалоба
    await arch.getByRole('button', { name: 'Неровные зубы' }).click();
    const c = suggestForConcern('crooked');
    await expect(arch.locator('[data-hint-title]')).toHaveText(c.title);
    await expect(arch.locator('.dn-tooth.is-hl')).toHaveCount(c.teeth!.length);
  });

  test('«Записаться с этим вопросом» заполняет запись', async ({ page }) => {
    await page.goto(PAGE);
    await page.locator('[data-arch]').getByRole('button', { name: 'Нет зуба' }).click();
    await page.locator('[data-hint-book]').click();
    await expect(page.locator('input[name="direction"][value="implant"]')).toBeChecked();
    await expect(page.locator('[data-reason-note]')).toContainText('Нет зуба');
    await expect(page.locator('[data-step="1"]')).toBeVisible();
    // в списке только подходящие врачи + «любой»
    await expect(page.locator('[data-docs] label:visible')).toHaveCount(doctorsFor('implant').length + 1);
  });

  test('фильтр направлений и смена фото', async ({ page }) => {
    await page.goto(PAGE);
    const root = page.locator('#directions');
    await root.getByRole('button', { name: 'Ортодонтия', exact: true }).click();
    await expect(root.locator('[data-filter-item]:visible')).toHaveCount(directions.filter((d) => d.cat === 'ortho').length);
    await expect(root.locator('[data-photo-cat="ortho"]')).toBeVisible();
    await root.getByRole('button', { name: 'Детская', exact: true }).click();
    await expect(root.locator('[data-filter-item]:visible')).toHaveCount(1);
    await root.getByRole('button', { name: 'Все', exact: true }).click();
    await expect(root.locator('[data-filter-item]:visible')).toHaveCount(directions.length);
  });

  test('прайс: поиск и фильтр', async ({ page }) => {
    await page.goto(PAGE);
    const root = page.locator('#prices');
    const rows = root.locator('[data-filter-item]:visible');
    await expect(rows).toHaveCount(prices.length);
    const cases: [string, 'all' | 'treatment' | 'implant' | 'kids'][] = [['каналы', 'all'], ['снимок', 'all'], ['', 'implant'], ['лечение', 'kids']];
    for (const [q, cat] of cases) {
      await root.getByRole('button', { name: cat === 'all' ? 'Все' : { treatment: 'Лечение', implant: 'Имплантация', kids: 'Детская' }[cat], exact: true }).click();
      await root.locator('[data-filter-search]').fill(q);
      const exp = filterPrices(q, cat);
      await expect(rows).toHaveCount(exp.length);
      await expect(root.locator('[data-filter-count]')).toHaveText(String(exp.length));
      if (exp.length) expect(parseMoney(await rows.first().locator('.dn-plist__price').textContent())).toBe(exp[0].price);
    }
    await root.locator('[data-filter-search]').fill('виниры');
    await expect(rows).toHaveCount(0);
    await expect(root.locator('[data-filter-empty]')).toBeVisible();
  });

  test('врачи: вкладки и запись к врачу', async ({ page }) => {
    await page.goto(PAGE);
    await page.getByRole('tab', { name: /Мария Ким/ }).click();
    const panel = page.locator('#dn-doc-kim');
    await expect(panel).toBeVisible();
    await expect(panel).toContainText('Вымышленный специалист');
    await panel.getByRole('button', { name: 'Записаться к врачу' }).click();
    await expect(page.locator('input[name="doctor"][value="kim"]')).toBeChecked();
    await expect(page.locator('input[name="direction"][value="hygiene"]')).toBeChecked();
    await expect(page.locator('[data-step="2"]')).toBeVisible();
  });

  test('шаг без выбора не пропускает дальше, пустые контакты не отправляются', async ({ page }) => {
    await page.goto(PAGE);
    const form = page.locator('[data-book-form]');
    await form.locator('[data-next]').click();
    await expect(form.locator('[data-step="0"]')).toBeVisible();
    await expect(form.locator('[data-step="0"] [data-err]')).toBeVisible();
    await tick(form.locator('input[name="direction"][value="checkup"]'));
    await form.locator('[data-next]').click();
    await tick(form.locator('input[name="doctor"][value="any"]'));
    await form.locator('[data-next]').click();
    await form.locator('[data-next]').click();
    await expect(form.locator('[data-step="2"] [data-err]')).toBeVisible();
    await tick(form.locator('input[name="date"]:not([disabled])').nth(1));
    await tick(form.locator('input[name="time"]:not([disabled])').first());
    await form.locator('[data-next]').click();
    await form.locator('#dn-phone').fill('12');
    await form.getByRole('button', { name: 'Записаться', exact: true }).click();
    await expect(page.locator('[data-demo-result]')).toBeHidden();
    await expect(form.locator('#dn-name')).toHaveAttribute('aria-invalid', 'true');
    await form.locator('#dn-name').fill('Ольга');
    await form.getByRole('button', { name: 'Записаться', exact: true }).click();
    await expect(form.locator('#dn-phone')).toHaveAttribute('aria-invalid', 'true');
    await expect(page.locator('[data-demo-result]')).toBeHidden();
  });

  test('полный сценарий записи заканчивается демо-сводкой', async ({ page }) => {
    await page.goto(PAGE);
    const form = page.locator('[data-book-form]');
    await page.locator('[data-arch] .dn-tooth[data-fdi="46"]').click();
    await page.locator('[data-hint-book]').click();
    await expect(form.locator('input[name="direction"][value="caries"]')).toBeChecked();
    await tick(form.locator('input[name="doctor"][value="melnikova"]'));
    await form.locator('[data-next]').click();
    // ищем день, когда врач принимает и есть свободное время
    const days = form.locator('input[name="date"]:not([disabled])');
    const n = await days.count();
    for (let i = 0; i < n; i++) {
      await tick(days.nth(i));
      if (await form.locator('input[name="time"]:not([disabled])').count()) break;
    }
    const slot = form.locator('input[name="time"]:not([disabled])').first();
    const time = await slot.getAttribute('value');
    await tick(slot);
    await expect(page.locator('[data-s="when"]')).toContainText(time!);
    await expect(page.locator('[data-s="price"]')).toContainText('4 800');
    await form.locator('[data-next]').click();
    await form.locator('#dn-name').fill('Ольга');
    await form.locator('#dn-phone').fill('+7 (900) 000-00-00');
    await tick(form.locator('input[name="anxious"]'));
    await form.getByRole('button', { name: 'Записаться', exact: true }).click();
    const res = page.locator('[data-demo-result]');
    await expect(res).toBeVisible();
    for (const t of ['Лечение кариеса', 'Анна Мельникова', time!, 'Ольга', 'Зуб 46', 'Волнуюсь', 'данные никуда не отправлены']) await expect(res).toContainText(t);
  });
});
