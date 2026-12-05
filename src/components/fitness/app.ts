/** Клиентская логика «Темпа»: расписание и запись, подбор программы, абонементы. */
import {
  schedule, daysLong, days, workoutById, trainerById, spotsLeft, planPrice, plans,
  recommend, matchClasses, type Goal, type Exp, type Period,
} from '../../data/fitness';
import { money, plural } from '../../utils/format';
import { initFilters } from '../../scripts/filter';
import { initNav } from '../../scripts/nav';
import { initTabs } from '../../scripts/tabs';
import { initLightbox } from '../../scripts/lightbox';
import { initDemoForms } from '../../scripts/demo-form';
import { initDateStrips, formatDateLong } from '../../scripts/date-strip';

const $ = <T extends Element = HTMLElement>(s: string, r: ParentNode = document) => r.querySelector<T>(s);
const $$ = <T extends Element = HTMLElement>(s: string, r: ParentNode = document) => [...r.querySelectorAll<T>(s)];
const reduced = () => matchMedia('(prefers-reduced-motion: reduce)').matches;

initNav();
initFilters();
initTabs();
initLightbox();
initDateStrips();
$$<HTMLInputElement>('input[name="date"]').forEach((i) => (i.dataset.label = formatDateLong(i.value)));
initDemoForms();

// Карточки форматов на первом экране включают фильтр направлений
$$<HTMLAnchorElement>('[data-fmt]').forEach((a) => a.addEventListener('click', () => {
  $<HTMLButtonElement>(`#workouts [data-filter-btn][data-group="group"][data-value="${a.dataset.fmt}"]`)?.click();
}));

/* ---------- расписание: дни на мобильном ---------- */
const week = $('.tp-week')!;
const dayBtns = $$<HTMLButtonElement>('[data-day-btn]');
function setDay(d: number) {
  week.dataset.activeDay = String(d);
  dayBtns.forEach((b) => b.setAttribute('aria-pressed', String(Number(b.dataset.dayBtn) === d)));
  $$('[data-day-col]').forEach((c) => c.classList.toggle('is-active', Number(c.dataset.dayCol) === d));
}
dayBtns.forEach((b) => b.addEventListener('click', () => setDay(Number(b.dataset.dayBtn))));
setDay((new Date().getDay() + 6) % 7);

// свайп по списку дня на телефоне
let x0: number | null = null;
week.addEventListener('touchstart', (e) => { x0 = e.touches[0].clientX; }, { passive: true });
week.addEventListener('touchend', (e) => {
  if (x0 === null) return;
  const dx = e.changedTouches[0].clientX - x0;
  x0 = null;
  if (Math.abs(dx) < 60 || matchMedia('(min-width: 1024px)').matches) return;
  const cur = Number(week.dataset.activeDay);
  setDay(Math.min(6, Math.max(0, cur + (dx < 0 ? 1 : -1))));
});

// пустые дни и счётчики после фильтра
const schRoot = $('#tp-sch-root')!;
function dayStats() {
  $$('[data-day-col]').forEach((col) => {
    const shown = $$('[data-filter-item]', col).filter((i) => !i.hidden).length;
    $('[data-day-empty]', col)!.hidden = shown > 0;
    const c = $(`[data-day-count="${col.dataset.dayCol}"]`);
    if (c) c.textContent = String(shown);
  });
}
schRoot.addEventListener('filter:change', dayStats);
dayStats();

// «В расписании» из каталога направлений
$$<HTMLAnchorElement>('[data-show-workout]').forEach((a) =>
  a.addEventListener('click', () => {
    ['trainer', 'tod'].forEach((g) => $<HTMLButtonElement>(`[data-filter-btn][data-group="${g}"][data-value="all"]`, schRoot)?.click());
    $<HTMLButtonElement>(`[data-filter-btn][data-group="workout"][data-value="${a.dataset.showWorkout}"]`, schRoot)?.click();
    const first = schedule.filter((e) => e.workout === a.dataset.showWorkout).sort((p, q) => p.day - q.day)[0];
    if (first) setDay(first.day);
  }),
);

/* ---------- запись на занятие ---------- */
const extra = new Map<string, number>(); // локально забронированные места
const mine = new Set<string>();
const sheet = $<HTMLDialogElement>('#tp-book')!;
const bookForm = $<HTMLFormElement>('form', sheet)!;
let current = '';
const spotsText = (n: number) => (n === 0 ? 'Мест нет' : `${n} ${plural(n, ['место', 'места', 'мест'])}`);

function refreshClass(id: string) {
  const e = schedule.find((x) => x.id === id)!;
  const left = spotsLeft(e, extra.get(id) || 0);
  $$(`[data-class-id="${id}"]`).forEach((li) => {
    li.classList.toggle('is-full', left === 0 && !mine.has(id));
    li.classList.toggle('is-mine', mine.has(id));
    $('[data-spots]', li)!.textContent = spotsText(left);
  });
  $$<HTMLButtonElement>(`[data-book="${id}"]`).forEach((b) => {
    b.disabled = left === 0 || mine.has(id);
    b.textContent = mine.has(id) ? 'Вы записаны' : left === 0 ? 'Мест нет' : 'Записаться';
  });
}

