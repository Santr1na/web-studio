import { test, expect, type Page } from '@playwright/test';
import { trackErrors, expectNoHorizontalScroll, expectImagesLoaded, parseMoney, countH1 } from './helpers';
import { calcBanquet, dishes, filterDishes, upcomingEvents, type BanquetInput } from '../src/data/restaurant';

const HOME = 'demos/restaurant/';
const MENU = 'demos/restaurant/menu/';

test.describe('Зола — главная', () => {
  test('загружается без ошибок, один h1, без горизонтальной прокрутки, фото на месте', async ({ page }) => {
    const errors = trackErrors(page);
    await page.goto(HOME);
    expect(await countH1(page)).toBe(1);
    await expectNoHorizontalScroll(page);
    await expectImagesLoaded(page);
    await expect(page.getByTestId('back-to-portfolio')).toHaveAttribute('href', /\/web-studio\/$/);
    expect(errors).toEqual([]);
  });

  test('мобильное меню открывается и закрывается', async ({ page }) => {
    await page.setViewportSize({ width: 390, height: 844 });
    await page.goto(HOME);
    const btn = page.locator('[data-nav-toggle]');
    await btn.click();
    await expect(btn).toHaveAttribute('aria-expanded', 'true');
    await expect(page.locator('#zl-menu')).toBeVisible();
    await page.keyboard.press('Escape');
    await expect(btn).toHaveAttribute('aria-expanded', 'false');
    await btn.click();
    await page.locator('#zl-menu a', { hasText: 'Банкеты' }).click();
    await expect(page.locator('#zl-menu')).toBeHidden();
  });

  test('карточка блюда из подборки', async ({ page }) => {
    await page.goto(HOME);
    await page.locator('#zl-tab-mains').click();
    await page.locator('#menu [data-dish="steak"]').click();
    const dlg = page.locator('dialog.zl-dialog');
    await expect(dlg).toBeVisible();
    await expect(dlg.locator('#zl-dialog-title')).toHaveText('Рибай с углей');
    await expect(dlg).toContainText('2 900');
    await page.keyboard.press('Escape');
    await expect(dlg).toBeHidden();
  });

  test('галерея интерьера открывается в лайтбоксе', async ({ page }) => {
    await page.goto(HOME);
    await page.locator('#interior a[data-lightbox]').first().click();
    const lb = page.locator('dialog.ws-lightbox');
    await expect(lb).toBeVisible();
    await lb.locator('.ws-lb-next').click();
    await expect(lb.locator('figcaption')).toContainText('Рис. 2');
    await page.keyboard.press('Escape');
    await expect(lb).toBeHidden();
  });

  test('афиша: даты всегда впереди и вечер подставляется в бронь', async ({ page }) => {
    await page.goto(HOME);
    const expected = upcomingEvents(new Date());
    const rows = page.locator('[data-event]');
    await expect(rows).toHaveCount(expected.length);
    const today = new Date(); today.setHours(0, 0, 0, 0);
    for (let i = 0; i < expected.length; i++) {
      const iso = await rows.nth(i).getAttribute('data-date');
      expect(iso).toBe(expected[i].date);
      expect(new Date(iso!).getTime()).toBeGreaterThan(today.getTime());
    }
    await rows.nth(1).locator('[data-event-book]').click();
    const form = page.locator('form[data-reserve]');
    await expect(form).toHaveAttribute('data-ready', '1');
    await expect(form.locator(`input[name="date"][value="${expected[1].date}"]`)).toBeChecked();
    await expect(form.locator(`input[name="time"][value="${expected[1].time}"]`)).toBeChecked();
    await expect(form.locator('#zl-occasion')).toHaveValue('Гастрономический вечер');
    await expect(form.locator('[data-event-note]')).toBeVisible();
    await expect(form.locator('[data-s="time"]')).toHaveText(expected[1].time);
  });

  test('бронирование стола: полный сценарий до демо-результата', async ({ page }) => {
    await page.goto(HOME);
    const form = page.locator('form[data-reserve]');
    await expect(form).toHaveAttribute('data-ready', '1');
    await form.locator('input[name="date"]').nth(1).check({ force: true });
    const free = form.locator('input[name="time"]:not([disabled])');
    expect(await free.count()).toBeGreaterThan(0);
    const time = await free.first().getAttribute('value');
    await free.first().check({ force: true });
    await form.locator('[data-step="1"]').click();
    await form.locator('[data-step="1"]').click();
    await expect(form.locator('#zl-guests')).toHaveValue('4');
    await form.locator('input[name="seat"][value="terrace"]').check({ force: true });
    await form.locator('#zl-occasion').selectOption('День рождения');
    await expect(form.locator('[data-s="seat"]')).toHaveText('Терраса');
    await expect(form.locator('[data-s="guests"]')).toHaveText('4');
    await form.locator('#zl-name').fill('Анна');
    await form.locator('#zl-phone').fill('+7 900 000-00-00');
    await form.getByRole('button', { name: 'Забронировать стол' }).click();
    const res = form.locator('[data-demo-result]');
    await expect(res).toBeVisible();
    await expect(res).toContainText('Бронь сформирована');
    await expect(res).toContainText(time!);
    await expect(res).toContainText('Терраса');
    await expect(res).toContainText('День рождения');
    await expect(res).toContainText('никуда не отправлены');
  });

  test('бронирование: пустой контакт блокирует отправку, 9+ гостей предлагает банкет', async ({ page }) => {
    await page.goto(HOME);
    const form = page.locator('form[data-reserve]');
    await expect(form).toHaveAttribute('data-ready', '1');
    await form.locator('input[name="time"]:not([disabled])').first().check({ force: true }).catch(() => {});
    await form.getByRole('button', { name: 'Забронировать стол' }).click();
    await expect(form.locator('[data-demo-result]')).toBeHidden();
    await expect(form.locator('[aria-invalid="true"]')).toHaveCount(1);
    for (let i = 0; i < 12; i++) await form.locator('[data-step="1"]').click();
    await expect(form.locator('#zl-guests')).toHaveValue('12');
    await expect(form.locator('[data-advice="banquet"]')).toBeVisible();
    await form.locator('#zl-guests').fill('3');
    await form.locator('input[name="seat"][value="bar"]').check({ force: true });
    await expect(form.locator('[data-advice="banquet"]')).toBeHidden();
    await form.locator('[data-step="1"]').click();
    await form.locator('[data-step="1"]').click();
    await expect(form.locator('[data-advice="bar-limit"]')).toBeVisible();
  });
});

