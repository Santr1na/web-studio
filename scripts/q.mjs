// Быстрые скриншоты для визуальной проверки: node scripts/q.mjs <path> <out> [w] [h] [full] [motion]
import { chromium } from 'playwright';
const [path, out, w = '1440', h = '900', full, motion] = process.argv.slice(2);
const mobile = +w < 600;
const b = await chromium.launch();
const p = await b.newPage({ viewport: { width: +w, height: +h }, deviceScaleFactor: 1, isMobile: mobile, hasTouch: mobile, reducedMotion: motion ? 'no-preference' : 'reduce' });
const errs = []; p.on('pageerror', (e) => errs.push(e.message));
await p.goto((process.env.BASE_URL || 'http://localhost:4321/web-studio/') + path, { waitUntil: 'networkidle' });
if (full === 'full') { await p.evaluate(async () => { for (let y = 0; y < document.body.scrollHeight; y += 400) { scrollTo(0, y); await new Promise((r) => setTimeout(r, 40)); } scrollTo(0, 0); }); }
await p.waitForTimeout(motion ? +motion : 300);
await p.screenshot({ path: out, type: 'jpeg', quality: 72, fullPage: full === 'full' });
console.log(JSON.stringify({ overflow: await p.evaluate(() => document.documentElement.scrollWidth - innerWidth), errs }));
await b.close();
