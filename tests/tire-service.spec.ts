import { test, expect, type Page } from '@playwright/test';
import { trackErrors, expectNoHorizontalScroll, expectImagesLoaded, parseMoney, countH1 } from './helpers';
import { calcTire, seasonSetPrice, unitPrice, type CalcInput } from '../src/data/tire-service';

const HOME = 'demos/tire-service/';
/** В dev-режиме Vite иногда прерывает загрузку собственных зависимостей тулбара — это не ошибки сайта. */
const real = (errors: string[]) => errors.filter((e) => !e.includes('/node_modules/.vite'));
const CALC = 'demos/tire-service/calculator/';

test.describe('Протектор — главная', () => {
  test('загружается без ошибок, без горизонтальной прокрутки, фото на месте', async ({ page }) => {
    const errors = trackErrors(page);
    await page.goto(HOME);
    expect(await countH1(page)).toBe(1);
    await expect(page.locator('[data-slot-time]')).toHaveText(/^\d{2}:\d{2}$/);
    await expectNoHorizontalScroll(page);
    await page.waitForLoadState('networkidle');
    expect(real(errors)).toEqual([]);
    await expectImagesLoaded(page);
    await expect(page.getByTestId('back-to-portfolio')).toHaveAttribute('href', /\/web-studio\/$/);
  });

  test('мобильное меню открывается и закрывается', async ({ page, isMobile }) => {
    test.skip(!isMobile, 'только для мобильного');
    await page.goto(HOME);
    const burger = page.locator('[data-nav-toggle]');
    await burger.click();
    await expect(burger).toHaveAttribute('aria-expanded', 'true');
    const menu = page.locator('#ts-menu');
    await expect(menu).toBeVisible();
    await menu.getByRole('link', { name: 'Филиалы' }).click();
    await expect(burger).toHaveAttribute('aria-expanded', 'false');
    await expect(menu).toBeHidden();
    await expect(page.locator('.ts-mbar')).toBeVisible();
  });

  test('прайс пересчитывается по типу авто и диаметру', async ({ page, isMobile }) => {
    await page.goto(HOME);
    const price = page.locator('[data-price]');
    const cases: [string, string, number][] = [['crossover', 'Кроссовер', 18], ['van', 'Коммерческий', 21], ['car', 'Легковой', 13]];
    for (const [id, label, d] of cases) {
      await price.getByRole('button', { name: label, exact: true }).click();
      await price.getByRole('button', { name: `Диаметр R${d}` }).click();
      expect(parseMoney(await price.locator('[data-readout-sum]').textContent())).toBe(seasonSetPrice(id as never, d as never));
      if (isMobile) {
        await expect(price.locator('.ts-table-wrap')).toBeHidden();
        expect(parseMoney(await price.locator('[data-plist="balance"]').textContent())).toBe(unitPrice('balance', id as never, d as never));
      } else {
        expect(parseMoney(await price.locator(`td[data-cell="mount"][data-col="${d}"]`).textContent())).toBe(unitPrice('mount', id as never, d as never));
        await expect(price.locator(`td[data-cell="mount"][data-col="${d}"]`)).toHaveClass(/is-on/);
      }
    }
    await expect(price.locator('[data-readout-link]')).toHaveAttribute('href', /diameter=13&type=car/);
  });

  test('фильтр и поиск услуг', async ({ page }) => {
    await page.goto(HOME);
    const root = page.locator('#services');
    const visible = root.locator('[data-filter-item]:visible');
    await expect(visible).toHaveCount(8);
    await root.getByRole('button', { name: 'Ремонт', exact: true }).click();
    await expect(visible).toHaveCount(2);
    await expect(root.locator('[data-filter-count]')).toHaveText('2');
    await root.getByRole('button', { name: 'Все', exact: true }).click();
    await root.locator('[data-filter-search]').fill('грузики');
    await expect(visible).toHaveCount(1);
    await expect(visible.first()).toContainText('Балансировка');
    await root.locator('[data-filter-search]').fill('шиповка');
    await expect(visible).toHaveCount(0);
    await expect(root.locator('[data-filter-empty]')).toBeVisible();
  });

  test('карта филиалов: выбор точки и переход к записи', async ({ page }) => {
    await page.goto(HOME);
    const map = page.locator('[data-branches]');
    await map.locator('[data-branch-pin="ring"]').click();
    await expect(map.locator('[data-branch-pin="ring"]')).toHaveAttribute('aria-pressed', 'true');
    await expect(map.locator('[data-f="name"]')).toHaveText('Филиал Кольцевой');
    await expect(map.locator('[data-f="slot"]')).toHaveText(/\d{2}:\d{2}/);
    await map.locator('[data-branch-item="south"]').click();
    await expect(map.locator('[data-f="address"]')).toHaveText('ул. Литейщиков, 41');
    await map.locator('[data-f="book"]').click();
    await expect(page).toHaveURL(/calculator\/\?branch=south/);
    await expect(page.locator('input[name="branch"][value="south"]')).toBeChecked();
  });
});

/** Инпуты визуально скрыты (оформлены плитами) — переключаем DOM-кликом, как это делает клик по label. */
async function tick(loc: import('@playwright/test').Locator, on = true) {
  await loc.evaluate((el: HTMLInputElement, want) => { if (el.checked !== want) el.click(); }, on);
}

