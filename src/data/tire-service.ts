/**
 * «Протектор» — демо-данные сети шиномонтажей. Все цены, филиалы и расписание вымышленные.
 * Файл — чистый TS: его импортируют страницы и Playwright-тесты.
 */
import { busySlots } from '../scripts/date-strip';

export const brand = {
  name: 'Протектор',
  phone: '+7 (900) 000-00-00',
  phoneHref: 'tel:+79000000000',
  email: 'demo@protektor.example',
  hours: 'ежедневно',
};

/* ---------- Диаметры и типы автомобилей ---------- */
export const diameters = [13, 14, 15, 16, 17, 18, 19, 20, 21, 22] as const;
export type Diameter = (typeof diameters)[number];

export type CarTypeId = 'car' | 'crossover' | 'suv' | 'van';
export const carTypes: { id: CarTypeId; label: string; short: string; k: number; note: string }[] = [
  { id: 'car', label: 'Легковой', short: 'Легковой', k: 1, note: 'седан, хэтчбек, универсал' },
  { id: 'crossover', label: 'Кроссовер', short: 'Кроссовер', k: 1.15, note: 'паркетник, компактный SUV' },
  { id: 'suv', label: 'Внедорожник', short: 'Внедорожник', k: 1.35, note: 'рамный, полноразмерный' },
  { id: 'van', label: 'Коммерческий', short: 'Коммерч.', k: 1.5, note: 'фургон, микроавтобус, C-шины' },
];

/* ---------- Услуги ---------- */
export type ServiceId = 'swap' | 'mount' | 'balance' | 'wash' | 'puncture' | 'bead' | 'bags' | 'storage';
export interface TireService {
  id: ServiceId;
  name: string;
  /** за что берём деньги */
  unit: 'wheel' | 'once' | 'season';
  /** базовая цена за единицу для легкового авто, R13…R22 */
  prices: number[];
  /** минут на единицу работы */
  minutes: number;
  /** учитывать наценку runflat / низкий профиль */
  tyreWork: boolean;
  /** не зависит от типа автомобиля */
  flat?: boolean;
  group: 'season' | 'repair' | 'extra' | 'storage';
  text: string;
}

export const services: TireService[] = [
  { id: 'swap', name: 'Снятие и установка колеса', unit: 'wheel', group: 'season', tyreWork: true, minutes: 4,
    prices: [150, 160, 170, 180, 200, 220, 240, 260, 290, 320],
    text: 'Снимаем колесо со ступицы и ставим обратно с затяжкой по моменту.' },
  { id: 'mount', name: 'Монтаж и демонтаж шины', unit: 'wheel', group: 'season', tyreWork: true, minutes: 6,
    prices: [220, 240, 260, 290, 330, 370, 420, 470, 530, 600],
    text: 'Перебортовка: снимаем старую шину с диска и ставим новую или сезонную.' },
  { id: 'balance', name: 'Балансировка', unit: 'wheel', group: 'season', tyreWork: true, minutes: 5,
    prices: [200, 220, 240, 260, 290, 320, 360, 400, 450, 500],
    text: 'Стенд и грузики. Убирает биение руля на скорости.' },
  { id: 'wash', name: 'Мойка колёс', unit: 'wheel', group: 'extra', tyreWork: false, minutes: 2,
    prices: [60, 60, 70, 70, 80, 80, 90, 90, 100, 100],
    text: 'Отмываем диск и шину перед балансировкой — грязь мешает точности.' },
  { id: 'puncture', name: 'Ремонт прокола', unit: 'once', group: 'repair', tyreWork: false, minutes: 20,
    prices: [450, 450, 500, 500, 550, 600, 650, 700, 750, 800],
    text: 'Жгут или грибок изнутри — решаем после осмотра. Цена за один прокол.' },
  { id: 'bead', name: 'Герметизация бортов', unit: 'wheel', group: 'repair', tyreWork: true, minutes: 3,
    prices: [80, 80, 90, 90, 100, 110, 120, 130, 140, 150],
    text: 'Если колесо травит по кромке диска: чистим посадку и наносим герметик.' },
  { id: 'bags', name: 'Пакеты для шин', unit: 'wheel', group: 'extra', tyreWork: false, flat: true, minutes: 0,
    prices: [30, 30, 30, 30, 30, 30, 30, 30, 30, 30],
    text: 'Плотные пакеты, чтобы снятые колёса не испачкали багажник.' },
  { id: 'storage', name: 'Сезонное хранение', unit: 'season', group: 'storage', tyreWork: false, flat: true, minutes: 0,
    prices: [600, 650, 700, 750, 800, 900, 1000, 1100, 1200, 1300],
    text: 'Шины или колёса в сборе на стеллажах. Цена за одно колесо на сезон.' },
];

export const serviceGroups = [
  { id: 'season', label: 'Сезонная замена' },
  { id: 'repair', label: 'Ремонт' },
  { id: 'extra', label: 'Дополнительно' },
  { id: 'storage', label: 'Хранение' },
] as const;

