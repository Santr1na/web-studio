/**
 * «Тридцать два» — демо-данные стоматологической клиники. Клиника, врачи и цены вымышленные.
 * Информация на сайте не является медицинской рекомендацией.
 * Чистый TS: используется страницей и Playwright-тестами.
 */

export const clinic = {
  name: 'Тридцать два',
  phone: '+7 (900) 000-00-00',
  phoneHref: 'tel:+79000000000',
  address: 'Тихий переулок, 7, первый этаж',
  hours: [
    { d: 'Пн–Пт', h: '09:00–21:00' },
    { d: 'Сб', h: '10:00–18:00' },
    { d: 'Вс', h: 'выходной' },
  ],
};

/* ---------- Направления ---------- */
export type CategoryId = 'prevention' | 'treatment' | 'ortho' | 'implant' | 'surgery' | 'kids';
export const categories: { id: CategoryId; label: string }[] = [
  { id: 'prevention', label: 'Профилактика' },
  { id: 'treatment', label: 'Лечение' },
  { id: 'ortho', label: 'Ортодонтия' },
  { id: 'implant', label: 'Имплантация' },
  { id: 'surgery', label: 'Хирургия' },
  { id: 'kids', label: 'Детская' },
];

export type DirectionId =
  | 'checkup' | 'hygiene' | 'caries' | 'endo' | 'restoration' | 'braces' | 'aligners' | 'implant' | 'extraction' | 'kids';

export interface Direction { id: DirectionId; cat: CategoryId; name: string; text: string; from: number; visit: string }
export const directions: Direction[] = [
  { id: 'checkup', cat: 'prevention', name: 'Осмотр и консультация', text: 'Врач смотрит все зубы, при необходимости делает снимок и объясняет, что видит. Лечить в тот же день не обязательно.', from: 1500, visit: '40 минут' },
  { id: 'hygiene', cat: 'prevention', name: 'Профессиональная гигиена', text: 'Снятие налёта и камня ультразвуком, полировка, советы по домашнему уходу. Раз в полгода — хорошая привычка.', from: 5500, visit: '60 минут' },
  { id: 'caries', cat: 'treatment', name: 'Лечение кариеса', text: 'Под анестезией, с коффердамом. Пломба подбирается по цвету зуба; перед началом врач показывает снимок и план.', from: 4800, visit: '60–90 минут' },
  { id: 'endo', cat: 'treatment', name: 'Лечение каналов', text: 'Если воспалён нерв или ткани вокруг корня. Работаем под микроскопом, обычно в один-два визита.', from: 9000, visit: '90–120 минут' },
  { id: 'restoration', cat: 'treatment', name: 'Восстановление формы зуба', text: 'Скол, старая потемневшая пломба, стёртый край. Восстанавливаем композитом или вкладкой.', from: 7500, visit: '60–120 минут' },
  { id: 'braces', cat: 'ortho', name: 'Брекеты', text: 'Металлические или керамические. План лечения — после диагностики и снимков; сроки врач называет индивидуально.', from: 45000, visit: 'консультация 40 минут' },
  { id: 'aligners', cat: 'ortho', name: 'Элайнеры', text: 'Прозрачные съёмные капы. Подходят не при всех ситуациях — это решается на консультации ортодонта.', from: 120000, visit: 'консультация 40 минут' },
  { id: 'implant', cat: 'implant', name: 'Имплантация', text: 'Если зуба нет. Сначала — компьютерная томография и план: когда ставить имплант и чем закрыть промежуток на это время.', from: 38000, visit: 'консультация 40 минут' },
  { id: 'extraction', cat: 'surgery', name: 'Удаление зубов', text: 'В том числе зубов мудрости. Подробно объясняем, как вести себя после — и даём памятку с собой.', from: 3500, visit: '30–60 минут' },
  { id: 'kids', cat: 'kids', name: 'Детский приём', text: 'Первый визит — знакомство: кресло, инструменты, зеркало. Лечим, только если ребёнок готов. Родители рядом.', from: 1200, visit: '30 минут' },
];

