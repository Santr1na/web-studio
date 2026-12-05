import { test, expect, type Page } from '@playwright/test';
import { trackErrors, expectNoHorizontalScroll, expectImagesLoaded, parseMoney, countH1 } from './helpers';
import { workouts, schedule, todOf, planPrice, recommend, matchClasses, spotsLeft, levelOf, type Goal, type Exp, type PlanId, type Period } from '../src/data/fitness';

const PAGE = 'demos/fitness/';
const isMobile = (page: Page) => (page.viewportSize()?.width ?? 1440) < 1024;
/** В dev-режиме панель Astro может перекрывать нижние элементы — скрываем её (в сборке её нет). */
async function go(page: Page) {
  await page.goto(PAGE);
  await page.addStyleTag({ content: 'astro-dev-toolbar{display:none!important}' });
  // ждём инициализации клиентских скриптов
  await page.waitForFunction(() => [...document.querySelectorAll('[data-filter-root]')].every((r) => r.hasAttribute('data-filter-ready')));
}

test('страница загружается без ошибок, без горизонтальной прокрутки, все фото на месте', async ({ page }) => {
  const errors = trackErrors(page);
  await go(page);
  expect(await countH1(page)).toBe(1);
  await expect(page.locator('#tp-h1')).toContainText('темпе');
  await expectNoHorizontalScroll(page);
  await expectImagesLoaded(page);
  expect(errors).toEqual([]);
});

test('ссылка на портфолио в демо-панели', async ({ page }) => {
  await go(page);
  await expect(page.getByTestId('back-to-portfolio')).toHaveAttribute('href', /\/web-studio\/$/);
});

test('навигация: мобильное меню или ссылки в шапке', async ({ page }) => {
  await go(page);
  if ((page.viewportSize()?.width ?? 1440) > 1180) {
    await expect(page.locator('.tp-head__nav a', { hasText: 'Расписание' })).toBeVisible();
    return;
  }
  const t = page.locator('[data-nav-toggle]');
  await t.click();
  await expect(t).toHaveAttribute('aria-expanded', 'true');
  await page.locator('#tp-menu').getByRole('link', { name: 'Абонементы' }).click();
  await expect(t).toHaveAttribute('aria-expanded', 'false');
  await expect(page.locator('#plans')).toBeInViewport();
});

test('анимация первого экрана отключена при reduced motion', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await go(page);
  const anim = await page.locator('.tp-h3__ph img').evaluate((el) => getComputedStyle(el).animationName);
  expect(anim).toBe('none');
  await expect(page.locator('#tp-h1')).toBeVisible();
});

test('карточка формата на первом экране включает фильтр направлений', async ({ page }) => {
  await go(page);
  await page.locator('[data-fmt="cardio"]').click();
  await expect(page.locator('#workouts [data-filter-btn][data-group="group"][data-value="cardio"]')).toHaveAttribute('aria-pressed', 'true');
});

test('направления: фильтр по нагрузке и интенсивности', async ({ page }) => {
  await go(page);
  const rows = page.locator('.tp-wo__row:visible');
  await expect(rows).toHaveCount(workouts.length);
  await page.locator('#workouts [data-group="group"][data-value="cardio"]').click();
  await expect(rows).toHaveCount(workouts.filter((w) => w.group === 'cardio').length);
  await page.locator('#workouts [data-group="level"][data-value="high"]').click();
  await expect(rows).toHaveCount(workouts.filter((w) => w.group === 'cardio' && levelOf(w.intensity) === 'high').length);
  await page.locator('#workouts [data-group="group"][data-value="mind"]').click();
  await expect(rows).toHaveCount(0);
  await expect(page.locator('#workouts [data-filter-empty]')).toBeVisible();
});

