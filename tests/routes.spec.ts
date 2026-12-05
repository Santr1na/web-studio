import { test, expect } from '@playwright/test';
import { projects } from '../src/data/projects';

test.describe('маршруты и ссылки', () => {
  test.skip(({ isMobile }) => isMobile, 'достаточно одного прогона на десктопе');

  test('все демо открываются по прямой ссылке, имеют noindex и панель демо', async ({ page }) => {
    for (const p of projects) {
      const res = await page.goto(`demos/${p.slug}/`);
      expect(res?.status(), p.slug).toBe(200);
      await expect(page.locator('meta[name="robots"]')).toHaveAttribute('content', /noindex/);
      await expect(page.locator('.ws-demobar__tag .ws-demobar__long')).toHaveText('Демонстрационный проект');
      expect(await page.evaluate(() => document.querySelectorAll('h1').length)).toBe(1);
      // возврат в портфолио
      const back = page.getByTestId('back-to-portfolio');
      await expect(back).toHaveAttribute('href', /\/web-studio\/$/);
    }
  });

  test('переход между демо через «Другие работы»', async ({ page }) => {
    await page.goto('demos/detailing/');
    await page.locator('.ws-demobar__more summary').click();
    await page.locator('.ws-demobar__more').getByRole('link', { name: /Зола/ }).click();
    await expect(page).toHaveURL(/demos\/restaurant\/$/);
  });

  test('нет битых внутренних ссылок', async ({ page, request, baseURL }) => {
    test.setTimeout(300_000); // обходит все страницы последовательно — по сети это дольше
    const base = new URL(baseURL!);
    const queue = [new URL('', base).toString()];
    const seen = new Set<string>();
    const broken: string[] = [];
    while (queue.length && seen.size < 400) {
      const u = queue.shift()!;
      if (seen.has(u)) continue;
      seen.add(u);
      const res = await request.get(u);
      if (res.status() >= 400) { broken.push(`${res.status()} ${u}`); continue; }
      if (!(res.headers()['content-type'] || '').includes('text/html')) continue;
      await page.goto(u);
      const hrefs = await page.$$eval('a[href], link[rel="icon"], link[rel="canonical"]', (els) => els.map((e) => (e as HTMLAnchorElement).href));
      for (const h of hrefs) {
        const abs = new URL(h, u);
        abs.hash = '';
        if (abs.origin !== base.origin || !abs.pathname.startsWith(base.pathname)) {
          // canonical указывает на боевой домен — проверяем только путь
          if (abs.pathname.startsWith(base.pathname) && abs.origin !== base.origin) queue.push(new URL(abs.pathname + abs.search, base.origin).toString());
          continue;
        }
        const s = abs.toString();
        if (!seen.has(s)) queue.push(s);
      }
    }
    expect(broken).toEqual([]);
    expect(seen.size).toBeGreaterThan(20);
  });
});

test.describe('адаптивность: 8 ширин экрана × все страницы', () => {
  test.skip(({ isMobile }) => isMobile, 'ширины задаются вручную');
  const widths = [1920, 1440, 1280, 1024, 768, 430, 390, 360];
  const pages = [
    '', 'projects/', 'services/', 'about/', 'studios/', 'contact/', 'projects/detailing/',
    ...projects.map((p) => `demos/${p.slug}/`),
    'demos/tire-service/calculator/', 'demos/restaurant/menu/', 'demos/construction/houses/sosny/',
  ];
  for (const path of pages) {
    test(`без горизонтальной прокрутки: /${path}`, async ({ page }) => {
      const bad: string[] = [];
      await page.goto(path);
      for (const w of widths) {
        await page.setViewportSize({ width: w, height: 900 });
        await page.waitForTimeout(120);
        const over = await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth);
        if (over > 1) bad.push(`${w}px: +${over}`);
      }
      expect(bad).toEqual([]);
    });
  }
});
