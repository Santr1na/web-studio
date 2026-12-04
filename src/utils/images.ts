import type { ImageMetadata } from 'astro';

/**
 * Все фотографии лежат в src/assets/<site>/<name>.webp и оптимизируются Astro при сборке.
 * Неиспользованные исходники удаляет интеграция prune-unused-assets (astro.config.mjs).
 * Использование:  const img = siteImages('detailing');  img['hero']
 */
const all = import.meta.glob<{ default: ImageMetadata }>('/src/assets/**/*.{webp,jpg,jpeg,png}', { eager: true });

export function siteImages(site: string): Record<string, ImageMetadata> {
  const out: Record<string, ImageMetadata> = {};
  const re = new RegExp(`/src/assets/${site}/([^/]+)\\.(webp|jpe?g|png)$`);
  for (const [path, mod] of Object.entries(all)) {
    const m = path.match(re);
    if (m) out[m[1]] = mod.default;
  }
  return new Proxy(out, {
    get(target, key) {
      if (typeof key !== 'string' || key === 'then') return undefined;
      if (!(key in target)) throw new Error(`Нет изображения ${site}/${key}`);
      return target[key];
    },
  });
}

/** Скриншот проекта для портфолио (если ещё не снят — undefined). */
export function screen(slug: string, kind: 'desktop' | 'mobile' | 'full' | 'mobile-full'): ImageMetadata | undefined {
  const hit = Object.entries(all).find(([p]) => p.endsWith(`/src/assets/screens/${slug}-${kind}.jpg`));
  return hit?.[1].default;
}