async function setCalc(page: Page, c: CalcInput) {
  const form = page.locator('[data-calc-form]');
  await tick(form.locator(`input[name="carType"][value="${c.carType}"]`));
  await tick(form.locator(`input[name="diameter"][value="${c.diameter}"]`));
  await tick(form.locator(`input[name="wheels"][value="${c.wheels}"]`));
  for (const name of ['runflat', 'lowProfile'] as const) {
    const box = form.locator(`input[name="${name}"]`);
    if (c[name]) await tick(box); else await tick(box, false);
  }
  const all = await form.locator('input[name="services"]').all();
  for (const box of all) {
    const v = await box.getAttribute('value');
    if (c.services.includes(v as never)) await tick(box); else await tick(box, false);
  }
}

test.describe('Протектор — калькулятор и запись', () => {
  test('страница без ошибок и прокрутки, параметры из адреса подставляются', async ({ page }) => {
    const errors = trackErrors(page);
    await page.goto(`${CALC}?branch=ring&diameter=19&type=van&storage=1`);
    expect(await countH1(page)).toBe(1);
    await expect(page.locator('input[name="branch"][value="ring"]')).toBeChecked();
    await expect(page.locator('input[name="diameter"][value="19"]')).toBeChecked();
    await expect(page.locator('input[name="carType"][value="van"]')).toBeChecked();
    await expect(page.locator('input[name="services"][value="storage"]')).toBeChecked();
    const exp = calcTire({ carType: 'van', diameter: 19, wheels: 4, services: ['swap', 'mount', 'balance', 'storage'] });
    expect(parseMoney(await page.locator('[data-r-total]').textContent())).toBe(exp.total);
    await expectNoHorizontalScroll(page);
    await page.waitForLoadState('networkidle');
    expect(real(errors)).toEqual([]);
  });

  const sets: CalcInput[] = [
    { carType: 'car', diameter: 15, wheels: 4, services: ['swap', 'mount', 'balance', 'wash'] },
    { carType: 'suv', diameter: 20, wheels: 2, services: ['mount', 'balance', 'puncture', 'bead'], runflat: true },
    { carType: 'crossover', diameter: 18, wheels: 3, services: ['swap', 'bags', 'storage', 'puncture'], lowProfile: true, runflat: true },
    { carType: 'van', diameter: 16, wheels: 1, services: ['puncture'] },
  ];
  for (const [i, c] of sets.entries()) {
    test(`расчёт №${i + 1}: ${c.carType} R${c.diameter}, ${c.wheels} кол.`, async ({ page }) => {
      await page.goto(CALC);
      await setCalc(page, c);
      const exp = calcTire(c);
      expect(exp.total).toBeGreaterThan(0);
      expect(parseMoney(await page.locator('[data-r-total]').textContent())).toBe(exp.total);
      expect(parseMoney(await page.locator('[data-m-total]').textContent())).toBe(exp.total);
      await expect(page.locator('[data-r-lines] li')).toHaveCount(exp.lines.length);
      await expect(page.locator('[data-r-time]')).not.toHaveText('—');
    });
  }

  test('пустая форма не отправляется', async ({ page }) => {
    await page.goto(CALC);
    await tick(page.locator('input[name="branch"][value="north"]'));
    await tick(page.locator('input[name="time"]:not([disabled])').first());
    await page.getByRole('button', { name: 'Записаться', exact: true }).click();
    await expect(page.locator('[data-demo-result]')).toBeHidden();
    await expect(page.locator('#f-name')).toHaveAttribute('aria-invalid', 'true');
    // некорректный телефон
    await page.locator('#f-name').fill('Анна');
    await page.locator('#f-phone').fill('12');
    await page.getByRole('button', { name: 'Записаться', exact: true }).click();
    await expect(page.locator('#f-phone')).toHaveAttribute('aria-invalid', 'true');
    await expect(page.locator('[data-demo-result]')).toBeHidden();
    // без услуг тоже нельзя
    await setCalc(page, { carType: 'car', diameter: 16, wheels: 4, services: [] });
    await page.locator('#f-phone').fill('+7 900 000-00-00');
    await page.getByRole('button', { name: 'Записаться', exact: true }).click();
    await expect(page.locator('[data-demo-result]')).toBeHidden();
    await expect(page.locator('[data-svc-error]')).toBeVisible();
  });

  test('полный сценарий записи заканчивается демо-подтверждением', async ({ page }) => {
    await page.goto(CALC);
    const c: CalcInput = { carType: 'crossover', diameter: 17, wheels: 4, services: ['swap', 'mount', 'balance', 'bags'] };
    await setCalc(page, c);
    await tick(page.locator('input[name="branch"][value="river"]'));
    // первый день, где есть свободное время
    const days = page.locator('input[name="date"]:not([disabled])');
    const n = await days.count();
    for (let i = 0; i < n; i++) {
      await tick(days.nth(i));
      if (await page.locator('input[name="time"]:not([disabled])').count()) break;
    }
    const slot = page.locator('input[name="time"]:not([disabled])').first();
    const time = await slot.getAttribute('value');
    await tick(slot);
    await expect(page.locator('[data-r-when]')).toContainText(time!);
    await page.locator('#f-name').fill('Сергей');
    await page.locator('#f-phone').fill('+7 (900) 000-00-00');
    await page.locator('#f-plate').fill('А123АА 00');
    await page.getByRole('button', { name: 'Записаться', exact: true }).click();
    const res = page.locator('[data-demo-result]');
    await expect(res).toBeVisible();
    await expect(res).toContainText('Заречный');
    await expect(res).toContainText(time!);
    await expect(res).toContainText('Кроссовер');
    await expect(res).toContainText('А123АА 00');
    await expect(res).toContainText('демонстрационная форма');
    expect(parseMoney(await res.locator('dt:text("Сумма") + dd').textContent())).toBe(calcTire(c).total);
  });
});
