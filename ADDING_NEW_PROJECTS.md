# ADDING_NEW_PROJECTS — как добавить новый демо-сайт

Пример: ветеринарная клиника, slug `vet`. Новый репозиторий не нужен.

1. **Реестр.** Добавьте запись в `src/data/projects.ts`: `slug`, `name`, `niche`, `category`
   (или новую категорию в `categories`), `summary`, `concept`, `features`, `direction`, `palette`, `fonts`.
   С этого момента проект появится в индексе на главной, в каталоге, в подвале, в панели «Другие работы» и получит страницу кейса.
2. **Арт-дирекция.** Создайте `docs/art-direction/vet.md`: аудитория, характер, шрифты, палитра, композиция,
   отличие от остальных демо. Не повторяйте шрифтовые пары и палитры существующих проектов.
3. **Фото.** Положите изображения в `src/assets/vet/*.webp` (до 1920 px). Источник и лицензию впишите в
   `docs/asset-manifest.json`, затем `node scripts/asset-licenses.mjs`. Укажите в `src/data/portfolio.ts → fallbackShot`
   фото, которое показывается до появления скриншотов.
4. **Шрифты.** `npm install @fontsource/<font>` и импортируйте только нужные начертания `cyrillic-<вес>.css` + `latin-<вес>.css`.
5. **Данные.** `src/data/vet.ts` — услуги, цены, врачи, параметры калькулятора; функции расчёта — чистые и экспортируемые.
6. **Страницы.** `src/pages/demos/vet/index.astro`:
   ```astro
   ---
   import DemoLayout from '../../../layouts/DemoLayout.astro';
   import '../../../styles/vet.css';
   import { siteImages } from '../../../utils/images';
   import { url } from '../../../utils/url';
   const img = siteImages('vet');
   ---
   <DemoLayout slug="vet" title="Название — ветеринарная клиника" description="…" themeColor="#…" bodyClass="site-vet">
     …
   </DemoLayout>
   ```
   Все стили — в `src/styles/vet.css` под `.site-vet`. Компоненты — в `src/components/vet/`.
   Поведение — общие модули из `src/scripts/` (фильтры, вкладки, лайтбокс, лента дат, демо-форма, меню).
7. **Фавикон.** `public/favicons/vet.svg`.
8. **Тесты.** `tests/vet.spec.ts` по образцу существующих: загрузка без ошибок, без горизонтального скролла,
   изображения, мобильное меню, калькулятор на нескольких наборах значений, демо-запись до результата.
   Тест `tests/routes.spec.ts` автоматически проверит прямую ссылку, noindex и панель демо.
9. **Скриншоты.** `npm run build && npm run preview`, затем `npm run screenshots -- --only=vet` —
   появятся превью для портфолио (`src/assets/screens/`), OG-картинка (`public/og/vet.jpg`) и снимки в `screenshots/vet/`.
10. `npm run check && npm run test`, коммит, push — GitHub Actions опубликует сайт.

## Адаптация демо под реального клиента

Скопируйте папки демо в отдельный проект клиента (или оставьте в этом, если сайт будет жить здесь), затем:
замените данные в `src/data/<slug>.ts`, фото — на фото клиента, название и контакты, уберите `noindex` и `DemoBar`
(используйте собственный layout без `DemoLayout`), подключите отправку форм к реальному сервису.