test('расписание: фильтры по направлению, тренеру и времени суток', async ({ page }) => {
  await go(page);
  const items = page.locator('#tp-sch-root .tp-cls:not([hidden])');
  const count = page.locator('#tp-sch-root [data-filter-count]');
  await expect(items).toHaveCount(schedule.length);
  await page.locator('#tp-sch-root [data-group="workout"][data-value="box"]').click();
  await page.locator('#tp-sch-root [data-group="tod"][data-value="evening"]').click();
  const exp1 = schedule.filter((e) => e.workout === 'box' && todOf(e.time) === 'evening').length;
  await expect(items).toHaveCount(exp1);
  await expect(count).toHaveText(String(exp1));
  await page.locator('#tp-sch-root [data-group="workout"][data-value="all"]').click();
  await page.locator('#tp-sch-root [data-group="tod"][data-value="all"]').click();
  await page.locator('#tp-sch-root [data-group="trainer"][data-value="es"]').click();
  await expect(items).toHaveCount(schedule.filter((e) => e.trainer === 'es').length);
  await page.locator('#tp-sch-root [data-group="tod"][data-value="morning"]').click();
  await expect(items).toHaveCount(schedule.filter((e) => e.trainer === 'es' && todOf(e.time) === 'morning').length);
});

test('расписание на телефоне переключается по дням', async ({ page }) => {
  test.skip(!isMobile(page), 'только мобильный вид');
  await go(page);
  await page.locator('[data-day-btn="5"]').click();
  await expect(page.locator('[data-day-col="5"]')).toBeVisible();
  await expect(page.locator('[data-day-col="0"]')).toBeHidden();
  await expect(page.locator('[data-day-col="5"] .tp-cls')).toHaveCount(schedule.filter((e) => e.day === 5).length);
});

async function showDay(page: Page, day: number) {
  if (isMobile(page)) await page.locator(`[data-day-btn="${day}"]`).click();
}

test('запись на занятие: место уменьшается, кнопка меняется', async ({ page }) => {
  await go(page);
  const e = schedule.find((x) => x.id === 'c0-0730')!;
  const before = spotsLeft(e);
  await showDay(page, 0);
  const li = page.locator('#tp-sch-root [data-class-id="c0-0730"]');
  await expect(li.locator('[data-spots]')).toContainText(String(before));
  await li.locator('[data-book]').click();
  const sheet = page.locator('#tp-book');
  await expect(sheet).toBeVisible();
  await expect(sheet.locator('[data-book-title]')).toHaveText('Сайкл');
  await sheet.locator('#bk-name').fill('Тест');
  await sheet.locator('#bk-phone').fill('+7 900 000-00-00');
  await sheet.locator('.tp-check input').check();
  await sheet.locator('button[type="submit"]').click();
  await expect(sheet.locator('[data-demo-result]')).toBeVisible();
  await expect(sheet.locator('[data-demo-result]')).toContainText('Вы записаны');
  await expect(sheet.locator('[data-demo-result]')).toContainText('Сайкл, Пн 07:30');
  await sheet.locator('[data-sheet-close]').click();
  await expect(li.locator('[data-spots]')).toContainText(String(before - 1));
  await expect(li.locator('[data-book]')).toHaveText('Вы записаны');
  await expect(li.locator('[data-book]')).toBeDisabled();
});

test('запись: пустая форма не отправляется, полные занятия недоступны', async ({ page }) => {
  await go(page);
  const full = schedule.find((x) => spotsLeft(x) === 0)!;
  await showDay(page, full.day);
  await expect(page.locator(`#tp-sch-root [data-book="${full.id}"]`)).toBeDisabled();
  await showDay(page, 1);
  await page.locator('#tp-sch-root [data-book="c1-1000"]').click();
  const sheet = page.locator('#tp-book');
  await sheet.locator('button[type="submit"]').click();
  await expect(sheet.locator('[data-demo-result]')).toBeHidden();
  await expect(sheet.locator('#bk-name')).toHaveAttribute('aria-invalid', 'true');
});

