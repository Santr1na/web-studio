// @ts-check
import { defineConfig } from 'astro/config';
import sitemap from '@astrojs/sitemap';
import pruneUnusedAssets from './scripts/prune-unused-assets.mjs';

// GitHub Pages: https://santr1na.github.io/web-studio/
// Меняя репозиторий или домен, поправьте только SITE и BASE.
const SITE = 'https://santr1na.github.io';
const BASE = '/web-studio';

export default defineConfig({
  site: SITE,
  base: BASE,
  trailingSlash: 'always',
  build: { format: 'directory', inlineStylesheets: 'auto' },
  // Отдельный кэш Vite позволяет параллельно запускать несколько dev-серверов (VITE_CACHE_DIR=...)
  vite: { cacheDir: process.env.VITE_CACHE_DIR || 'node_modules/.vite' },
  integrations: [
    pruneUnusedAssets(),
    sitemap({
      // Демо-сайты вымышленных компаний не индексируются (noindex) и не попадают в sitemap.
      filter: (page) => !page.includes('/demos/'),
    }),
  ],
});
