/**
 * «Рельеф» — вымышленное архитектурное бюро. Проекты, цены, сроки и контакты демонстрационные.
 * Фотографии — стоковые иллюстрации, не объекты бюро. Чистый TypeScript: функции расчёта тестируются напрямую.
 */

export const bureau = {
  name: 'Рельеф',
  descriptor: 'Архитектурное бюро. Проектируем и строим частные дома',
  phone: '+7 (900) 000-00-00',
  phoneHref: 'tel:+79000000000',
  email: 'hello@relief.example',
  address: 'Проезд Каменщиков, 3, офис 12',
  hours: 'Пн–Пт, 10:00–19:00',
};

export type TechKey = 'frame' | 'aerated' | 'glulam' | 'brick';
export type FloorsKey = '1' | '2' | 'attic';
export type AreaKey = 's' | 'm' | 'l';

export const techs: Record<TechKey, { label: string; short: string; perM2: number; months: number; note: string }> = {
  frame: { label: 'Каркас', short: 'каркас', perM2: 32000, months: 4, note: 'Быстрая сборка, тёплый контур за один сезон' },
  aerated: { label: 'Газобетон', short: 'газобетон', perM2: 38000, months: 6, note: 'Каменный дом без утеплителя снаружи' },
  glulam: { label: 'Клеёный брус', short: 'клеёный брус', perM2: 46000, months: 5, note: 'Тёплое дерево, минимальная усадка' },
  brick: { label: 'Кирпич', short: 'кирпич', perM2: 52000, months: 8, note: 'Самый долговечный и самый долгий вариант' },
};
export const floorsLabel: Record<FloorsKey, string> = { '1': 'один этаж', '2': 'два этажа', attic: 'этаж и мансарда' };
export const areaRanges: Record<AreaKey, { label: string; min: number; max: number }> = {
  s: { label: 'до 130 м²', min: 0, max: 130 },
  m: { label: '130–200 м²', min: 130, max: 200 },
  l: { label: 'от 200 м²', min: 200, max: Infinity },
};
export function areaKey(area: number): AreaKey {
  return area < 130 ? 's' : area < 200 ? 'm' : 'l';
}

/* ---------- Планировки: прямоугольники в метрах, начало координат — левый верхний угол ---------- */
export interface Room { name: string; x: number; y: number; w: number; h: number }
/** Дверь: o='h' — проём в горизонтальной стене на высоте y, от x длиной w; o='v' — в вертикальной стене x, от y. */
export interface Door { x: number; y: number; o: 'h' | 'v'; w?: number; entry?: boolean }
export interface Floor { id: string; name: string; w: number; h: number; rooms: Room[]; doors: Door[] }

export const roomArea = (r: Room) => Math.round(r.w * r.h * 10) / 10;
export const floorArea = (f: Floor) => Math.round(f.rooms.reduce((s, r) => s + r.w * r.h, 0) * 10) / 10;

export interface House {
  slug: string;
  name: string;
  lede: string;
  area: number;
  floors: FloorsKey;
  tech: TechKey;
  bedrooms: number;
  bathrooms: number;
  /** минимальный участок, соток */
  minPlot: number;
  /** габариты, м */
  size: string;
  roof: string;
  /** ключи фото в src/assets/construction */
  images: string[];
  plans: Floor[];
}