function openBooking(id: string) {
  const e = schedule.find((x) => x.id === id);
  if (!e) return;
  current = id;
  const w = workoutById(e.workout);
  const t = trainerById(e.trainer);
  const left = spotsLeft(e, extra.get(id) || 0);
  $('[data-book-title]', sheet)!.textContent = w.name;
  $('[data-book-meta]', sheet)!.textContent = `${daysLong[e.day]}, ${e.time}, ${w.duration} мин. ${w.studio}, тренер ${t.name}. Свободно: ${spotsText(left).toLowerCase()}.`;
  $<HTMLInputElement>('[data-book-field]', sheet)!.value = `${w.name}, ${days[e.day]} ${e.time}`;
  bookForm.reset();
  $<HTMLInputElement>('[data-book-field]', sheet)!.value = `${w.name}, ${days[e.day]} ${e.time}`;
  const res = $('[data-demo-result]', sheet)!;
  res.hidden = true;
  res.innerHTML = '';
  bookForm.classList.remove('is-sent');
  sheet.showModal();
  $<HTMLInputElement>('#bk-name')!.focus();
}
document.addEventListener('click', (ev) => {
  const b = (ev.target as HTMLElement).closest<HTMLButtonElement>('[data-book]');
  if (b && !b.disabled) openBooking(b.dataset.book!);
});
$('[data-sheet-close]', sheet)!.addEventListener('click', () => sheet.close());
sheet.addEventListener('click', (e) => { if (e.target === sheet) sheet.close(); });
bookForm.addEventListener('demo:submitted', () => {
  if (!current || mine.has(current)) return;
  extra.set(current, (extra.get(current) || 0) + 1);
  mine.add(current);
  bookForm.classList.add('is-sent');
  refreshClass(current);
  const e = schedule.find((x) => x.id === current)!;
  $('[data-book-meta]', sheet)!.textContent = `Место за вами. Осталось: ${spotsText(spotsLeft(e, extra.get(current) || 0)).toLowerCase()}.`;
});

/* ---------- абонементы ---------- */
function renderPlans(period: Period) {
  plans.forEach((p) => {
    const pr = planPrice(p.id, period);
    $$(`[data-price="${p.id}"]`).forEach((el) => (el.textContent = money(pr.total)));
    $$(`[data-per="${p.id}"]`).forEach((el) => (el.innerHTML = period === 'year' ? `${money(pr.perMonth)} в месяц, экономия ${money(p.monthly * 12 - pr.total)}` : '&nbsp;'));
  });
  $$('[data-unit]').forEach((u) => (u.textContent = period === 'year' ? '/ год' : '/ мес'));
}
$$<HTMLInputElement>('[data-period]').forEach((r) => r.addEventListener('change', () => renderPlans(r.value as Period)));
renderPlans(($<HTMLInputElement>('[data-period]:checked')?.value as Period) || 'month');

/* ---------- подбор программы ---------- */
const quiz = $<HTMLFormElement>('[data-quiz]')!;
const steps = $$<HTMLFieldSetElement>('[data-step]', quiz);
const next = $<HTMLButtonElement>('[data-quiz-next]', quiz)!;
const back = $<HTMLButtonElement>('[data-quiz-back]', quiz)!;
const result = $('[data-quiz-result]')!;
let step = 0;
const val = (n: string) => $<HTMLInputElement>(`input[name="${n}"]:checked`, quiz)?.value;
const names = ['goal', 'exp', 'freq'];
function showStep(i: number) {
  step = i;
  steps.forEach((s, k) => (s.hidden = k !== i));
  $$('[data-step-ind]').forEach((li, k) => { li.classList.toggle('is-on', k === i); li.classList.toggle('is-done', k < i); });
  back.disabled = i === 0;
  next.textContent = i === steps.length - 1 ? 'Показать программу' : 'Дальше';
  next.disabled = !val(names[i]);
}
quiz.addEventListener('change', () => { next.disabled = !val(names[step]); });
back.addEventListener('click', () => showStep(Math.max(0, step - 1)));
next.addEventListener('click', () => {
  if (!val(names[step])) return;
  if (step < steps.length - 1) { showStep(step + 1); steps[step].querySelector<HTMLInputElement>('input')?.focus(); return; }
  const p = recommend(val('goal') as Goal, val('exp') as Exp, Number(val('freq')));
  const list = matchClasses(p);
  const planName = plans.find((x) => x.id === p.plan)!.name;
  $('[data-q-name]', result)!.textContent = p.name;
  $('[data-q-desc]', result)!.textContent = `${p.perWeek} ${plural(p.perWeek, ['тренировка', 'тренировки', 'тренировок'])} в неделю, интенсивность до ${p.maxIntensity} из 5. Подойдёт абонемент «${planName}».`;
  $('[data-q-workouts]', result)!.innerHTML = p.workouts.map((w) => `<li>${workoutById(w).name}</li>`).join('');
  $('[data-q-count]', result)!.textContent = `(${list.length})`;
  $('[data-q-classes]', result)!.innerHTML = list.slice(0, 6).map((e) => {
    const w = workoutById(e.workout);
    return `<li data-class-id="${e.id}"><span class="tp-qc__d">${days[e.day]} ${e.time}</span><span class="tp-qc__n">${w.name}</span>` +
      `<span class="tp-qc__s" data-spots>${spotsText(spotsLeft(e, extra.get(e.id) || 0))}</span>` +
      `<button type="button" class="tp-qc__b" data-book="${e.id}" ${spotsLeft(e, extra.get(e.id) || 0) === 0 || mine.has(e.id) ? 'disabled' : ''}>${mine.has(e.id) ? 'Вы записаны' : spotsLeft(e, extra.get(e.id) || 0) === 0 ? 'Мест нет' : 'Записаться'}</button></li>`;
  }).join('');
  quiz.hidden = true;
  result.hidden = false;
  result.focus({ preventScroll: true });
  result.scrollIntoView({ block: 'nearest', behavior: reduced() ? 'auto' : 'smooth' });
});
$('[data-quiz-reset]')!.addEventListener('click', () => {
  quiz.reset();
  result.hidden = true;
  quiz.hidden = false;
  showStep(0);
});
showStep(0);

