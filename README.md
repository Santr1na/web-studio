# Santrina Studio — портфолио и коллекция демо-сайтов

Портфолио независимого веб-разработчика и восемь самостоятельных демонстрационных сайтов для разных отраслей.
Один Astro-проект, один репозиторий, одна сборка, один домен.

**Сайт:** https://santr1na.github.io/web-studio/

| Демо | Ниша | Ссылка |
|---|---|---|
| Lumen Garage | Детейлинг и защита кузова | https://santr1na.github.io/web-studio/demos/detailing/ |
| Протектор | Сеть шиномонтажей | https://santr1na.github.io/web-studio/demos/tire-service/ |
| Кардан | Технический центр (автосервис) | https://santr1na.github.io/web-studio/demos/auto-service/ |
| Зола | Ресторан открытого огня | https://santr1na.github.io/web-studio/demos/restaurant/ |
| Охра | Салон красоты | https://santr1na.github.io/web-studio/demos/beauty/ |
| Тридцать два | Стоматологическая клиника | https://santr1na.github.io/web-studio/demos/dental/ |
| Рельеф | Архитектура и строительство домов | https://santr1na.github.io/web-studio/demos/construction/ |
| Темп | Фитнес-клуб | https://santr1na.github.io/web-studio/demos/fitness/ |

Все компании вымышлены. Цены, сотрудники и адреса — демонстрационные. Формы ничего не отправляют:
после «отправки» посетитель видит сводку и пояснение, что это демо. Демо-сайты закрыты от индексации (`noindex`).

## Стек

Astro 7 (статическая сборка) · TypeScript · CSS без фреймворков · небольшие ванильные скрипты · шрифты Fontsource (локально) ·
`astro:assets` (WebP, адаптивные размеры) · Playwright · GitHub Actions · GitHub Pages. Без React, без бэкенда, без платных сервисов.

## Запуск

Нужен Node.js 20.3+ (проверено на 22).

```bash
npm install          # .npmrc отключает bin-ссылки — проект может лежать на exFAT-диске
npm run dev          # http://localhost:4321/web-studio/
npm run build        # сборка в dist/
npm run preview      # просмотр сборки
npm run check        # проверка типов (astro check)
npm run test         # Playwright: сам соберёт проект и поднимет preview
npm run screenshots  # скриншоты → screenshots/, превью портфолио → src/assets/screens/, OG → public/og/ (нужен запущенный preview)
```

Astro 7 разрешает только один dev-сервер на проект.

Тесты против любого адреса, например опубликованного сайта:

```bash
BASE_URL=https://santr1na.github.io/web-studio/ npm run test
```

## Публикация

`git push` в `main` → GitHub Actions (`.github/workflows/deploy.yml`): установка, `astro check`, сборка,
Playwright-тесты против собранного сайта, публикация на GitHub Pages. Подробно — [DEPLOYMENT.md](DEPLOYMENT.md).

## Как изменить

- **Название студии, автора, контакты** — `src/data/site.ts`. Отсюда контакты попадают в шапку, первый экран,
  подвал, страницы услуг и кейсов и в кнопку «Хочу похожий сайт» на демо. Пустой канал не выводится нигде.
- **Цены** — `src/data/pricing.ts` (главная и страница услуг).
- **Обложка для превью ссылки** — `node scripts/og-cover.mjs` (нужен установленный Chromium Playwright).
- **Тексты портфолио** (услуги, этапы работы) — `src/data/portfolio.ts`; описания проектов — `src/data/projects.ts`.
- **Контент демо** (услуги, цены, калькуляторы, расписания, сотрудники) — `src/data/<slug>.ts`.
- **Новый демо-сайт** — [ADDING_NEW_PROJECTS.md](ADDING_NEW_PROJECTS.md).
- **Обновить превью в портфолио** после изменения демо: `npm run build && npm run preview`, затем в другом терминале
  `npm run screenshots`, пересобрать и закоммитить `src/assets/screens/` и `public/og/`.

## Структура

```
src/data/            конфиг студии, реестр проектов, данные каждого демо
src/pages/           портфолио (/, /projects/, /services/, /about/, /contact/) и демо (/demos/<slug>/)
src/layouts/         PortfolioLayout, DemoLayout (noindex, OG, служебная панель)
src/components/      shared/ + отдельная папка на каждое демо
src/styles/          отдельный CSS на сайт, изолирован классом body.site-<slug>
src/scripts/         общая логика без стилей: фильтры, вкладки, лайтбокс, до/после, даты, демо-формы, меню
src/assets/          фото (WebP) и скриншоты
tests/               Playwright
docs/art-direction/  художественное направление каждого сайта
screenshots/         скриншоты всех сайтов (десктоп, полная страница, мобильный)
```

Правила разработки — [AGENTS.md](AGENTS.md). Дизайн-принципы — [DESIGN_GUIDELINES.md](DESIGN_GUIDELINES.md).
Аудит — [DESIGN_AUDIT.md](DESIGN_AUDIT.md), тесты — [TEST_REPORT.md](TEST_REPORT.md), статус — [DEVELOPMENT_STATUS.md](DEVELOPMENT_STATUS.md).

## Лицензии

Код и SVG-графика — MIT ([LICENSE](LICENSE)). Фотографии — Unsplash License, шрифты — SIL OFL 1.1.
Полный список с источниками — [ASSET_LICENSES.md](ASSET_LICENSES.md).

## Ограничения статического хостинга

GitHub Pages отдаёт только статические файлы и предназначен для демонстрации, а не для коммерческих сервисов.
Здесь не принимаются платежи, не хранятся персональные данные и не обрабатываются заявки. Все записи, бронирования
и расчёты — симуляции в браузере. В рабочем проекте для клиента формы подключаются к почте, CRM, Telegram-боту
или сервису онлайн-записи, а сайт размещается на хостинге клиента.