export const houses: House[] = [
  {
    slug: 'sosny', name: 'Сосны', area: 186, floors: '2', tech: 'glulam', bedrooms: 3, bathrooms: 3, minPlot: 10, size: '12 × 8,4 м', roof: 'двускатная, фальц',
    lede: 'Двухэтажный дом из клеёного бруса для участка в лесу: большая кухня-гостиная с выходом в сад, кабинет на первом этаже и три спальни наверху.',
    images: ['wood-house', 'interior-warm', 'interior-living'],
    plans: [
      { id: 'f1', name: 'Первый этаж', w: 12, h: 8.4, rooms: [
        { name: 'Кухня-гостиная', x: 0, y: 0, w: 7.2, h: 5.4 }, { name: 'Кабинет', x: 7.2, y: 0, w: 4.8, h: 3.6 },
        { name: 'Санузел', x: 7.2, y: 3.6, w: 2.4, h: 1.8 }, { name: 'Котельная', x: 9.6, y: 3.6, w: 2.4, h: 1.8 },
        { name: 'Гардероб', x: 0, y: 5.4, w: 2.4, h: 3 }, { name: 'Холл', x: 2.4, y: 5.4, w: 4.8, h: 3 }, { name: 'Прихожая', x: 7.2, y: 5.4, w: 4.8, h: 3 },
      ], doors: [
        { x: 9, y: 8.4, o: 'h', w: 1, entry: true }, { x: 7.2, y: 6.4, o: 'v' }, { x: 5.6, y: 5.4, o: 'h', w: 1.4 }, { x: 2.4, y: 6.4, o: 'v' },
        { x: 7.2, y: 1.4, o: 'v' }, { x: 7.8, y: 5.4, o: 'h', w: 0.8 }, { x: 10.4, y: 5.4, o: 'h', w: 0.8 },
      ] },
      { id: 'f2', name: 'Второй этаж', w: 12, h: 7.2, rooms: [
        { name: 'Спальня', x: 0, y: 0, w: 4.2, h: 4.2 }, { name: 'Спальня', x: 4.2, y: 0, w: 3.6, h: 4.2 }, { name: 'Мастер-спальня', x: 7.8, y: 0, w: 4.2, h: 4.2 },
        { name: 'Ванная', x: 0, y: 4.2, w: 3, h: 3 }, { name: 'Холл', x: 3, y: 4.2, w: 4.8, h: 3 }, { name: 'Гардероб', x: 7.8, y: 4.2, w: 1.8, h: 3 }, { name: 'Ванная', x: 9.6, y: 4.2, w: 2.4, h: 3 },
      ], doors: [
        { x: 3.2, y: 4.2, o: 'h' }, { x: 5.6, y: 4.2, o: 'h' }, { x: 8.3, y: 4.2, o: 'h', w: 0.8 }, { x: 7.8, y: 5.4, o: 'v' }, { x: 9.6, y: 5.2, o: 'v', w: 0.8 }, { x: 3, y: 5.2, o: 'v' },
      ] },
    ],
  },
  {
    slug: 'krona', name: 'Крона', area: 124, floors: '1', tech: 'frame', bedrooms: 3, bathrooms: 2, minPlot: 8, size: '15,6 × 8 м', roof: 'односкатная, мембрана',
    lede: 'Одноэтажный каркасный дом без лестниц: общая зона окнами в сад, спальни вдоль тихой стороны, мастер-спальня со своей ванной.',
    images: ['dusk-tree', 'interior-living', 'interior-gallery'],
    plans: [
      { id: 'f1', name: 'Этаж', w: 15.6, h: 8, rooms: [
        { name: 'Кухня-гостиная', x: 0, y: 0, w: 6.6, h: 8 }, { name: 'Санузел', x: 6.6, y: 0, w: 2.4, h: 3.4 }, { name: 'Спальня', x: 9, y: 0, w: 3.6, h: 3.4 },
        { name: 'Спальня', x: 12.6, y: 0, w: 3, h: 3.4 }, { name: 'Коридор', x: 6.6, y: 3.4, w: 9, h: 1.4 }, { name: 'Прихожая', x: 6.6, y: 4.8, w: 2.4, h: 3.2 },
        { name: 'Мастер-спальня', x: 9, y: 4.8, w: 4.2, h: 3.2 }, { name: 'Ванная', x: 13.2, y: 4.8, w: 2.4, h: 3.2 },
      ], doors: [
        { x: 7.3, y: 8, o: 'h', w: 1, entry: true }, { x: 7.3, y: 4.8, o: 'h' }, { x: 6.6, y: 3.5, o: 'v', w: 1.2 }, { x: 7.4, y: 3.4, o: 'h', w: 0.8 },
        { x: 10.2, y: 3.4, o: 'h' }, { x: 13.4, y: 3.4, o: 'h' }, { x: 10, y: 4.8, o: 'h' }, { x: 13.8, y: 4.8, o: 'h', w: 0.8 },
      ] },
    ],
  },
  {
    slug: 'sumerki', name: 'Сумерки', area: 149, floors: 'attic', tech: 'frame', bedrooms: 3, bathrooms: 2, minPlot: 8, size: '10,8 × 8,4 м', roof: 'крутая двускатная, черепица',
    lede: 'Дом с мансардой под крутой крышей: гостиная со вторым светом, спальня внизу для родителей или гостей и две детские наверху.',
    images: ['chalet-dusk', 'interior-gallery', 'interior-warm'],
    plans: [
      { id: 'f1', name: 'Первый этаж', w: 10.8, h: 8.4, rooms: [
        { name: 'Гостиная', x: 0, y: 0, w: 6, h: 5.2 }, { name: 'Кухня', x: 6, y: 0, w: 4.8, h: 3.6 }, { name: 'Кладовая', x: 6, y: 3.6, w: 1.8, h: 1.6 },
        { name: 'Санузел', x: 7.8, y: 3.6, w: 3, h: 1.6 }, { name: 'Спальня', x: 0, y: 5.2, w: 3.6, h: 3.2 }, { name: 'Холл', x: 3.6, y: 5.2, w: 3.6, h: 3.2 }, { name: 'Прихожая', x: 7.2, y: 5.2, w: 3.6, h: 3.2 },
      ], doors: [
        { x: 8.6, y: 8.4, o: 'h', w: 1, entry: true }, { x: 7.2, y: 6.2, o: 'v' }, { x: 4, y: 5.2, o: 'h', w: 1.4 }, { x: 3.6, y: 6.4, o: 'v' },
        { x: 6, y: 1, o: 'v', w: 1.6 }, { x: 6.4, y: 3.6, o: 'h', w: 0.8 }, { x: 8.4, y: 5.2, o: 'h', w: 0.8 },
      ] },
      { id: 'f2', name: 'Мансарда', w: 10.8, h: 5.4, rooms: [
        { name: 'Спальня', x: 0, y: 0, w: 4.2, h: 5.4 }, { name: 'Холл', x: 4.2, y: 0, w: 2.4, h: 3.6 }, { name: 'Ванная', x: 4.2, y: 3.6, w: 2.4, h: 1.8 }, { name: 'Спальня', x: 6.6, y: 0, w: 4.2, h: 5.4 },
      ], doors: [{ x: 4.2, y: 1.2, o: 'v' }, { x: 6.6, y: 1.2, o: 'v' }, { x: 4.9, y: 3.6, o: 'h', w: 0.8 }] },
    ],
  },
  {
    slug: 'terrasa', name: 'Терраса', area: 238, floors: '2', tech: 'aerated', bedrooms: 4, bathrooms: 3, minPlot: 12, size: '14,4 × 9 м', roof: 'плоская, эксплуатируемая',
    lede: 'Дом для большой семьи: гостевая спальня внизу, мастер-блок с гардеробной и ванной наверху, плоская кровля с террасой.',
    images: ['terrace-pool', 'interior-gallery', 'interior-living'],
    plans: [
      { id: 'f1', name: 'Первый этаж', w: 14.4, h: 9, rooms: [
        { name: 'Гостиная', x: 0, y: 0, w: 7.2, h: 6 }, { name: 'Кухня-столовая', x: 7.2, y: 0, w: 7.2, h: 4.8 }, { name: 'Холл', x: 7.2, y: 4.8, w: 3.6, h: 4.2 },
        { name: 'Прихожая', x: 10.8, y: 4.8, w: 3.6, h: 2.4 }, { name: 'Котельная', x: 10.8, y: 7.2, w: 3.6, h: 1.8 }, { name: 'Гостевая', x: 0, y: 6, w: 4.2, h: 3 }, { name: 'Санузел', x: 4.2, y: 6, w: 3, h: 3 },
      ], doors: [
        { x: 14.4, y: 5.6, o: 'v', w: 1, entry: true }, { x: 10.8, y: 5.4, o: 'v' }, { x: 8, y: 4.8, o: 'h', w: 1.4 }, { x: 7.2, y: 4.95, o: 'v' },
        { x: 1.5, y: 6, o: 'h' }, { x: 5.2, y: 6, o: 'h', w: 0.8 }, { x: 11.6, y: 7.2, o: 'h', w: 0.8 },
      ] },
      { id: 'f2', name: 'Второй этаж', w: 12, h: 9, rooms: [
        { name: 'Мастер-спальня', x: 0, y: 0, w: 5.4, h: 5 }, { name: 'Спальня', x: 5.4, y: 0, w: 3.3, h: 3.6 }, { name: 'Спальня', x: 8.7, y: 0, w: 3.3, h: 3.6 },
        { name: 'Коридор', x: 5.4, y: 3.6, w: 6.6, h: 1.4 }, { name: 'Гардероб', x: 0, y: 5, w: 2.4, h: 4 }, { name: 'Ванная', x: 2.4, y: 5, w: 3, h: 4 },
        { name: 'Холл', x: 5.4, y: 5, w: 2.4, h: 4 }, { name: 'Ванная', x: 7.8, y: 5, w: 4.2, h: 1.8 }, { name: 'Кабинет', x: 7.8, y: 6.8, w: 4.2, h: 2.2 },
      ], doors: [
        { x: 5.4, y: 3.8, o: 'v' }, { x: 0.8, y: 5, o: 'h', w: 0.8 }, { x: 3.4, y: 5, o: 'h', w: 0.8 }, { x: 6.2, y: 3.6, o: 'h' }, { x: 9.6, y: 3.6, o: 'h' },
        { x: 5.8, y: 5, o: 'h', w: 1.4 }, { x: 9, y: 5, o: 'h', w: 0.8 }, { x: 7.8, y: 7.4, o: 'v' },
      ] },
    ],
  },
  {
    slug: 'mel', name: 'Мел', area: 96, floors: '1', tech: 'aerated', bedrooms: 2, bathrooms: 2, minPlot: 6, size: '12 × 8 м', roof: 'плоская, мембрана',
    lede: 'Компактный белый дом для пары или небольшой семьи: всё на одном уровне, две спальни, кладовая и ровный бюджет.',
    images: ['white-cubes', 'white-pool', 'interior-living'],
    plans: [
      { id: 'f1', name: 'Этаж', w: 12, h: 8, rooms: [
        { name: 'Кухня-гостиная', x: 0, y: 0, w: 6.6, h: 5 }, { name: 'Мастер-спальня', x: 6.6, y: 0, w: 5.4, h: 3.6 }, { name: 'Коридор', x: 6.6, y: 3.6, w: 5.4, h: 1.4 },
        { name: 'Прихожая', x: 0, y: 5, w: 2.6, h: 3 }, { name: 'Санузел', x: 2.6, y: 5, w: 2.2, h: 3 }, { name: 'Спальня', x: 4.8, y: 5, w: 3.6, h: 3 },
        { name: 'Ванная', x: 8.4, y: 5, w: 1.8, h: 3 }, { name: 'Кладовая', x: 10.2, y: 5, w: 1.8, h: 3 },
      ], doors: [
        { x: 0.8, y: 8, o: 'h', w: 1, entry: true }, { x: 0.9, y: 5, o: 'h', w: 1.2 }, { x: 3.2, y: 5, o: 'h', w: 0.8 }, { x: 7, y: 5, o: 'h' },
        { x: 8.9, y: 5, o: 'h', w: 0.8 }, { x: 10.7, y: 5, o: 'h', w: 0.8 }, { x: 8, y: 3.6, o: 'h' }, { x: 6.6, y: 3.9, o: 'v' },
      ] },
    ],
  },
  {
    slug: 'konsol', name: 'Консоль', area: 312, floors: '2', tech: 'brick', bedrooms: 5, bathrooms: 3, minPlot: 15, size: '16,8 × 10,2 м', roof: 'плоская, с консолью',
    lede: 'Большой кирпичный дом с вынесенной консолью второго этажа: гостевая с сауной внизу, четыре спальни наверху, кабинет у кухни.',
    images: ['cantilever', 'white-villa', 'interior-gallery'],
    plans: [
      { id: 'f1', name: 'Первый этаж', w: 16.8, h: 10.2, rooms: [
        { name: 'Гостиная', x: 0, y: 0, w: 8.4, h: 6 }, { name: 'Кухня-столовая', x: 8.4, y: 0, w: 5.4, h: 6 }, { name: 'Кабинет', x: 13.8, y: 0, w: 3, h: 4.2 },
        { name: 'Кладовая', x: 13.8, y: 4.2, w: 3, h: 1.8 }, { name: 'Гостевая', x: 0, y: 6, w: 4.2, h: 4.2 }, { name: 'Санузел', x: 4.2, y: 6, w: 2.4, h: 2.4 },
        { name: 'Сауна', x: 4.2, y: 8.4, w: 2.4, h: 1.8 }, { name: 'Холл', x: 6.6, y: 6, w: 4.2, h: 4.2 }, { name: 'Прихожая', x: 10.8, y: 6, w: 3.6, h: 4.2 }, { name: 'Котельная', x: 14.4, y: 6, w: 2.4, h: 4.2 },
      ], doors: [
        { x: 12, y: 10.2, o: 'h', w: 1.2, entry: true }, { x: 10.8, y: 7, o: 'v' }, { x: 6.9, y: 6, o: 'h', w: 1.4 }, { x: 9, y: 6, o: 'h', w: 1.2 },
        { x: 1.6, y: 6, o: 'h' }, { x: 4.8, y: 6, o: 'h', w: 0.8 }, { x: 6.6, y: 8.9, o: 'v', w: 0.8 }, { x: 13.8, y: 1.6, o: 'v' }, { x: 13.8, y: 4.6, o: 'v', w: 0.8 }, { x: 14.4, y: 8.6, o: 'v', w: 0.8 },
      ] },
      { id: 'f2', name: 'Второй этаж', w: 14.4, h: 9.8, rooms: [
        { name: 'Мастер-спальня', x: 0, y: 0, w: 6, h: 4.8 }, { name: 'Гардероб', x: 6, y: 0, w: 2.4, h: 4.8 }, { name: 'Ванная', x: 8.4, y: 0, w: 2.4, h: 4.8 },
        { name: 'Спальня', x: 10.8, y: 0, w: 3.6, h: 4.8 }, { name: 'Коридор', x: 0, y: 4.8, w: 14.4, h: 1.4 }, { name: 'Спальня', x: 0, y: 6.2, w: 4.2, h: 3.6 },
        { name: 'Ванная', x: 4.2, y: 6.2, w: 2.4, h: 3.6 }, { name: 'Холл', x: 6.6, y: 6.2, w: 3, h: 3.6 }, { name: 'Спальня', x: 9.6, y: 6.2, w: 4.8, h: 3.6 },
      ], doors: [
        { x: 1.6, y: 4.8, o: 'h' }, { x: 6, y: 1.6, o: 'v' }, { x: 8.4, y: 1.6, o: 'v', w: 0.8 }, { x: 11.8, y: 4.8, o: 'h' }, { x: 1.4, y: 6.2, o: 'h' },
        { x: 4.9, y: 6.2, o: 'h', w: 0.8 }, { x: 7, y: 6.2, o: 'h', w: 1.6 }, { x: 11, y: 6.2, o: 'h' },
      ] },
    ],
  },
];