export const surcharges = {
  runflat: { label: 'Runflat-шины', pct: 30, text: 'Жёсткая боковина, монтаж дольше и требует отдельной оснастки.' },
  lowProfile: { label: 'Низкий профиль', pct: 20, text: 'Профиль 45 и ниже — работаем аккуратнее с кромкой диска.' },
};

const round10 = (n: number) => Math.round(n / 10) * 10;

/** Цена за единицу услуги с учётом типа авто и наценок. */
export function unitPrice(id: ServiceId, carType: CarTypeId, d: Diameter, opts: { runflat?: boolean; lowProfile?: boolean } = {}): number {
  const s = services.find((x) => x.id === id)!;
  const i = diameters.indexOf(d);
  const k = s.flat ? 1 : carTypes.find((c) => c.id === carType)!.k;
  let pct = 0;
  if (s.tyreWork && opts.runflat) pct += surcharges.runflat.pct;
  if (s.tyreWork && opts.lowProfile) pct += surcharges.lowProfile.pct;
  return round10(s.prices[i] * k * (1 + pct / 100));
}

export interface CalcInput {
  carType: CarTypeId;
  diameter: Diameter;
  wheels: number;
  services: ServiceId[];
  runflat?: boolean;
  lowProfile?: boolean;
}
export interface CalcLine { id: ServiceId; name: string; qty: number; unitPrice: number; sum: number; minutes: number }

/** Расчёт стоимости и времени. Ремонт прокола считается за один прокол, остальное — за колесо. */
export function calcTire(input: CalcInput): { lines: CalcLine[]; total: number; minutes: number } {
  const wheels = Math.max(1, Math.min(4, Math.round(input.wheels)));
  const lines: CalcLine[] = services
    .filter((s) => input.services.includes(s.id))
    .map((s) => {
      const qty = s.unit === 'once' ? 1 : wheels;
      const up = unitPrice(s.id, input.carType, input.diameter, input);
      const surchargeTime = s.tyreWork ? 1 + ((input.runflat ? 0.3 : 0) + (input.lowProfile ? 0.2 : 0)) : 1;
      return { id: s.id, name: s.name, qty, unitPrice: up, sum: up * qty, minutes: Math.round(s.minutes * qty * surchargeTime) };
    });
  const total = lines.reduce((a, l) => a + l.sum, 0);
  // Приёмка и выдача автомобиля — 10 минут, если есть работы на посту
  const work = lines.reduce((a, l) => a + l.minutes, 0);
  const minutes = work > 0 ? work + 10 : 0;
  return { lines, total, minutes };
}

/** Комплекс «сезонная переобувка» для прайса: снятие/установка + монтаж + балансировка, за 4 колеса. */
export function seasonSetPrice(carType: CarTypeId, d: Diameter): number {
  return calcTire({ carType, diameter: d, wheels: 4, services: ['swap', 'mount', 'balance'] }).total;
}

/** Хранение комплекта из 4 колёс за сезон. */
export function storageSetPrice(d: Diameter): number {
  return unitPrice('storage', 'car', d) * 4;
}

export function formatDuration(min: number): string {
  if (min <= 0) return '—';
  const h = Math.floor(min / 60);
  const m = min % 60;
  return h ? `${h} ч${m ? ` ${m} мин` : ''}` : `${m} мин`;
}

/* ---------- Филиалы ---------- */
export type BranchId = 'north' | 'river' | 'ring' | 'south';
export interface Branch {
  id: BranchId;
  name: string;
  district: string;
  address: string;
  open: number; // час открытия
  close: number; // час закрытия (последний слот за час до)
  posts: number;
  /** координаты на схеме 1000×640 */
  x: number;
  y: number;
  services: string[];
  note: string;
  salt: number;
}

export const branches: Branch[] = [
  { id: 'north', name: 'Северный', district: 'Северный район', address: 'Промышленная ул., 14', open: 8, close: 21, posts: 4, x: 430, y: 128,
    services: ['Легковые и кроссоверы', 'Runflat', 'Хранение шин'], note: 'Въезд со стороны заправки, парковка на 12 машин.', salt: 1 },
  { id: 'river', name: 'Заречный', district: 'Заречье', address: 'Набережная ул., 3, стр. 2', open: 9, close: 21, posts: 3, x: 745, y: 300,
    services: ['Легковые и кроссоверы', 'Ремонт проколов', 'Хранение шин'], note: 'Сразу за мостом, второй поворот направо.', salt: 2 },
  { id: 'ring', name: 'Кольцевой', district: 'Кольцевая дорога, 18 км', address: 'Кольцевая дорога, 18 км, корп. 5', open: 8, close: 22, posts: 6, x: 168, y: 380,
    services: ['Все типы авто', 'Коммерческий транспорт', 'Колёса до R22', 'Хранение шин'], note: 'Высокие ворота — проезжают фургоны и микроавтобусы.', salt: 3 },
  { id: 'south', name: 'Южный', district: 'Южный район', address: 'ул. Литейщиков, 41', open: 9, close: 20, posts: 2, x: 520, y: 520,
    services: ['Легковые', 'Ремонт проколов', 'Балансировка'], note: 'Маленькая мастерская во дворе ТЦ, вход с парковки.', salt: 4 },
];

