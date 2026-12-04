// Astro-интеграция: после сборки удаляет из dist/_astro изображения, на которые не ссылается ни одна страница,
// стиль или скрипт. Нужна, потому что import.meta.glob тянет в сборку исходники всех фотографий.
import { readdir, readFile, rm, stat } from 'node:fs/promises';
import { join, extname } from 'node:path';
import { fileURLToPath } from 'node:url';

async function walk(dir) {
  const out = [];
  for (const e of await readdir(dir, { withFileTypes: true })) {
    const p = join(dir, e.name);
    if (e.isDirectory()) out.push(...(await walk(p)));
    else out.push(p);
  }
  return out;
}

export default function pruneUnusedAssets() {
  return {
    name: 'prune-unused-assets',
    hooks: {
      'astro:build:done': async ({ dir, logger }) => {
        const root = fileURLToPath(dir);
        const files = await walk(root);
        const text = files.filter((f) => /\.(html|css|js|mjs|xml|json|webmanifest)$/.test(f));
        let corpus = '';
        for (const f of text) corpus += await readFile(f, 'utf8');
        const images = files.filter((f) => f.includes(`${join(root, '_astro')}`) && /\.(webp|jpe?g|png|avif)$/i.test(extname(f)));
        let removed = 0, bytes = 0;
        for (const f of images) {
          const name = f.split('/').pop();
          if (!corpus.includes(name)) { bytes += (await stat(f)).size; await rm(f); removed++; }
        }
        logger.info(`удалено неиспользуемых изображений: ${removed} (${(bytes / 1048576).toFixed(1)} МБ)`);
      },
    },
  };
}