/* ---------- Прайс ---------- */
export interface PriceItem { name: string; cat: CategoryId; price: number; from?: boolean }
export const prices: PriceItem[] = [
  { name: 'Консультация стоматолога', cat: 'prevention', price: 1500 },
  { name: 'Прицельный рентгеновский снимок', cat: 'prevention', price: 600 },
  { name: 'Ортопантомограмма (панорамный снимок)', cat: 'prevention', price: 1800 },
  { name: 'Профессиональная гигиена полости рта', cat: 'prevention', price: 5500 },
  { name: 'Отбеливание в кабинете', cat: 'prevention', price: 18000 },
  { name: 'Фторирование, один визит', cat: 'prevention', price: 1200 },
  { name: 'Анестезия', cat: 'treatment', price: 700 },
  { name: 'Лечение поверхностного кариеса', cat: 'treatment', price: 4800 },
  { name: 'Лечение глубокого кариеса', cat: 'treatment', price: 6500 },
  { name: 'Лечение каналов, однокорневой зуб', cat: 'treatment', price: 9000 },
  { name: 'Лечение каналов, многокорневой зуб', cat: 'treatment', price: 15000 },
  { name: 'Восстановление скола композитом', cat: 'treatment', price: 7500 },
  { name: 'Керамическая вкладка', cat: 'treatment', price: 24000 },
  { name: 'Консультация ортодонта', cat: 'ortho', price: 2000 },
  { name: 'Брекет-система металлическая, одна челюсть', cat: 'ortho', price: 45000, from: true },
  { name: 'Брекет-система керамическая, одна челюсть', cat: 'ortho', price: 62000, from: true },
  { name: 'Элайнеры, курс', cat: 'ortho', price: 120000, from: true },
  { name: 'Ретейнер после лечения', cat: 'ortho', price: 9000 },
  { name: 'Компьютерная томография челюсти', cat: 'implant', price: 3500 },
  { name: 'Установка импланта', cat: 'implant', price: 38000, from: true },
  { name: 'Коронка на имплант', cat: 'implant', price: 32000, from: true },
  { name: 'Удаление простое', cat: 'surgery', price: 3500 },
  { name: 'Удаление зуба мудрости', cat: 'surgery', price: 7000, from: true },
  { name: 'Детский осмотр и знакомство', cat: 'kids', price: 1200 },
  { name: 'Лечение молочного зуба', cat: 'kids', price: 3800, from: true },
  { name: 'Герметизация фиссур, один зуб', cat: 'kids', price: 1900 },
];

/** Фильтрация прайса — та же логика, что у общего фильтра (поиск по всем словам, ё = е). */
export function filterPrices(query: string, cat: CategoryId | 'all' = 'all'): PriceItem[] {
  const norm = (s: string) => s.toLowerCase().replace(/ё/g, 'е').trim();
  const words = norm(query).split(/\s+/).filter(Boolean);
  return prices.filter((p) => (cat === 'all' || p.cat === cat) && words.every((w) => norm(`${p.name} ${categories.find((c) => c.id === p.cat)!.label}`).includes(w)));
}

/* ---------- Врачи (вымышленные) ---------- */
export type DoctorId = 'melnikova' | 'orlov' | 'lisitsyna' | 'kim' | 'vorontsova';
export interface Doctor { id: DoctorId; name: string; initials: string; role: string; directions: DirectionId[]; approach: string; focus: string[]; days: number[] }
export const doctors: Doctor[] = [
  { id: 'melnikova', name: 'Анна Мельникова', initials: 'АМ', role: 'Стоматолог-терапевт', directions: ['checkup', 'caries', 'endo', 'restoration'],
    approach: 'Перед каждым действием говорит, что сейчас будет и сколько это займёт. Договаривается с пациентом о жесте «стоп» — и всегда останавливается.',
    focus: ['кариес и пломбы', 'лечение каналов под микроскопом', 'восстановление сколов'], days: [1, 2, 3, 4, 5] },
  { id: 'orlov', name: 'Дмитрий Орлов', initials: 'ДО', role: 'Хирург-имплантолог', directions: ['checkup', 'implant', 'extraction'],
    approach: 'Показывает план на снимке томографа и объясняет варианты — в том числе, когда имплант можно не ставить или стоит подождать.',
    focus: ['имплантация', 'удаление зубов мудрости', 'планирование по КТ'], days: [1, 3, 5, 6] },
  { id: 'lisitsyna', name: 'Елена Лисицына', initials: 'ЕЛ', role: 'Ортодонт', directions: ['checkup', 'braces', 'aligners'],
    approach: 'Начинает с вопроса, что именно хочется изменить. Объясняет разницу между брекетами и элайнерами без давления на выбор.',
    focus: ['брекеты', 'элайнеры', 'ортодонтия для взрослых'], days: [2, 4, 6] },
  { id: 'kim', name: 'Мария Ким', initials: 'МК', role: 'Гигиенист', directions: ['checkup', 'hygiene'],
    approach: 'Работает медленно и бережно, подбирает насадки для чувствительных зубов. После чистки показывает, на что обратить внимание дома.',
    focus: ['профессиональная гигиена', 'чувствительность зубов', 'подбор домашнего ухода'], days: [1, 2, 3, 4, 5, 6] },
  { id: 'vorontsova', name: 'Надежда Воронцова', initials: 'НВ', role: 'Детский стоматолог', directions: ['kids', 'checkup'],
    approach: 'Первый визит — знакомство без лечения. Даёт ребёнку подержать зеркало и «полечить» игрушку. Лечит, только когда ребёнок готов.',
    focus: ['адаптация к врачу', 'лечение молочных зубов', 'герметизация фиссур'], days: [2, 3, 5, 6] },
];