const planSets: [PlanId, Period][] = [['day', 'month'], ['full', 'year'], ['plus', 'year'], ['plus', 'month']];
for (const [id, period] of planSets) {
  test(`абонемент ${id}, период ${period}`, async ({ page }) => {
    await go(page);
    await page.locator(`.tp-period label:has(input[value="${period}"])`).click();
    if (isMobile(page)) await page.locator(`#pm-tab-${id}`).click();
    const price = page.locator(`[data-price="${id}"]:visible`);
    await expect(price).toHaveCount(1);
    await expect.poll(async () => parseMoney(await price.textContent())).toBe(planPrice(id, period).total);
    if (period === 'year') {
      await expect(page.locator(`[data-per="${id}"]:visible`)).toContainText(String(planPrice(id, 'year').perMonth).replace(/\B(?=(\d{3})+(?!\d))/g, ' '));
    }
  });
}

const quizSets: [Goal, Exp, number][] = [['fat', 'new', 2], ['strength', 'pro', 4], ['flex', 'mid', 3]];
for (const [goal, exp, freq] of quizSets) {
  test(`подбор программы: ${goal} / ${exp} / ${freq}`, async ({ page }) => {
    await go(page);
    const q = page.locator('[data-quiz]');
    const next = q.locator('[data-quiz-next]');
    await expect(next).toBeDisabled();
    await q.locator(`label.tp-opt:has(input[name="goal"][value="${goal}"])`).click();
    await next.click();
    await q.locator(`label.tp-opt:has(input[name="exp"][value="${exp}"])`).click();
    await next.click();
    await q.locator(`label.tp-opt:has(input[name="freq"][value="${freq}"])`).click();
    await next.click();
    const p = recommend(goal, exp, freq);
    const list = matchClasses(p);
    const res = page.locator('[data-quiz-result]');
    await expect(res).toBeVisible();
    await expect(res.locator('[data-q-name]')).toHaveText(p.name);
    await expect(res.locator('[data-q-workouts] li')).toHaveCount(p.workouts.length);
    await expect(res.locator('[data-q-count]')).toHaveText(`(${list.length})`);
    await expect(res.locator('[data-q-classes] li')).toHaveCount(Math.min(6, list.length));
    await expect(res.locator('[data-q-classes] li').first()).toHaveAttribute('data-class-id', list[0].id);
    await res.locator('[data-quiz-reset]').click();
    await expect(q).toBeVisible();
  });
}

test('пробное занятие: полный сценарий и блокировка пустой формы', async ({ page }) => {
  await go(page);
  const form = page.locator('#trial form[data-demo-form]');
  await form.locator('button[type="submit"]').click();
  await expect(form.locator('[data-demo-result]')).toBeHidden();
  await expect(form.locator('#tr-workout')).toHaveAttribute('aria-invalid', 'true');

  await form.locator('#tr-workout').selectOption('Бокс');
  await form.locator('label.ds-day:not(.is-off)').nth(1).click();
  await form.locator('.tp-seg label', { hasText: 'Вечер' }).click();
  await form.locator('#tr-name').fill('Тест');
  await form.locator('#tr-phone').fill('+7 900 000-00-00');
  await form.locator('.tp-check input').check();
  await form.locator('button[type="submit"]').click();
  const res = form.locator('[data-demo-result]');
  await expect(res).toBeVisible();
  await expect(res).toContainText('Заявка на пробное готова');
  await expect(res).toContainText('Бокс');
  await expect(res).toContainText('Вечер');
  await expect(res).toContainText('никуда не отправлены');
});

test('галерея открывается в лайтбоксе', async ({ page }) => {
  await go(page);
  await page.locator('a[data-lightbox="tp-club"]').first().click();
  const dlg = page.locator('dialog.ws-lightbox');
  await expect(dlg).toBeVisible();
  await expect(dlg.locator('figcaption')).toContainText('иллюстрация');
  await page.keyboard.press('Escape');
  await expect(dlg).toBeHidden();
});
