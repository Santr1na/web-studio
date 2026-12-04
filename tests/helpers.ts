import { expect, type Page } from '@playwright/test';

/** Собирает ошибки JS и консоли страницы. Вызывать до page.goto. */
export function trackErrors(page: Page) {
  const errors: string[] = [];
  page.on('pageerror', (e) => errors.push(`pageerror: ${e.message}`));
  page.on('console', (m) => { if (m.type() === 'error') errors.push(`console: ${m.text()}`); });
  // запросы dev-тулбара Astro/Vite в режиме разработки не считаем ошибками сайта
  const devNoise = (u: string) => /\/(node_modules\/\.vite|@vite|@id|__astro_dev_toolbar)/.test(u);
  page.on('requestfailed', (r) => { if (!devNoise(r.url())) errors.push(`requestfailed: ${r.url()}`); });
  page.on('response', (r) => { if (r.status() >= 400 && !devNoise(r.url())) errors.push(`HTTP ${r.status()}: ${r.url()}`); });
  return errors;
}

export async function expectNoHorizontalScroll(page: Page) {
  const overflow = await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth);
  expect(overflow, 'горизонтальная прокрутка').toBeLessThanOrEqual(1);
}

/** Прокручивает страницу (lazy-изображения) и проверяет, что все <img> загрузились. */
export async function expectImagesLoaded(page: Page) {
  await page.evaluate(async () => {
    for (let y = 0; y < document.body.scrollHeight; y += 500) { window.scrollTo(0, y); await new Promise((r) => setTimeout(r, 30)); }
    window.scrollTo(0, 0);
  });
  await page.waitForLoadState('networkidle');
  const broken = await page.evaluate(async () => {
    // ждём все видимые изображения (после прокрутки lazy-картинки уже запрошены)
    const imgs = [...document.images].filter((i) => !i.closest('[hidden]'));
    await Promise.all(imgs.map((i) => (i.complete ? null : new Promise((r) => { i.onload = i.onerror = r; setTimeout(r, 5000); }))));
    return [...document.images].filter((i) => i.complete && i.naturalWidth === 0 && !i.closest('[hidden]')).map((i) => i.currentSrc || i.src);
  });
  expect(broken, 'незагруженные изображения').toEqual([]);
}

/** Количество h1 в документе (без shadow DOM dev-тулбара Astro). */
export async function countH1(page: Page) {
  return page.evaluate(() => document.querySelectorAll('h1').length);
}

/** Читает число из текста вида «12 500 ₽». */
export function parseMoney(text: string | null): number {
  return Number((text || '').replace(/[^\d]/g, ''));
}
