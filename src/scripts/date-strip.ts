import { selfAndAll } from './dom';
/**
 * Лента ближайших дат для демо-записи.
 * <div data-date-strip data-name="date" data-days="14" data-closed="0"> — закрытые дни недели (0 = вс) через запятую.
 * Рендерит label > input[type=radio] + span. Выбор генерирует change на форме как обычно.
 */
const wd = new Intl.DateTimeFormat('ru-RU', { weekday: 'short' });
const dm = new Intl.DateTimeFormat('ru-RU', { day: 'numeric' });
const mon = new Intl.DateTimeFormat('ru-RU', { month: 'short' });
const full = new Intl.DateTimeFormat('ru-RU', { weekday: 'long', day: 'numeric', month: 'long' });
export function formatDateLong(iso: string) {
  const [y, m, d] = iso.split('-').map(Number);
  return full.format(new Date(y, m - 1, d));
}
export function initDateStrips(scope: ParentNode = document) {
  selfAndAll<HTMLElement>(scope, '[data-date-strip]').forEach((el) => {
    if (el.dataset.ready) return;
    el.dataset.ready = '1';
    const days = Number(el.dataset.days || 14);
    const closed = (el.dataset.closed || '').split(',').filter(Boolean).map(Number);
    const name = el.dataset.name || 'date';
    const start = new Date();
    start.setHours(0, 0, 0, 0);
    let first = true;
    for (let i = 0; i < days; i++) {
      const d = new Date(start);
      d.setDate(start.getDate() + i);
      const iso = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
      const off = closed.includes(d.getDay());
      const label = document.createElement('label');
      label.className = 'ds-day' + (off ? ' is-off' : '');
      label.innerHTML = `<input type="radio" name="${name}" value="${iso}" ${off ? 'disabled' : ''} ${!off && first ? 'required' : ''} />
        <span class="ds-wd">${i === 0 ? 'сегодня' : i === 1 ? 'завтра' : wd.format(d)}</span>
        <span class="ds-d">${dm.format(d)}</span><span class="ds-m">${mon.format(d).replace('.', '')}</span>`;
      label.title = off ? 'Выходной' : full.format(d);
      if (!off) first = false;
      el.append(label);
    }
  });
}
/**
 * Свободные слоты — детерминированно «занятые» по дате, чтобы демо выглядело живым и стабильным.
 */
export function busySlots(dateIso: string, slots: string[], salt = 0): Set<string> {
  let h = salt;
  for (const c of dateIso) h = (h * 31 + c.charCodeAt(0)) >>> 0;
  const busy = new Set<string>();
  slots.forEach((s, i) => { if (((h >> (i % 24)) + i * 7) % 5 === 0) busy.add(s); });
  return busy;
}
