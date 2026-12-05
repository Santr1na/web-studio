// Скриншоты всех сайтов для портфолио, Open Graph и визуальной проверки.
// Запуск: npm run build && npm run preview (в другом терминале), затем npm run screenshots
// или: BASE_URL=https://santr1na.github.io/web-studio/ npm run screenshots -- --only=detailing --no-assets
import { chromium } from 'playwright';
import { mkdir } from 'node:fs/promises';

const BASE = (process.env.BASE_URL || 'http://localhost:4321/web-studio/').replace(/\/?$/, '/');
const args = process.argv.slice(2);
const only = (args.find((a) => a.startsWith('--only=')) || '').split('=')[1]?.split(',').filter(Boolean);
const writeAssets = !args.includes('--no-assets'); // превью для портфолио и OG
const outDir = (args.find((a) => a.startsWith('--out=')) || '').split('=')[1] || 'screenshots';

const demos = ['detailing', 'tire-service', 'auto-service', 'restaurant', 'beauty', 'dental', 'construction', 'fitness'];
const HIDE = `.ws-demobar, astro-dev-toolbar { display: none !important; }`;
const MAX_FULL = 16000; // CSS px; длиннее — обрезаем

async function settle(page) {
  await page.evaluate(async () => {
    const h = () => document.documentElement.scrollHeight;
    for (let y = 0; y < h(); y += 500) { window.scrollTo(0, y); await new Promise((r) => setTimeout(r, 60)); }
    window.scrollTo(0, 0);
    // скрытые lazy-картинки (display:none) никогда не загрузятся — ждём не дольше 4 секунд
    const wait = Promise.all([...document.images].map((i) => (i.complete ? 0 : new Promise((r) => { i.onload = i.onerror = r; }))));
    await Promise.race([wait, new Promise((r) => setTimeout(r, 4000))]);
    await document.fonts.ready;
  });
  await page.waitForTimeout(400);
}

async function shoot(browser, url, viewport, mobile, jobs, hideBar) {
  const ctx = await browser.newContext({
    viewport, deviceScaleFactor: mobile ? 2 : 1, isMobile: mobile, hasTouch: mobile, reducedMotion: 'reduce', locale: 'ru-RU',
  });
  const page = await ctx.newPage();
  const errors = [];
  page.on('pageerror', (e) => errors.push(e.message));
  await page.goto(url, { waitUntil: 'networkidle' });
  if (hideBar) await page.addStyleTag({ content: HIDE });
  await settle(page);
  for (const j of jobs) {
    if (j.full) {
      const height = await page.evaluate(() => document.documentElement.scrollHeight);
      await page.screenshot({ path: j.path, type: 'jpeg', quality: j.q || 78, fullPage: true, clip: height > MAX_FULL ? { x: 0, y: 0, width: viewport.width, height: MAX_FULL } : undefined });
    } else {
      await page.screenshot({ path: j.path, type: 'jpeg', quality: j.q || 84 });
    }
  }
  const overflow = await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth);
  await ctx.close();
  return { errors, overflow };
}

const browser = await chromium.launch();
await mkdir('src/assets/screens', { recursive: true });
await mkdir('public/og', { recursive: true });
const report = [];
const targets = [{ slug: 'portfolio', path: '' }, ...demos.map((s) => ({ slug: s, path: `demos/${s}/` }))].filter((t) => !only || only.includes(t.slug));

for (const t of targets) {
  const url = BASE + t.path;
  const dir = `${outDir}/${t.slug}`;
  await mkdir(dir, { recursive: true });
  const isDemo = t.slug !== 'portfolio';
  // 1. Для отчёта — как видит пользователь (с панелью демо)
  const d = await shoot(browser, url, { width: 1440, height: 900 }, false, [
    { path: `${dir}/desktop.jpg` },
    { path: `${dir}/desktop-full.jpg`, full: true },
  ], false);
  const m = await shoot(browser, url, { width: 390, height: 844 }, true, [
    { path: `${dir}/mobile.jpg` },
    { path: `${dir}/mobile-full.jpg`, full: true, q: 70 },
  ], false);
  // 2. Превью для портфолио и OG — без служебной панели
  if (writeAssets) {
    if (isDemo) {
      await shoot(browser, url, { width: 1440, height: 900 }, false, [
        { path: `src/assets/screens/${t.slug}-desktop.jpg`, q: 86 },
        { path: `src/assets/screens/${t.slug}-full.jpg`, full: true, q: 74 },
      ], true);
      await shoot(browser, url, { width: 390, height: 844 }, true, [
        { path: `src/assets/screens/${t.slug}-mobile.jpg`, q: 86 },
        { path: `src/assets/screens/${t.slug}-mobile-full.jpg`, full: true, q: 74 },
      ], true);
    }
    // обложка портфолио рисуется отдельно: node scripts/og-cover.mjs
    if (isDemo) await shoot(browser, url, { width: 1200, height: 630 }, false, [{ path: `public/og/${t.slug}.jpg`, q: 82 }], true);
  }
  report.push({ page: t.slug, overflowDesktop: d.overflow, overflowMobile: m.overflow, errors: [...d.errors, ...m.errors] });
  console.log(`✓ ${t.slug}  overflow ${d.overflow}/${m.overflow}  errors ${d.errors.length + m.errors.length}`);
}
await browser.close();
console.table(report.map((r) => ({ ...r, errors: r.errors.join(' | ').slice(0, 80) })));
