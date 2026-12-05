import { test, expect, type Page } from '@playwright/test';
import { trackErrors, expectNoHorizontalScroll, expectImagesLoaded, countH1, parseMoney } from './helpers';
import { calcVisit, formatMinutes, masters, mastersFor, servicesOf, services, salon } from '../src/data/beauty';
import { busySlots } from '../src/scripts/date-strip';

const PAGE = 'demos/beauty/';

async function open(page: Page) {
  const errors = trackErrors(page);
  await page.goto(PAGE);
  return errors;
}
const sumPrice = (page: Page) => page.locator('.ob-sum [data-sum="price"]');
const sumTime = (page: Page) => page.locator('.ob-sum [data-sum="minutes"]');
const step = (page: Page, i: number) => page.locator(`fieldset[data-step="${i}"]`);

test.describe('Охра — салон красоты', () => {
  test('загружается без ошибок, один h1, без горизонтальной прокрутки, все фото на месте', async ({ page }) => {
    const errors = await open(page);
    await expect(page.locator('#ob-h1')).toContainText('деталях');
    expect(await countH1(page)).toBe(1);
    await expectNoHorizontalScroll(page);
    await expectImagesLoaded(page);
    expect(errors).toEqual([]);
  });

  test('ссылка на портфолио в демо-панели', async ({ page }) => {
    await open(page);
    await expect(page.getByTestId('back-to-portfolio')).toHaveAttribute('href', /\/web-studio\/$/);
  });

  test('мобильное меню', async ({ page, isMobile }) => {
    test.skip(!isMobile, 'только для мобильной раскладки');
    await open(page);
    const toggle = page.locator('[data-nav-toggle]');
    const menu = page.locator('#ob-menu');
    await expect(menu).toBeHidden();
    await toggle.click();
    await expect(menu).toBeVisible();
    await expect(toggle).toHaveText(/Закрыть/);
    await menu.getByRole('link', { name: 'Мастера' }).click();
    await expect(menu).toBeHidden();
    await expect(page.locator('#masters')).toBeInViewport();
  });

  test('прайс: все услуги на месте с ценой и длительностью', async ({ page }) => {
    await open(page);
    await expect(page.locator('.ob-price__row')).toHaveCount(services.length);
    const row = page.locator('.ob-price__row', { hasText: 'Педикюр с покрытием' });
    await expect(row.locator('.ob-price__sum')).toHaveText(/3\s600\s₽/);
    await expect(row.locator('.ob-price__time')).toHaveText(formatMinutes(100));
  });

  test('мастера: фильтр по специализации', async ({ page }) => {
    await open(page);
    const visible = page.locator('.ob-master:visible');
    await expect(visible).toHaveCount(masters.length);
    for (const d of ['nails', 'face', 'hair'] as const) {
      await page.locator(`.ob-mfilter [data-value="${d}"]`).click();
      await expect(visible).toHaveCount(masters.filter((m) => m.dirs.includes(d)).length);
    }
    await page.locator('.ob-mfilter [data-value="all"]').click();
    await expect(visible).toHaveCount(masters.length);
  });

  test('галерея открывается в лайтбоксе', async ({ page }) => {
    await open(page);
    await page.locator('.ob-gitem a').nth(1).click();
    const dlg = page.locator('dialog.ws-lightbox');
    await expect(dlg).toBeVisible();
    await page.keyboard.press('ArrowRight');
    await expect(dlg.locator('figcaption')).toContainText('Иллюстрация');
    await page.keyboard.press('Escape');
    await expect(dlg).toBeHidden();
  });

  test('стоимость визита: три набора — услуга и длина волос', async ({ page }) => {
    await open(page);
    // 1. Окрашивание из прайса, длинные волосы
    await page.locator('[data-book-service="color"]').click();
    await expect(step(page, 0)).toBeVisible();
    await expect(page.locator('[data-length]')).toBeVisible();
    await page.locator('.ob-chip', { hasText: 'Длинные' }).click();
    let v = calcVisit('color', 'long');
    await expect.poll(async () => parseMoney(await sumPrice(page).textContent())).toBe(v.price);
    await expect(sumTime(page)).toHaveText(formatMinutes(v.minutes));

    // 2. Сложное окрашивание, средние
    await page.locator('#ob-q').fill('сложное');
    await expect(page.locator('[data-svc-item]:visible')).toHaveCount(1);
    await page.locator('[data-svc-item="color-x"]').click();
    await page.locator('.ob-chip', { hasText: 'Средние' }).click();
    v = calcVisit('color-x', 'medium');
    await expect.poll(async () => parseMoney(await sumPrice(page).textContent())).toBe(v.price);
    await expect(sumTime(page)).toHaveText(formatMinutes(v.minutes));

    // 3. Маникюр — длина не влияет, блок длины скрыт
    await page.locator('#ob-q').fill('маникюр');
    await expect(page.locator('[data-svc-item]:visible')).toHaveCount(services.filter((s) => /маникюр/i.test(s.title)).length);
    await page.locator('[data-svc-item="mani"]').click();
    await expect(page.locator('[data-length]')).toBeHidden();
    v = calcVisit('mani');
    await expect.poll(async () => parseMoney(await sumPrice(page).textContent())).toBe(v.price);
    await expect(sumTime(page)).toHaveText(formatMinutes(v.minutes));

    // поиск без результата
    await page.locator('#ob-q').fill('татуировка');
    await expect(page.locator('[data-svc-empty]')).toBeVisible();
  });

  test('«Записаться к мастеру» — мастер выбран заранее, услуги отфильтрованы', async ({ page }) => {
    await open(page);
    await page.locator('[data-book-master="vera"]').click();
    await expect(page.locator('[data-preset]')).toContainText('Вера Лаптева');
    await expect(page.locator('[data-svc-item]:visible')).toHaveCount(servicesOf('vera').length);
    await expect(page.locator('[data-svc-item="cut-m"]')).toBeHidden();
    await page.locator('[data-svc-item="care"]').click();
    await page.locator('[data-next]').click();
    await expect(step(page, 1)).toBeVisible();
    await expect(page.locator('input[name="master"][value="vera"]')).toBeChecked();
    await expect(page.locator('input[name="master"]')).toHaveCount(mastersFor('care').length + 1);
    await expect(page.locator('.ob-sum [data-sum="master"]')).toHaveText('Вера Лаптева');
  });

  test('занятое время зависит от мастера', async ({ page }) => {
    await open(page);
    await page.locator('[data-book-service="mani-0"]').click();
    await expect(step(page, 1)).toBeVisible();
    await page.locator('.ob-mopt', { hasText: 'Алина Мороз' }).click();
    await page.locator('[data-next]').click();
    const day = page.locator('.ob-dates .ds-day').nth(3);
    const iso = (await day.locator('input').getAttribute('value'))!;
    await day.click();
    await page.locator('[data-next]').click();
    await expect(step(page, 3)).toBeVisible();
    const busy = busySlots(iso, salon.slots, masters.findIndex((m) => m.id === 'alina') + 1);
    await expect(page.locator('.ob-slot.is-off')).toHaveCount(busy.size);
    for (const t of busy) await expect(page.locator(`.ob-slot input[value="${t}"]`)).toBeDisabled();
  });

  test('шаг нельзя пропустить, пустые контакты не отправляются', async ({ page }) => {
    await open(page);
    await page.locator('#booking').scrollIntoViewIfNeeded();
    await page.locator('[data-next]').click();
    await expect(page.locator('[data-step-err]')).toHaveText('Выберите услугу.');
    await expect(step(page, 0)).toBeVisible();

    await page.locator('[data-svc-item="mk-day"]').click();
    await page.locator('[data-next]').click();
    await page.locator('[data-next]').click(); // «любой мастер» выбран по умолчанию
    await expect(step(page, 2)).toBeVisible();
    await page.locator('[data-next]').click();
    await expect(page.locator('[data-step-err]')).toHaveText('Выберите день.');
    await page.locator('.ob-dates .ds-day').nth(2).click();
    await page.locator('[data-next]').click();
    await page.locator('.ob-slot:not(.is-off)').first().click();
    await page.locator('[data-next]').click();
    await expect(step(page, 4)).toBeVisible();
    await page.locator('[data-submit]').click();
    await expect(page.locator('#ob-name')).toHaveAttribute('aria-invalid', 'true');
    await expect(page.locator('[data-demo-result]')).toBeHidden();
  });

  test('полный сценарий записи с итоговой сводкой', async ({ page }) => {
    await open(page);
    await page.locator('[data-book-service="cut-w"]').click();
    await page.locator('.ob-chip', { hasText: 'Средние' }).click();
    await page.locator('[data-next]').click();
    await page.locator('.ob-mopt', { hasText: 'Любой мастер' }).click();
    await page.locator('[data-next]').click();
    await page.locator('.ob-dates .ds-day').nth(1).click();
    await page.locator('[data-next]').click();
    const slot = page.locator('.ob-slot:not(.is-off)').first();
    const time = (await slot.locator('input').getAttribute('value'))!;
    await slot.click();
    await expect(page.locator('.ob-sum [data-sum="master"]')).toContainText('свободна запись');
    await page.locator('[data-next]').click();
    await page.locator('#ob-name').fill('Мария');
    await page.locator('#ob-phone').fill('+7 900 000-00-00');
    await page.locator('#ob-comment').fill('Хочу сохранить длину');
    await page.locator('[data-submit]').click();

    const res = page.locator('[data-demo-result]');
    await expect(res).toBeVisible();
    const v = calcVisit('cut-w', 'medium');
    await expect(res).toContainText('Вы записаны');
    await expect(res).toContainText('Женская стрижка');
    await expect(res).toContainText('Средние');
    await expect(res).toContainText(time);
    await expect(res).toContainText('Мария');
    await expect(res).toContainText(formatMinutes(v.minutes));
    expect(parseMoney(await res.locator('div', { hasText: 'Стоимость' }).last().locator('dd').textContent())).toBe(v.price);
    await expect(res).toContainText('не отправлены');
  });
});

test('быстрая запись: выбранная услуга переносится в мастер записи', async ({ page }) => {
  await page.goto(PAGE);
  await page.locator('[data-qb-select]').selectOption('color');
  await page.locator('[data-qb-go]').click();
  await expect(page.locator('input[name="service"][value="color"]')).toBeChecked();
});
