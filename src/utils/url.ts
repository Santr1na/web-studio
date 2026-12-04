/** Ссылка с учётом base (сайт живёт в подпапке GitHub Pages). */
const BASE = import.meta.env.BASE_URL.replace(/\/$/, '');

export function url(path = '/'): string {
  if (/^(https?:|mailto:|tel:|#)/.test(path)) return path;
  const clean = path.replace(/^\//, '');
  // trailingSlash: 'always' — слеш добавляется к пути, но не к файлам, query и якорю
  const m = clean.match(/^([^?#]*)(\?[^#]*)?(#.*)?$/)!;
  const p = m[1];
  const withSlash = p === '' || p.endsWith('/') || /\.[a-z0-9]+$/i.test(p) ? p : `${p}/`;
  return `${BASE}/${withSlash}${m[2] ?? ''}${m[3] ?? ''}`;
}

/** Абсолютный URL (для canonical и Open Graph). */
export function absoluteUrl(path: string, site: URL | undefined): string {
  return new URL(url(path), site ?? 'https://santr1na.github.io').toString();
}
