// Обложка портфолио для превью ссылки (Telegram, ВКонтакте, мессенджеры): public/og/portfolio.jpg, 1200×630.
// Собирается из локальных шрифтов и настоящих скриншотов демо. Запуск: node scripts/og-cover.mjs
import { chromium } from 'playwright';
import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';

const root = resolve('.');
const b64 = (p) => readFileSync(resolve(root, p)).toString('base64');
const font = (fam, file, w) => `@font-face{font-family:'${fam}';font-weight:${w};src:url(data:font/woff2;base64,${b64(`node_modules/@fontsource/${fam.toLowerCase()}/files/${file}`)}) format('woff2');}`;
const shot = (slug) => `data:image/jpeg;base64,${b64(`src/assets/screens/${slug}-desktop.jpg`)}`;
const phone = (slug) => `data:image/jpeg;base64,${b64(`src/assets/screens/${slug}-mobile.jpg`)}`;

const html = `<!doctype html><html><head><meta charset="utf-8"><style>
${font('Unbounded', 'unbounded-cyrillic-500-normal.woff2', 500)}${font('Unbounded', 'unbounded-latin-500-normal.woff2', 500)}
${font('Onest', 'onest-cyrillic-400-normal.woff2', 400)}${font('Onest', 'onest-latin-400-normal.woff2', 400)}
${font('Onest', 'onest-cyrillic-500-normal.woff2', 500)}${font('Onest', 'onest-latin-500-normal.woff2', 500)}
*{box-sizing:border-box;margin:0}
body{width:1200px;height:630px;background:#F1F1ED;color:#1A1A1A;font-family:Onest;position:relative;overflow:hidden}
.l{position:absolute;left:64px;top:56px;width:520px;bottom:56px;display:flex;flex-direction:column}
.logo{display:flex;align-items:center;gap:14px;font:500 22px/1 Unbounded;letter-spacing:-.02em}
.logo small{display:block;font:500 13px/1 Onest;color:#55554F;margin-top:5px;letter-spacing:.02em}
h1{font:500 58px/1.02 Unbounded;letter-spacing:-.035em;margin-top:54px}
p{font-size:22px;line-height:1.4;color:#55554F;margin-top:22px;max-width:23em}
.foot{margin-top:auto;display:flex;align-items:center;gap:16px;font:500 19px/1 Onest}
.pill{background:#2633E8;color:#fff;padding:12px 18px;border-radius:999px}
.r{position:absolute;left:640px;top:0;right:0;bottom:0}
.w{position:absolute;border-radius:10px;overflow:hidden;box-shadow:0 30px 60px -28px #1a1a1a88;background:#111}
.w img{display:block;width:100%;height:100%;object-fit:cover;object-position:top}
.a{left:0;top:64px;width:500px;height:325px}
.b{left:70px;top:330px;width:440px;height:290px}
.c{left:388px;top:170px;width:148px;height:316px;border:5px solid #1A1A1A;border-radius:22px}
</style></head><body>
<div class="l">
  <div class="logo"><svg viewBox="0 0 40 40" width="40" height="40"><rect x="1" y="1" width="38" height="38" rx="2" fill="none" stroke="#1A1A1A" stroke-width="2"/><path d="M27 12.5c-1.6-1.6-4-2.5-6.6-2.5-4 0-6.9 2.1-6.9 5.3 0 7 13.6 3.6 13.6 10.1 0 3.2-3 5.1-7 5.1-3 0-5.6-1.1-7.3-3" fill="none" stroke="#1A1A1A" stroke-width="2.6"/><rect x="29" y="27" width="5" height="5" fill="#2633E8"/></svg><div>Santrina<small>Studio</small></div></div>
  <h1>Сайты, через которые записываются</h1>
  <p>Онлайн-запись, калькуляторы стоимости и каталоги для малого бизнеса. Восемь рабочих демо-сайтов.</p>
  <div class="foot"><span class="pill">от 15 000 ₽</span><span>Telegram @Santr1na</span></div>
</div>
<div class="r">
  <div class="w a"><img src="${shot('restaurant')}"></div>
  <div class="w b"><img src="${shot('tire-service')}"></div>
  <div class="w c"><img src="${phone('detailing')}"></div>
</div>
</body></html>`;

const browser = await chromium.launch();
const page = await browser.newPage({ viewport: { width: 1200, height: 630 } });
await page.setContent(html, { waitUntil: 'load' });
await page.evaluate(() => document.fonts.ready);
await page.screenshot({ path: 'public/og/portfolio.jpg', type: 'jpeg', quality: 88 });
await browser.close();
console.log('public/og/portfolio.jpg');
