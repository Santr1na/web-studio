import { test, expect } from '@playwright/test';
import { trackErrors, expectNoHorizontalScroll, expectImagesLoaded } from './helpers';
import { projects } from '../src/data/projects';

const pages = ['', 'projects/', 'services/', 'about/', 'contact/', ...projects.map((p) => `projects/${p.slug}/`)];

for (const path of pages) {
  test(`портфолио: /${path} открывается без ошибок`, async ({ page }) => {
    const errors = trackErrors(page);
    const res = await page.goto(path);
    expect(res?.status()).toBe(200);
    expect(await page.evaluate(() => document.querySelectorAll('h1').length)).toBe(1);
    await expectNoHorizontalScroll(page);
    await expectImagesLoaded(page);
    expect(errors).toEqual([]);
  });
}

test('главная: индекс работ ведёт на кейсы, «Открыть сайт» — на демо', async ({ page }, info) => {
  await page.goto('');
  const items = page.locator('[data-index-item]');
  await expect(items).toHaveCount(projects.length);
  if (info.project.name === 'desktop') {
    await items.nth(3).hover();
    await expect(page.locator('[data-stage="3"]')).toHaveAttribute('data-active', 'true');
    await expect(page.locator('[data-stage-link]')).toHaveAttribute('href', /demos\/restaurant\/$/);
  }
  await items.nth(1).click();
  await expect(page).toHaveURL(/projects\/tire-service\/$/);
  await page.getByRole('link', { name: 'Открыть сайт' }).first().click();
  await expect(page).toHaveURL(/demos\/tire-service\/$/);
  await expect(page.getByTestId('back-to-portfolio')).toBeVisible();
});

test('каталог: фильтр по отраслям', async ({ page }) => {
  await page.goto('projects/');
  const tiles = page.locator('[data-filter-item]');
  await expect(tiles).toHaveCount(projects.length);
  await page.getByRole('button', { name: /Автомобильный бизнес/ }).click();
  await expect(page.locator('[data-filter-item]:visible')).toHaveCount(projects.filter((p) => p.category === 'auto').length);
  await expect(page.locator('[data-filter-count]')).toHaveText('3');
  await page.getByRole('button', { name: /Рестораны/ }).click();
  await expect(page.locator('[data-filter-item]:visible')).toHaveCount(1);
  await page.getByRole('button', { name: /^Все/ }).click();
  await expect(page.locator('[data-filter-item]:visible')).toHaveCount(projects.length);
});

test('кейс: следующий проект и возврат', async ({ page }) => {
  await page.goto('projects/fitness/');
  await page.locator('.pf-next').click();
  await expect(page).toHaveURL(/projects\/detailing\/$/);
  await page.getByRole('link', { name: 'Хочу похожий сайт' }).click();
  await expect(page.locator('#inquiry textarea')).toBeInViewport();
  await page.locator('.pf-crumbs a[href$="/projects/"]').click();
  await expect(page).toHaveURL(/projects\/$/);
});

test('мобильное меню портфолио', async ({ page }, info) => {
  test.skip(info.project.name !== 'mobile', 'только мобильная версия');
  await page.goto('');
  const burger = page.locator('[data-nav-toggle]');
  await burger.click();
  await expect(burger).toHaveAttribute('aria-expanded', 'true');
  await page.locator('#pf-menu').getByRole('link', { name: 'Услуги' }).click();
  await expect(page).toHaveURL(/services\/$/);
});

test('контакты: бриф собирается из выбранных вариантов', async ({ page }) => {
  await page.goto('contact/');
  await page.getByText('Ресторан или кафе', { exact: true }).click();
  await page.getByText('Онлайн-запись', { exact: true }).click();
  await page.getByLabel('Пара слов о задаче').fill('Нужна запись на банкеты');
  const out = page.locator('[data-brief-text]');
  await expect(out).toContainText('Сфера: Ресторан или кафе.');
  await expect(out).toContainText('новый сайт, онлайн-запись');
  await expect(out).toContainText('Нужна запись на банкеты');
});