async function setBanquet(page: Page, i: BanquetInput) {
  const f = page.locator('form[data-banquet]');
  await expect(f).toHaveAttribute('data-ready', '1');
  await f.locator(`input[name="hall"][value="${i.hall}"]`).check({ force: true });
  await f.locator(`input[name="format"][value="${i.format}"]`).check({ force: true });
  await f.locator('[data-bq-guests]').fill(String(i.guests));
  await f.locator('[data-bq-guests]').dispatchEvent('change');
  for (const k of ['pairing', 'welcome'] as const) {
    const box = f.locator(`input[name="${k}"]`);
    if (i[k]) await box.check(); else await box.uncheck();
  }
  return f;
}

test.describe('Зола — банкетный калькулятор', () => {
  const cases: BanquetInput[] = [
    { hall: 'fireplace', format: 'banquet', guests: 20 },
    { hall: 'terrace', format: 'chef', guests: 30, pairing: true },
    { hall: 'whole', format: 'chef', guests: 80, pairing: true, welcome: true },
    { hall: 'whole', format: 'buffet', guests: 60, welcome: true },
    { hall: 'fireplace', format: 'buffet', guests: 40 },
  ];
  for (const c of cases) {
    test(`${c.hall} / ${c.format} / ${c.guests}`, async ({ page }) => {
      await page.goto(HOME);
      const f = await setBanquet(page, c);
      const r = calcBanquet(c);
      await expect.poll(async () => parseMoney(await f.locator('[data-bq="total"]').textContent())).toBe(r.total);
      expect(parseMoney(await f.locator('[data-bq="per"]').textContent())).toBe(r.perGuest);
      expect(parseMoney(await f.locator('[data-bq="deposit"]').textContent())).toBe(r.deposit);
      await expect(f.locator('[data-bq="guests"]')).toHaveText(String(r.guests));
      await expect(f.locator('[data-bq="min"]')).toBeVisible({ visible: r.belowMin });
    });
  }

  test('заявка на банкет уходит в демо-результат, пустая — блокируется', async ({ page }) => {
    await page.goto(HOME);
    const f = await setBanquet(page, cases[1]);
    await f.getByRole('button', { name: 'Отправить заявку на банкет' }).click();
    await expect(f.locator('[data-demo-result]')).toBeHidden();
    await f.locator('#bq-name').fill('Олег');
    await f.locator('#bq-phone').fill('+7 900 000-00-00');
    const d = new Date(); d.setDate(d.getDate() + 20);
    await f.locator('#bq-date').fill(d.toISOString().slice(0, 10));
    await f.getByRole('button', { name: 'Отправить заявку на банкет' }).click();
    const res = f.locator('[data-demo-result]');
    await expect(res).toBeVisible();
    await expect(res).toContainText('Терраса');
    await expect(res).toContainText('Ужин шефа');
    await expect(res).toContainText('306 000');
  });

  test('расчёт: чистая функция', () => {
    expect(calcBanquet({ hall: 'fireplace', format: 'banquet', guests: 20 }).total).toBe(120000);
    expect(calcBanquet({ hall: 'terrace', format: 'chef', guests: 30, pairing: true }).total).toBe(306000);
    expect(calcBanquet({ hall: 'whole', format: 'chef', guests: 80, pairing: true, welcome: true }).total).toBe(888000);
    expect(calcBanquet({ hall: 'fireplace', format: 'buffet', guests: 40 }).guests).toBe(24);
  });
});

