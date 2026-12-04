// Быстрый скриншот для визуальной проверки во время разработки.
// node scripts/shot.mjs <url> <out.jpg> [--mobile] [--full] [--w=1440] [--h=900] [--scroll=1200]
import { chromium } from 'playwright';
const [url, out, ...flags] = process.argv.slice(2);
const has = (f) => flags.includes(f);
const val = (k, d) => Number((flags.find((f) => f.startsWith(`--${k}=`)) || '').split('=')[1] || d);
const mobile = has('--mobile');
const browser = await chromium.launch();
const page = await browser.newPage({
  viewport: mobile ? { width: val('w', 390), height: val('h', 844) } : { width: val('w', 1440), height: val('h', 900) },
  deviceScaleFactor: mobile ? 2 : 1,
  isMobile: mobile,
  hasTouch: mobile,
  reducedMotion: 'reduce',
});
const errors = [];
page.on('pageerror', (e) => errors.push(e.message));
page.on('console', (m) => m.type() === 'error' && errors.push(m.text()));
await page.goto(url, { waitUntil: 'networkidle' });
const sc = val('scroll', 0);
if (sc) await page.evaluate((y) => window.scrollTo(0, y), sc);
if (has('--full')) {
  // прокручиваем, чтобы сработали lazy-изображения
  await page.evaluate(async () => { for (let y = 0; y < document.body.scrollHeight; y += 600) { window.scrollTo(0, y); await new Promise((r) => setTimeout(r, 40)); } window.scrollTo(0, 0); });
  await page.waitForTimeout(300);
}
const overflow = await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth);
await page.screenshot({ path: out, fullPage: has('--full'), type: 'jpeg', quality: 72 });
console.log(JSON.stringify({ out, overflowX: overflow, errors }));
await browser.close();