export function doctorsFor(dir: DirectionId | ''): Doctor[] {
  return dir ? doctors.filter((d) => d.directions.includes(dir)) : doctors;
}

/* ---------- Зубная формула FDI ---------- */
export type ToothKind = 'incisor' | 'canine' | 'premolar' | 'molar' | 'wisdom';
const kindByPos: ToothKind[] = ['incisor', 'incisor', 'canine', 'premolar', 'premolar', 'molar', 'molar', 'wisdom'];
const nameByPos = ['центральный резец', 'боковой резец', 'клык', 'первый премоляр', 'второй премоляр', 'первый моляр', 'второй моляр', 'зуб мудрости'];
const quadrant = { 1: 'верхний ряд, справа', 2: 'верхний ряд, слева', 3: 'нижний ряд, слева', 4: 'нижний ряд, справа' } as const;

/** Порядок на схеме — как при осмотре лицом к пациенту: слева направо 18…11 21…28, ниже 48…41 31…38. */
export const upperRow = [18, 17, 16, 15, 14, 13, 12, 11, 21, 22, 23, 24, 25, 26, 27, 28];
export const lowerRow = [48, 47, 46, 45, 44, 43, 42, 41, 31, 32, 33, 34, 35, 36, 37, 38];

export function toothInfo(fdi: number): { fdi: number; kind: ToothKind; name: string; where: string } {
  const q = Math.floor(fdi / 10) as 1 | 2 | 3 | 4;
  const pos = (fdi % 10) - 1;
  return { fdi, kind: kindByPos[pos], name: nameByPos[pos], where: quadrant[q] };
}

export interface Suggestion { title: string; text: string; directions: DirectionId[]; teeth?: number[] }

export function suggestForTooth(fdi: number): Suggestion {
  const t = toothInfo(fdi);
  const head = `Зуб ${fdi} — ${t.name}`;
  switch (t.kind) {
    case 'wisdom':
      return { title: head, text: 'Зубы мудрости часто растут неправильно или плохо чистятся. Иногда их лечат, иногда удаляют — решение принимается по снимку.', directions: ['extraction', 'checkup'] };
    case 'molar':
      return { title: head, text: 'Жевательные зубы чаще других страдают от кариеса. Если зуба нет — обсудим восстановление, если болит — начнём со снимка.', directions: ['caries', 'endo', 'implant'] };
    case 'premolar':
      return { title: head, text: 'Боль при накусывании, застревание еды или потемнение — повод показать зуб терапевту.', directions: ['caries', 'endo', 'restoration'] };
    case 'canine':
      return { title: head, text: 'Клыки держат нагрузку при смыкании. Сколы, стёртость или неправильное положение — к терапевту или ортодонту.', directions: ['restoration', 'braces', 'checkup'] };
    default:
      return { title: head, text: 'Передние зубы видны в улыбке: сколы, потемнение и неровности — частые причины прийти. Начнём с консультации.', directions: ['restoration', 'aligners', 'checkup'] };
  }
}

