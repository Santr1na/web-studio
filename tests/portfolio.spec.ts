import { test, expect } from '@playwright/test';
import { trackErrors, expectNoHorizontalScroll, expectImagesLoaded } from './helpers';
import { projects } from '../src/data/projects';

const pages = ['', 'projects/', 'services/', 'about/', 'studios/', 'contact/', ...projects.map((p) => `projects/${p.slug}/`)];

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

test('витрина: компьютер и телефон показывают один проект и переключаются синхронно', async ({ page }) => {
  await page.goto('');
  const show = page.locator('[data-show]');
  const laptop = page.locator('.pf-show__screen [data-slide][data-active="true"]');
  const phone = page.locator('.pf-show__pscreen [data-slide][data-active="true"]');
  // по умолчанию видны оба устройства с первым проектом
  await expect(show).toHaveAttribute('data-view', 'both');
  await expect(page.locator('.pf-show__laptop')).toBeVisible();
  await expect(page.locator('.pf-show__phone')).toBeVisible();
  await expect(laptop).toHaveCount(1);
  await expect(laptop).toHaveAttribute('data-slide', '0');
  await expect(phone).toHaveAttribute('data-slide', '0');
  await expect(page.locator('[data-show-n]')).toHaveText('01');
  await expect(page.locator('[data-show-open]')).toHaveAttribute('href', /demos\/detailing\/$/);
  // стрелка вперёд
  await page.locator('[data-show-next]').click();
  await expect(laptop).toHaveAttribute('data-slide', '1');
  await expect(phone).toHaveAttribute('data-slide', '1');
  await expect(page.locator('[data-show-n]')).toHaveText('02');
  await expect(page.locator('[data-show-title]')).toHaveText(projects[1].name);
  await expect(page.locator('[data-show-name]')).toHaveAttribute('href', /demos\/tire-service\/$/);
  await expect(page.locator('[data-show-desc]')).toHaveText(projects[1].niche);
  // назад с первого — на последний
  await page.locator('[data-show-prev]').click();
  await page.locator('[data-show-prev]').click();
  await expect(page.locator('[data-show-n]')).toHaveText(String(projects.length).padStart(2, '0'));
  await expect(phone).toHaveAttribute('data-slide', String(projects.length - 1));
  // миниатюра
  const thumbs = page.locator('[data-show-to]');
  await expect(thumbs).toHaveCount(projects.length);
  await thumbs.nth(3).click();
  await expect(thumbs.nth(3)).toHaveAttribute('aria-pressed', 'true');
  await expect(laptop).toHaveAttribute('data-slide', '3');
  await expect(phone).toHaveAttribute('data-slide', '3');
  await expect(page.locator('[data-show-open]')).toHaveAttribute('href', /demos\/restaurant\/$/);
  // клавиатура: стрелка вправо на миниатюре
  await thumbs.nth(3).focus();
  await page.keyboard.press('ArrowRight');
  await expect(laptop).toHaveAttribute('data-slide', '4');
  await expect(thumbs.nth(4)).toBeFocused();
  // «Открыть проект» ведёт на настоящий демо-сайт
  await page.locator('[data-show-open]').click();
  await expect(page).toHaveURL(/demos\/beauty\/$/);
  await expect(page.getByTestId('back-to-portfolio')).toBeVisible();
});

test('витрина: «Десктоп» и «Мобайл» увеличивают одно превью, повторное нажатие возвращает оба', async ({ page }) => {
  await page.goto('');
  const show = page.locator('[data-show]');
  const desk = page.locator('[data-view-btn="desktop"]');
  const mob = page.locator('[data-view-btn="mobile"]');
  await mob.click();
  await expect(show).toHaveAttribute('data-view', 'mobile');
  await expect(mob).toHaveAttribute('aria-pressed', 'true');
  await expect(page.locator('.pf-show__phone')).toBeVisible();
  await desk.click();
  await expect(show).toHaveAttribute('data-view', 'desktop');
  await expect(mob).toHaveAttribute('aria-pressed', 'false');
  await expect(page.locator('.pf-show__phone')).toBeHidden();
  await desk.click();
  await expect(show).toHaveAttribute('data-view', 'both');
  await expect(page.locator('.pf-show__phone')).toBeVisible();
  // переключение проекта в увеличенном режиме не сбрасывает режим и меняет обе картинки
  await mob.click();
  await page.locator('[data-show-next]').click();
  await expect(show).toHaveAttribute('data-view', 'mobile');
  await expect(page.locator('.pf-show__pscreen [data-slide][data-active="true"]')).toHaveAttribute('data-slide', '1');
  await expect(page.locator('.pf-show__screen [data-slide][data-active="true"]')).toHaveAttribute('data-slide', '1');
});

test('витрина: свайп по устройствам на телефоне, без автопрокрутки', async ({ page }, info) => {
  test.skip(info.project.name !== 'mobile', 'жест проверяется в мобильном профиле');
  await page.goto('');
  const n = page.locator('[data-show-n]');
  await page.waitForTimeout(3000);
  await expect(n).toHaveText('01');
  const box = (await page.locator('[data-show-stage]').boundingBox())!;
  await page.locator('[data-show-stage]').dispatchEvent('touchstart', { touches: [{ identifier: 1, clientX: box.x + box.width * 0.8, clientY: box.y + 40 }] });
  await page.locator('[data-show-stage]').dispatchEvent('touchend', { changedTouches: [{ identifier: 1, clientX: box.x + box.width * 0.2, clientY: box.y + 46 }] });
  await expect(n).toHaveText('02');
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

test('страница «Для веб-студий»: направления, без фиксированных цен субподряда, контакты с текстом для студии', async ({ page }) => {
  await page.goto('studios/');
  await expect(page.locator('h1')).toHaveCount(1);
  await expect(page.locator('.pf-st-list > li')).toHaveCount(8);
  await expect(page.locator('main')).not.toContainText(/субподряд[^.]*от \d/i);
  const tg = page.locator('main a[href^="https://t.me/"]').first();
  await expect(tg).toBeVisible();
  const mail = page.locator('main a[href^="mailto:"]').first();
  await expect(mail).toHaveAttribute('href', /%D1%81%D1%83%D0%B1%D0%BF%D0%BE%D0%B4%D1%80%D1%8F%D0%B4|субподряд/i);
});