/** Слоты по 30 минут с открытия до часа до закрытия. */
export function slotsFor(b: Branch): string[] {
  const out: string[] = [];
  for (let h = b.open; h < b.close - 1; h++) {
    out.push(`${String(h).padStart(2, '0')}:00`, `${String(h).padStart(2, '0')}:30`);
  }
  out.push(`${String(b.close - 1).padStart(2, '0')}:00`);
  return out;
}

export function isoDate(d: Date): string {
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
}

/** Свободные слоты филиала на дату; для сегодняшнего дня — только через 30+ минут от now. */
export function freeSlots(b: Branch, dateIso: string, now: Date): string[] {
  const busy = busySlots(dateIso, slotsFor(b), b.salt);
  const today = isoDate(now) === dateIso;
  const nowMin = now.getHours() * 60 + now.getMinutes() + 30;
  return slotsFor(b).filter((s) => {
    if (busy.has(s)) return false;
    if (!today) return true;
    const [h, m] = s.split(':').map(Number);
    return h * 60 + m >= nowMin;
  });
}

/** Ближайшее свободное окно по всем (или одному) филиалам. */
export function nearestSlot(now: Date, list: Branch[] = branches): { branch: Branch; date: string; time: string; dayOffset: number } | null {
  for (let day = 0; day < 14; day++) {
    const d = new Date(now.getFullYear(), now.getMonth(), now.getDate() + day);
    const iso = isoDate(d);
    let best: { branch: Branch; time: string } | null = null;
    for (const b of list) {
      const t = freeSlots(b, iso, now)[0];
      if (t && (!best || t < best.time)) best = { branch: b, time: t };
    }
    if (best) return { ...best, date: iso, dayOffset: day };
  }
  return null;
}

export function dayWord(offset: number): string {
  return offset === 0 ? 'сегодня' : offset === 1 ? 'завтра' : 'послезавтра';
}

/* ---------- Хранение ---------- */
export const storageSteps = [
  { title: 'Снимаем', text: 'Привезите машину на переобувку — колёса снимем сразу на посту.' },
  { title: 'Моем и маркируем', text: 'Отмываем, отмечаем позицию на оси и выдаём квитанцию с номером места.' },
  { title: 'Храним', text: 'Стеллажи в сухом отапливаемом складе, шины без дисков — стоя, колёса — в стопке.' },
  { title: 'Ставим обратно', text: 'Запишитесь заранее — к вашему визиту комплект уже будет на посту.' },
];
export const storageTerms = [
  'Сезон — до 6 месяцев. Можно продлить в любом филиале.',
  'Принимаем шины без дисков и колёса в сборе — цена одинаковая.',
  'Склад при филиалах Северный, Заречный и Кольцевой.',
  'Забрать комплект можно в любом из этих трёх филиалов — предупредите за сутки.',
];

/* ---------- Автопарки ---------- */
export const fleetPoints = [
  'Договор и оплата по счёту, закрывающие документы раз в месяц.',
  'Отдельные посты под фургоны и C-шины в филиале «Кольцевой».',
  'Сезонная переобувка всего парка по графику, без очереди.',
];

/* ---------- FAQ ---------- */
export const faq = [
  { q: 'Где посмотреть диаметр колеса?', a: 'На боковине шины: в записи вида 205/55 R16 диаметр — число после буквы R. Его же можно найти на наклейке в проёме водительской двери.' },
  { q: 'Можно приехать без записи?', a: 'Можно, но в сезон живая очередь бывает долгой. Запись гарантирует пост в выбранное время; если опаздываете больше чем на 15 минут, слот может уйти следующему.' },
  { q: 'Почему цена зависит от типа машины?', a: 'Колёса кроссоверов и внедорожников тяжелее и шире, у коммерческих — усиленные шины. Работа занимает больше времени и оснастки.' },
  { q: 'Цена в калькуляторе окончательная?', a: 'Это стоимость перечисленных работ. Если при осмотре найдём грыжу, порез или погнутый диск, мастер сначала покажет повреждение и назовёт цену — без вашего согласия ничего не добавим.' },
  { q: 'Что такое runflat и как понять, что они у меня?', a: 'Шины с усиленной боковиной, на которых можно доехать после прокола. На боковине есть пометка RFT, ROF, SSR или ZP.' },
  { q: 'Как оплатить?', a: 'Картой, наличными или по QR-коду. Для автопарков — по счёту.' },
];