export type ConcernId = 'pain' | 'sensitive' | 'missing' | 'crooked' | 'checkup';
const front = [13, 12, 11, 21, 22, 23, 43, 42, 41, 31, 32, 33];
const molars = [16, 17, 26, 27, 36, 37, 46, 47];
export const concerns: { id: ConcernId; label: string; s: Suggestion }[] = [
  { id: 'pain', label: 'Болит зуб', s: { title: 'Боль', text: 'Острую боль не стоит терпеть до «удобного» дня — запишитесь на ближайшее время. Врач сделает снимок и сначала снимет боль, а план лечения обсудите потом.', directions: ['caries', 'endo', 'checkup'], teeth: molars } },
  { id: 'sensitive', label: 'Чувствительность', s: { title: 'Чувствительность', text: 'Реакция на холодное и сладкое бывает из-за кариеса, стёртой эмали или после отбеливания. Гигиенист найдёт причину и подберёт уход.', directions: ['hygiene', 'caries'], teeth: [14, 15, 24, 25, 34, 35, 44, 45] } },
  { id: 'missing', label: 'Нет зуба', s: { title: 'Нет зуба', text: 'Соседние зубы со временем смещаются в пустое место. Вариантов несколько — от импланта до протеза; хирург объяснит каждый по снимку.', directions: ['implant', 'checkup'], teeth: [36, 46] } },
  { id: 'crooked', label: 'Неровные зубы', s: { title: 'Неровные зубы', text: 'Исправить положение зубов можно в любом возрасте. Ортодонт покажет, что подойдёт именно вам: брекеты или элайнеры.', directions: ['braces', 'aligners'], teeth: front } },
  { id: 'checkup', label: 'Плановый осмотр', s: { title: 'Плановый осмотр', text: 'Раз в полгода — осмотр и профессиональная чистка. Это самый спокойный визит: ничего не болит, а проблемы видно заранее.', directions: ['checkup', 'hygiene'] } },
];

export function suggestForConcern(id: ConcernId): Suggestion {
  return concerns.find((c) => c.id === id)!.s;
}

/* ---------- Расписание ---------- */
export const slots = ['09:00', '10:00', '11:00', '12:00', '13:00', '14:00', '15:00', '16:00', '17:00', '18:00', '19:00', '20:00'];
export const saturdaySlots = ['10:00', '11:00', '12:00', '13:00', '14:00', '15:00', '16:00', '17:00'];
export function slotsForDate(dateIso: string): string[] {
  const [y, m, d] = dateIso.split('-').map(Number);
  const wd = new Date(y, m - 1, d).getDay();
  if (wd === 0) return [];
  return wd === 6 ? saturdaySlots : slots;
}
export function doctorWorks(doc: Doctor, dateIso: string): boolean {
  const [y, m, d] = dateIso.split('-').map(Number);
  return doc.days.includes(new Date(y, m - 1, d).getDay());
}

/* ---------- Первый визит ---------- */
export const firstVisit = [
  { title: 'Знакомство', text: 'Администратор встретит, предложит воду и попросит заполнить короткую анкету о здоровье.' },
  { title: 'Разговор', text: 'Врач спрашивает, что беспокоит, и рассказывает, что будет делать. Можно договориться о сигнале «стоп».' },
  { title: 'Осмотр и снимок', text: 'Если нужно — прицельный или панорамный снимок прямо в кабинете. Врач показывает его на экране.' },
  { title: 'План и цена', text: 'Вы получаете план лечения с ценами на руки. Решение — дома, без спешки.' },
];
export const bring = ['Паспорт', 'Старые снимки и выписки, если есть', 'Список лекарств, которые принимаете', 'Для ребёнка — свидетельство о рождении и любимую игрушку'];
export const payment = ['Карта, наличные, оплата по QR-коду', 'План лечения можно разбить на этапы', 'Документы для налогового вычета — по запросу'];
export const access = ['Вход с уровня тротуара, без ступеней', 'Кресло и проходы подходят для коляски', 'Детская зона с книгами у ресепшена', 'Парковка во дворе, 4 места'];

export const faq = [
  { q: 'Будет больно?', a: 'Лечение проводится под местной анестезией, а перед уколом слизистую обезболивают гелем. Если вы почувствуете дискомфорт, подайте условный знак — врач остановится.' },
  { q: 'Можно прийти просто поговорить?', a: 'Да. Консультация без лечения — нормальный первый шаг. Вы уйдёте с планом и ценами и решите всё дома.' },
  { q: 'Я давно не был у стоматолога и стесняюсь', a: 'Это частая ситуация, и никто не будет вас стыдить. Отметьте в записи, что волнуетесь, — врач выделит больше времени на разговор.' },
  { q: 'Цены на сайте окончательные?', a: 'Нет, цены на этом демо-сайте условные. В реальной клинике точную стоимость называют после осмотра и фиксируют в плане лечения.' },
  { q: 'С какого возраста вы принимаете детей?', a: 'С трёх лет. Первый визит — знакомство без лечения, чтобы ребёнок привык к кабинету.' },
];
