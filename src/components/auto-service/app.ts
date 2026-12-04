/** Клиентская логика «Кардана»: смета, палитра поиска, каталог, заявка. */
import { calcEstimate, carClasses, timeSlots } from '../../data/auto-service';
import { money, plural } from '../../utils/format';
import { initFilters } from '../../scripts/filter';
import { initNav } from '../../scripts/nav';
import { initLightbox } from '../../scripts/lightbox';
import { initDemoForms } from '../../scripts/demo-form';
import { initDateStrips, busySlots, formatDateLong } from '../../scripts/date-strip';

const $ = <T extends Element = HTMLElement>(s: string, r: ParentNode = document) => r.querySelector<T>(s);
const $$ = <T extends Element = HTMLElement>(s: string, r: ParentNode = document) => [...r.querySelectorAll<T>(s)];
const reduced = () => matchMedia('(prefers-reduced-motion: reduce)').matches;
const fmtH = (n: number) => n.toLocaleString('ru-RU', { minimumFractionDigits: 1, maximumFractionDigits: 1 });

initNav();
initFilters();
initLightbox();
initDateStrips();
initDemoForms();

/* ---------- смета ---------- */
const checks = $$<HTMLInputElement>('input[data-work]');
const classRadios = $$<HTMLInputElement>('input[data-class]');
const classFormRadios = $$<HTMLInputElement>('input[data-class-form]');
const order = $('#as-order')!;
const selected = () => checks.filter((c) => c.checked).map((c) => c.value);
const currentClass = () => classRadios.find((r) => r.checked)?.value || 'car';

function render() {
  const est = calcEstimate(selected(), currentClass());
  const list = $('[data-order-lines]')!;
  list.innerHTML = est.lines
    .map(
      (l) => `<li><code>${l.code}</code><span class="as-order__n">${l.name}</span><span class="as-order__h">${fmtH(l.nh)}</span>` +
        `<b class="as-order__p">${money(l.price)}</b>` +
        `<button type="button" class="as-order__rm" data-rm="${l.code}" aria-label="Убрать из сметы: ${l.name}">` +
        `<svg width="12" height="12" viewBox="0 0 12 12" aria-hidden="true"><path d="m2 2 8 8M10 2 2 10" stroke="currentColor" stroke-width="1.5"/></svg></button></li>`,
    )
    .join('');
  $('[data-order-empty]')!.hidden = est.lines.length > 0;
  $('[data-order-hours]')!.textContent = fmtH(est.hours);
  $('[data-order-k]')!.textContent = `×${est.k.toLocaleString('ru-RU')}`;
  $('[data-order-total]')!.textContent = money(est.total);
  $$('[data-order-count]').forEach((e) => (e.textContent = String(est.lines.length)));
  $$('[data-order-mini]').forEach((e) => (e.textContent = money(est.total)));
  checks.forEach((c) => c.closest('tr')?.classList.toggle('is-on', c.checked));
  $$('[data-pal-item]').forEach((li) => {
    const on = selected().includes(li.dataset.palItem!);
    li.classList.toggle('is-on', on);
    li.querySelector('[data-pal-state]')!.textContent = on ? 'в смете' : '';
  });
  syncForm();
}

function setWork(code: string, on: boolean) {
  const c = checks.find((x) => x.value === code);
  if (c) c.checked = on;
}

checks.forEach((c) => c.addEventListener('change', render));
classRadios.forEach((r) =>
  r.addEventListener('change', () => {
    classFormRadios.forEach((f) => (f.checked = f.value === r.value));
    render();
  }),
);
classFormRadios.forEach((r) =>
  r.addEventListener('change', () => {
    classRadios.forEach((f) => (f.checked = f.value === r.value));
    render();
  }),
);
$('[data-order-lines]')!.addEventListener('click', (e) => {
  const b = (e.target as HTMLElement).closest<HTMLButtonElement>('[data-rm]');
  if (!b) return;
  setWork(b.dataset.rm!, false);
  render();
});
$('[data-order-clear]')!.addEventListener('click', () => {
  checks.forEach((c) => (c.checked = false));
  render();
});