export const getHouse = (slug: string) => houses.find((h) => h.slug === slug);

/* ---------- Калькулятор бюджета ---------- */
export const foundations = {
  piles: { label: 'Свайно-винтовой', perM2: 2400 },
  strip: { label: 'Ленточный', perM2: 4800 },
  slab: { label: 'Утеплённая плита (УШП)', perM2: 6200 },
};
export const roofs = {
  metal: { label: 'Металлочерепица', perM2: 3200 },
  seam: { label: 'Фальцевая кровля', perM2: 5400 },
  flat: { label: 'Плоская эксплуатируемая', perM2: 6800 },
};
export const facades = {
  plaster: { label: 'Штукатурка', perM2: 3600 },
  wood: { label: 'Планкен', perM2: 5200 },
  clinker: { label: 'Клинкерная плитка', perM2: 7400 },
};
export const finishes = {
  shell: { label: 'Тёплый контур', perM2: 0, months: 0, note: 'Коробка, кровля, окна, входная дверь, утепление' },
  whitebox: { label: 'White box', perM2: 14000, months: 1.5, note: '+ инженерные сети, стяжка, штукатурка стен, разводка электрики' },
  turnkey: { label: 'Под ключ', perM2: 32000, months: 3, note: '+ чистовая отделка, сантехника, свет, двери' },
};
export const options = {
  terrace: { label: 'Терраса 20 м²', fixed: 480000, months: 0 },
  garage: { label: 'Гараж на 2 машины', fixed: 1350000, months: 1 },
  sauna: { label: 'Сауна', fixed: 620000, months: 0.5 },
  floorHeat: { label: 'Тёплый пол', perM2: 2200, months: 0 },
  smart: { label: 'Умный дом', fixed: 390000, months: 0 },
  utilities: { label: 'Подключение сетей', fixed: 560000, months: 0.5 },
} as const;
export type OptionKey = keyof typeof options;