test.describe('Зола — меню', () => {
  test('страница меню без ошибок и прокрутки, фото загружены', async ({ page }) => {
    const errors = trackErrors(page);
    await page.goto(MENU);
    expect(await countH1(page)).toBe(1);
    await expectNoHorizontalScroll(page);
    await expectImagesLoaded(page);
    expect(errors).toEqual([]);
  });

  test('поиск, метки и пустое состояние', async ({ page }) => {
    await page.goto(MENU);
    await expect(page.locator('[data-filter-root]')).toHaveAttribute('data-filter-ready', '1');
    const count = page.locator('[data-filter-count]');
    await expect(count).toHaveText(String(dishes.length));
    const search = page.locator('[data-filter-search]');
    await search.fill('утин');
    await expect(count).toHaveText(String(filterDishes(dishes, 'утин').length));
    await expect(page.locator('[data-filter-item]:visible')).toHaveCount(filterDishes(dishes, 'утин').length);
    await search.fill('');
    await page.locator('[data-filter-btn][data-value="veg"]').click();
    await expect(count).toHaveText(String(filterDishes(dishes, '', 'veg').length));
    await expect(page.locator('#meat')).toBeHidden();
    await page.locator('[data-filter-btn][data-value="spicy"]').click();
    await search.fill('креветки');
    await expect(count).toHaveText(String(filterDishes(dishes, 'креветки', 'spicy').length));
    await search.fill('бургер');
    await expect(page.locator('[data-filter-empty]')).toBeVisible();
    await page.locator('[data-reset]').click();
    await expect(count).toHaveText(String(dishes.length));
    await expect(page.locator('[data-filter-btn][data-value="all"]')).toHaveAttribute('aria-pressed', 'true');
  });

  test('категории: переход и scroll-spy, карточка блюда с аллергенами', async ({ page }) => {
    await page.goto(MENU);
    await page.locator('[data-cat-link="desserts"]').click();
    await expect(page.locator('[data-cat-link="desserts"]')).toHaveAttribute('aria-current', 'true');
    await page.locator('#fish [data-dish="pasta"]').click();
    const dlg = page.locator('dialog.zl-dialog');
    await expect(dlg).toBeVisible();
    await expect(dlg).toContainText('ракообразные');
    await expect(dlg.locator('.zl-dialog__fig img')).toBeVisible();
    await dlg.locator('.zl-dialog__x').click();
    await expect(dlg).toBeHidden();
  });
});
