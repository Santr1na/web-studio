# DEPLOYMENT — публикация на GitHub Pages

Сайт: **https://santr1na.github.io/web-studio/** · репозиторий: **https://github.com/Santr1na/web-studio**

## Как это работает

1. Любой `git push` в ветку `main` (или ручной запуск во вкладке *Actions → Deploy to GitHub Pages → Run workflow*)
   запускает `.github/workflows/deploy.yml`.
2. Job **build**: `npm ci` → `npm run check` → `npm run build` → Playwright-тесты против собранного сайта
   (`astro preview`) → загрузка `dist/` как артефакта Pages (`actions/upload-pages-artifact`).
3. Job **deploy**: `actions/deploy-pages` публикует артефакт. Если тесты упали — публикации не будет,
   отчёт лежит в артефакте `test-results`.

Права workflow минимальные: `contents: read`, `pages: write`, `id-token: write`.

## Однократная настройка репозитория

*Settings → Pages → Build and deployment → Source: **GitHub Actions***.
(Через CLI: `gh api -X POST repos/Santr1na/web-studio/pages -f build_type=workflow`.)

## Пути и base

Сайт живёт в подпапке `/web-studio/`, поэтому в `astro.config.mjs`:

```js
site: 'https://santr1na.github.io',
base: '/web-studio',
trailingSlash: 'always',
```

Все внутренние ссылки строятся функцией `url()` (`src/utils/url.ts`), изображения и шрифты Astro сам кладёт в `/web-studio/_astro/`.
Если переименовать репозиторий или подключить собственный домен — поменяйте `SITE`/`BASE` в `astro.config.mjs`
(для своего домена: `base: '/'`, файл `public/CNAME` с доменом) и строку `Sitemap:` в `public/robots.txt`.

## Проверка после публикации

```bash
gh run list --workflow deploy.yml --limit 3      # статус
gh run watch                                      # дождаться завершения
BASE_URL=https://santr1na.github.io/web-studio/ npm run test       # тесты против боевого сайта
BASE_URL=https://santr1na.github.io/web-studio/ npm run screenshots -- --no-assets --out=screenshots/live
```

## Ограничения статического хостинга

GitHub Pages отдаёт только статические файлы. На нём нельзя принимать платежи, хранить персональные данные,
обрабатывать заявки на сервере или вести реальный коммерческий сервис. Поэтому все формы в демо — честные симуляции:
данные не покидают браузер. Для реального клиента заявки подключаются к почтовому сервису, CRM, Telegram-боту или
сервису онлайн-записи, а сайт размещается на хостинге клиента.