export const areaLimits = { min: 80, max: 350, step: 2 };

export interface BudgetInput {
  area: number;
  tech: TechKey;
  foundation: keyof typeof foundations;
  roof: keyof typeof roofs;
  facade: keyof typeof facades;
  finish: keyof typeof finishes;
  options: OptionKey[];
}
export const defaultBudget: BudgetInput = { area: 150, tech: 'aerated', foundation: 'strip', roof: 'metal', facade: 'plaster', finish: 'whitebox', options: [] };

const round = (v: number, step: number) => Math.round(v / step) * step;

export function calcBudget(input: BudgetInput) {
  const area = Math.min(areaLimits.max, Math.max(areaLimits.min, Math.round(input.area)));
  const t = techs[input.tech];
  const parts = [
    { key: 'walls', label: `Коробка: ${t.short}`, sum: area * t.perM2 },
    { key: 'foundation', label: `Фундамент: ${foundations[input.foundation].label.toLowerCase()}`, sum: area * foundations[input.foundation].perM2 },
    { key: 'roof', label: `Кровля: ${roofs[input.roof].label.toLowerCase()}`, sum: area * roofs[input.roof].perM2 },
    { key: 'facade', label: `Фасад: ${facades[input.facade].label.toLowerCase()}`, sum: area * facades[input.facade].perM2 },
    { key: 'finish', label: `Отделка: ${finishes[input.finish].label}`, sum: area * finishes[input.finish].perM2 },
  ];
  const opts = [...new Set(input.options)].filter((k) => k in options);
  const optSum = opts.reduce((s, k) => {
    const o = options[k] as { fixed?: number; perM2?: number };
    return s + (o.fixed ?? 0) + (o.perM2 ?? 0) * area;
  }, 0);
  parts.push({ key: 'options', label: 'Опции', sum: optSum });
  const total = parts.reduce((s, p) => s + p.sum, 0);
  const extraMonths = Math.max(0, Math.ceil((area - 120) / 60)) * 0.5
    + finishes[input.finish].months
    + opts.reduce((s, k) => s + options[k].months, 0);
  return {
    area,
    parts,
    total,
    min: round(total * 0.94, 10000),
    max: round(total * 1.08, 10000),
    months: round(t.months + extraMonths, 0.5),
  };
}

