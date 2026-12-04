// Генерирует ASSET_LICENSES.md из docs/asset-manifest.json и package.json шрифтов.
import { readFile, writeFile } from 'node:fs/promises';
const manifest = JSON.parse(await readFile('docs/asset-manifest.json', 'utf8'));
const pkg = JSON.parse(await readFile('package.json', 'utf8'));
const fonts = [];
for (const name of Object.keys(pkg.dependencies).filter((d) => d.startsWith('@fontsource/'))) {
  const p = JSON.parse(await readFile(`node_modules/${name}/package.json`, 'utf8'));
  fonts.push({ name, family: name.replace('@fontsource/', ''), license: p.license, version: p.version });
}
const bySite = {};
for (const m of manifest) (bySite[m.site] ||= []).push(m);
let md = `# ASSET_LICENSES — источники и лицензии материалов

Файл генерируется командой \`node scripts/asset-licenses.mjs\`.

## Фотографии

Все фотографии — стоковые изображения с [Unsplash](https://unsplash.com), загружены с CDN \`images.unsplash.com\`
и пересохранены в WebP (до 1920 px) в \`src/assets/<сайт>/\`. При сборке Astro генерирует уменьшенные копии.

**Лицензия:** [Unsplash License](https://unsplash.com/license) — бесплатное использование, в том числе коммерческое, без обязательной атрибуции.
Ограничения лицензии: нельзя продавать фото без существенной переработки и собирать из них конкурирующий фотобанк.

**Важно:** фотографии иллюстрируют интерфейс демонстрационных сайтов вымышленных компаний.
Они не изображают работы, сотрудников, интерьеры или объекты этих компаний, о чём сказано на сайтах.
Перед использованием в проекте реального клиента замените их на собственные фото клиента или повторно проверьте лицензию.
На фото с людьми могут быть узнаваемые лица: в коммерческом проекте не используйте их так, будто это сотрудники или клиенты.

`;
for (const [site, list] of Object.entries(bySite)) {
  md += `### ${site}\n\n| Файл | Источник | Размер |\n|---|---|---|\n`;
  for (const m of list) md += `| \`${m.file}\` | ${m.source} | ${m.w}×${m.h} |\n`;
  md += '\n';
}
md += `## Шрифты

Подключены локально через пакеты [Fontsource](https://fontsource.org) (файлы woff2 входят в сборку, внешних запросов нет).
Все шрифты распространяются по лицензии SIL Open Font License 1.1, которая разрешает коммерческое использование и встраивание в сайты.

| Пакет | Лицензия | Версия |
|---|---|---|
${fonts.map((f) => `| \`${f.name}\` | ${f.license} | ${f.version} |`).join('\n')}

## Логотипы, иконки, иллюстрации

Логотипы вымышленных компаний, фавиконы, схемы карт, планировки домов, схема зубного ряда и прочая SVG-графика нарисованы
специально для этого проекта и распространяются вместе с кодом по лицензии MIT (см. \`LICENSE\`).

## Скриншоты

Файлы в \`screenshots/\`, \`src/assets/screens/\` и \`public/og/\` — снимки сайтов этого проекта, созданные \`npm run screenshots\`.
`;
await writeFile('ASSET_LICENSES.md', md);
console.log('ASSET_LICENSES.md:', manifest.length, 'photos,', fonts.length, 'font packages');