/* мобильный нижний лист сметы */
const backdrop = $('[data-order-backdrop]')!;
const openBtn = $<HTMLButtonElement>('[data-order-open]');
function setSheet(open: boolean) {
  order.dataset.open = String(open);
  backdrop.hidden = !open;
  openBtn?.setAttribute('aria-expanded', String(open));
  document.documentElement.classList.toggle('as-lock', open);
  if (open) $<HTMLButtonElement>('[data-order-close]')?.focus();
}
openBtn?.addEventListener('click', () => setSheet(order.dataset.open !== 'true'));
$('[data-order-close]')!.addEventListener('click', () => { setSheet(false); openBtn?.focus(); });
backdrop.addEventListener('click', () => setSheet(false));
document.addEventListener('keydown', (e) => { if (e.key === 'Escape' && order.dataset.open === 'true') { setSheet(false); openBtn?.focus(); } });
matchMedia('(min-width: 1024px)').addEventListener('change', (m) => m.matches && setSheet(false));
$$('[data-order-submit]').forEach((a) => a.addEventListener('click', () => setSheet(false)));

/* ---------- переход к строке прайса ---------- */
const priceRoot = $('#as-price-root')!;
function resetFilter(cat = 'all') {
  const s = $<HTMLInputElement>('[data-filter-search]', priceRoot)!;
  if (s.value) { s.value = ''; s.dispatchEvent(new Event('input')); }
  $<HTMLButtonElement>(`[data-filter-btn][data-value="${cat}"]`, priceRoot)?.click();
}
function gotoRow(code: string) {
  resetFilter();
  const row = document.getElementById(`w-${code}`);
  if (!row) return;
  row.scrollIntoView({ block: 'center', behavior: reduced() ? 'auto' : 'smooth' });
  row.classList.remove('is-flash');
  void row.offsetWidth;
  row.classList.add('is-flash');
  row.querySelector<HTMLInputElement>('input')?.focus({ preventScroll: true });
}
$$<HTMLAnchorElement>('[data-goto]').forEach((a) =>
  a.addEventListener('click', (e) => { e.preventDefault(); gotoRow(a.dataset.goto!); }),
);
$$<HTMLAnchorElement>('[data-open-cat]').forEach((a) =>
  a.addEventListener('click', () => resetFilter(a.dataset.openCat)),
);

/* счётчик строк прайса (без заголовков групп) */
priceRoot.addEventListener('filter:change', () => {
  $('[data-work-count]')!.textContent = String($$('tr[data-work-row]', priceRoot).filter((r) => !r.hidden).length);
});

/* каталог: фото раздела по наведению/фокусу */
$$('[data-cat-row]').forEach((row) => {
  const show = () => $$('[data-cat-photo]').forEach((p) => (p.dataset.active = String(p.dataset.catPhoto === row.dataset.catRow)));
  row.addEventListener('mouseenter', show);
  row.addEventListener('focusin', show);
});

