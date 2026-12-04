import { defineConfig } from '@playwright/test';

/**
 * По умолчанию: собирает проект и поднимает `astro preview` на 4321.
 * BASE_URL=http://localhost:4401/web-studio/ npm run test — прогон против уже запущенного сервера
 * (dev-сервер, или опубликованный сайт: BASE_URL=https://santr1na.github.io/web-studio/).
 */
const external = process.env.BASE_URL;

export default defineConfig({
  testDir: 'tests',
  timeout: 45_000,
  expect: { timeout: 7_000 },
  fullyParallel: true,
  workers: process.env.CI ? 2 : 4,
  retries: process.env.CI ? 1 : 0,
  reporter: process.env.CI ? [['list'], ['github']] : [['list']],
  use: {
    baseURL: external || 'http://localhost:4321/web-studio/',
    trace: 'retain-on-failure',
    reducedMotion: 'reduce',
    locale: 'ru-RU',
  },
  projects: [
    { name: 'desktop', use: { browserName: 'chromium', viewport: { width: 1440, height: 900 } } },
    {
      name: 'mobile',
      use: { browserName: 'chromium', viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true, deviceScaleFactor: 2 },
    },
  ],
  webServer: external
    ? undefined
    : {
        command: 'npm run build && npm run preview -- --port 4321',
        url: 'http://localhost:4321/web-studio/',
        reuseExistingServer: !process.env.CI,
        timeout: 600_000,
      },
});