/** «Цена от» в каталоге — тёплый контур с базовыми решениями под технологию. */
export function housePriceFrom(h: Pick<House, 'area' | 'tech'>) {
  return calcBudget({ ...defaultBudget, area: h.area, tech: h.tech, finish: 'shell' }).min;
}

/** Фильтр каталога, как на клиенте. */
export function filterHouses(list: House[], f: { area?: AreaKey | 'all'; floors?: FloorsKey | 'all'; tech?: TechKey | 'all' }) {
  return list.filter((h) => (!f.area || f.area === 'all' || areaKey(h.area) === f.area)
    && (!f.floors || f.floors === 'all' || h.floors === f.floors)
    && (!f.tech || f.tech === 'all' || h.tech === f.tech));
}

export const stages = [
  { title: 'Знакомство и участок', time: '1–2 недели', text: 'Выезжаем на участок, смотрим рельеф, соседей, подъезд и сети. Фиксируем бюджет и состав семьи.' },
  { title: 'Эскиз и смета', time: '3–4 недели', text: 'Два-три варианта планировки и посадки на участок. К выбранному — смета с разбивкой по этапам.' },
  { title: 'Рабочий проект', time: '4–6 недель', text: 'Архитектура, конструктив, инженерия. По этим чертежам строим и считаем материалы.' },
  { title: 'Фундамент', time: '3–5 недель', text: 'Геология, разбивка осей, фундамент под выбранную технологию. Фото- и видеоотчёт по каждому этапу.' },
  { title: 'Коробка и кровля', time: '2–4 месяца', text: 'Стены, перекрытия, кровля, окна. На этом этапе дом закрыт от погоды — тёплый контур.' },
  { title: 'Инженерия и фасад', time: '1–2 месяца', text: 'Отопление, водоснабжение, электрика, вентиляция. Параллельно — фасад.' },
  { title: 'Отделка и сдача', time: '1–3 месяца', text: 'White box или под ключ. Передаём исполнительную документацию и гарантийные обязательства.' },
];

export const included = {
  shell: ['Рабочий проект и привязка к участку', 'Фундамент под выбранную технологию', 'Стены, перекрытия, лестница', 'Кровля с утеплением', 'Окна и входная дверь', 'Технадзор и фотоотчёты'],
  notIncluded: ['Подключение к сетям (опция)', 'Внутренняя отделка (white box или под ключ)', 'Благоустройство участка'],
};