/* ---------- палитра поиска ---------- */
const pal = $<HTMLDialogElement>('#as-palette')!;
const q = $<HTMLInputElement>('#as-pal-q')!;
const items = $$('[data-pal-item]', pal);
let active = 0;
const norm = (s: string) => s.toLowerCase().replace(/ё/g, 'е');
const visible = () => items.filter((i) => !i.hidden);
function mark() {
  const v = visible();
  active = Math.max(0, Math.min(active, v.length - 1));
  items.forEach((i) => i.setAttribute('aria-selected', 'false'));
  const cur = v[active];
  if (cur) { cur.setAttribute('aria-selected', 'true'); q.setAttribute('aria-activedescendant', cur.id); cur.scrollIntoView({ block: 'nearest' }); }
  else q.removeAttribute('aria-activedescendant');
}
function filterPal() {
  const words = norm(q.value).trim().split(/\s+/).filter(Boolean);
  items.forEach((i) => { const h = norm(i.dataset.search || ''); i.hidden = !words.every((w) => h.includes(w)); });
  $('[data-pal-empty]', pal)!.hidden = visible().length > 0;
  active = 0;
  mark();
}
function toggleFromPal(li: HTMLElement) {
  const code = li.dataset.palItem!;
  setWork(code, !selected().includes(code));
  render();
}
function openPal() {
  if (pal.open) return;
  pal.showModal();
  q.value = '';
  filterPal();
  q.focus();
}
$$('[data-palette-open]').forEach((b) => b.addEventListener('click', () => {
  // закрываем мобильное меню, если открыто
  const t = $<HTMLButtonElement>('[data-nav-toggle]');
  if (t?.getAttribute('aria-expanded') === 'true') t.click();
  openPal();
}));
$('[data-palette-close]', pal)!.addEventListener('click', () => pal.close());
pal.addEventListener('click', (e) => { if (e.target === pal) pal.close(); });
q.addEventListener('input', filterPal);
q.addEventListener('keydown', (e) => {
  if (e.key === 'ArrowDown') { e.preventDefault(); active++; mark(); }
  if (e.key === 'ArrowUp') { e.preventDefault(); active--; mark(); }
  if (e.key === 'Escape') { e.preventDefault(); pal.close(); }
  if (e.key === 'Enter') { e.preventDefault(); const cur = visible()[active]; if (cur) toggleFromPal(cur); }
});
items.forEach((li) => li.addEventListener('click', () => { active = visible().indexOf(li); mark(); toggleFromPal(li); q.focus(); }));
document.addEventListener('keydown', (e) => {
  const t = e.target as HTMLElement;
  const typing = t.matches('input:not([type=checkbox]):not([type=radio]), textarea, select') || t.isContentEditable;
  if ((e.key === '/' && !typing) || ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k')) { e.preventDefault(); openPal(); }
});

/* ---------- заявка ---------- */
const reqWorks = $('[data-req-works]')!;
function syncForm() {
  const est = calcEstimate(selected(), currentClass());
  // сохраняем снятые вручную галочки
  const unchecked = new Set($$<HTMLInputElement>('input[name="works"]', reqWorks).filter((i) => !i.checked).map((i) => i.value));
  reqWorks.innerHTML = est.lines
    .map((l) => `<label class="as-req__w"><input type="checkbox" name="works" value="${l.code}" data-summary="Работы" data-label="${l.code} ${l.name}" ${unchecked.has(l.code) ? '' : 'checked'} />` +
      `<code>${l.code}</code><span>${l.name}</span><b>${money(l.price)}</b></label>`)
    .join('');
  $('[data-req-works-empty]')!.hidden = est.lines.length > 0;
  const sum = $('[data-req-works-sum]')!;
  sum.hidden = !est.lines.length;
  const cls = carClasses.find((c) => c.id === currentClass())!;
  sum.innerHTML = `${est.lines.length} ${plural(est.lines.length, ['работа', 'работы', 'работ'])}, ${fmtH(est.hours)} н-ч, класс «${cls.label}» — <b>${money(est.total)}</b> без запчастей`;
}

const form = $<HTMLFormElement>('form[data-demo-form]')!;
// подписи дат для итоговой сводки
$$<HTMLInputElement>('input[name="date"]', form).forEach((i) => (i.dataset.label = formatDateLong(i.value)));
const slotInputs = $$<HTMLInputElement>('input[name="time"]', form);
function updateSlots() {
  const d = $<HTMLInputElement>('input[name="date"]:checked', form)?.value;
  const hint = $('[data-slots-hint]')!;
  if (!d) { slotInputs.forEach((i) => (i.disabled = false)); return; }
  const busy = busySlots(d, timeSlots, 7);
  slotInputs.forEach((i) => {
    i.disabled = busy.has(i.value);
    if (i.disabled && i.checked) i.checked = false;
    i.closest('label')!.title = i.disabled ? 'Занято' : '';
  });
  // required — на первом доступном
  slotInputs.forEach((i) => (i.required = false));
  const free = slotInputs.filter((i) => !i.disabled);
  if (free[0]) free[0].required = true;
  hint.textContent = `Свободно ${free.length} из ${slotInputs.length}. Зачёркнутое время занято.`;
}
form.addEventListener('change', (e) => { if ((e.target as HTMLInputElement).name === 'date') updateSlots(); });
form.addEventListener('demo:submitted', () => form.classList.add('is-sent'));

render();
