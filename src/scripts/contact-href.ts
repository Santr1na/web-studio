/** Пересобирает ссылку канала связи под новый текст сообщения (Telegram ?text=, почта subject+body). */
export function contactHref(href: string, channel: string, text: string, subject: string) {
  const base = href.split('?')[0];
  const body = encodeURIComponent(text.trim());
  if (channel === 'telegram') return body ? `${base}?text=${body}` : base;
  if (channel === 'email') return `${base}?subject=${encodeURIComponent(subject)}&body=${body}`;
  return href;
}
