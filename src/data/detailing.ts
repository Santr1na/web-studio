/**
 * Lumen Garage — данные демо (вымышленная студия детейлинга).
 * Чистый TS: без импортов Astro и изображений — файл используется и в тестах.
 * Все цены демонстрационные.
 */

export const studioInfo = {
  name: 'Lumen Garage',
  phone: '+7 (900) 000-00-00',
  phoneHref: 'tel:+79000000000',
  address: 'ул. Литейная, 7, бокс 2',
  district: 'промзона «Северная»',
  hours: 'Пн–Сб 9:00–21:00',
  hoursNote: 'Воскресенье — выдача автомобилей по договорённости',
  /** закрытые дни недели для записи (0 = воскресенье) */
  closedDays: [0],
  timeSlots: ['09:00', '10:30', '12:00', '13:30', '15:00', '16:30', '18:00', '19:30'],
};

/* ───────── Классы автомобилей ───────── */
export interface CarClass {
  id: string;
  index: string;
  name: string;
  examples: string;
  /** множитель к базовой цене (класс I = 1) */
  k: number;
}

export const carClasses: CarClass[] = [
  { id: 'c1', index: 'I', name: 'Компакт', examples: 'Mini Cooper, Audi A3, VW Golf', k: 1 },
  { id: 'c2', index: 'II', name: 'Бизнес-седан', examples: 'BMW 5, Mercedes E, Audi A6', k: 1.15 },
  { id: 'c3', index: 'III', name: 'Кроссовер', examples: 'Porsche Macan, BMW X5, Volvo XC90', k: 1.3 },
  { id: 'c4', index: 'IV', name: 'Спорткар', examples: 'Porsche 911, Mercedes-AMG GT, BMW M4', k: 1.25 },
  { id: 'c5', index: 'V', name: 'Большой внедорожник', examples: 'Range Rover, Mercedes G, Cadillac Escalade', k: 1.5 },
];

/* ───────── Калькулятор ───────── */
export interface CalcOption {
  id: string;
  label: string;
  /** цена для класса I, ₽: от–до */
  min: number;
  max: number;
  days: number;
}

export interface CalcGroup {
  id: string;
  title: string;
  note?: string;
  /** single — один вариант из списка (с «нет»), toggle — включить/выключить */
  kind: 'single' | 'toggle';
  /** цена зависит от класса автомобиля */
  scale: boolean;
  /** работа идёт параллельно основным (не прибавляет дни к кузовным работам) */
  parallel?: boolean;
  options: CalcOption[];
}

export const calcGroups: CalcGroup[] = [
  {
    id: 'ppf',
    title: 'Защитная плёнка',
    note: 'Полиуретан, глянец или мат',
    kind: 'single',
    scale: true,
    options: [
      { id: 'zone', label: 'Ударная зона', min: 45000, max: 60000, days: 1 },
      { id: 'front', label: 'Передняя часть', min: 95000, max: 120000, days: 2 },
      { id: 'full', label: 'Полный кузов', min: 260000, max: 320000, days: 4 },
    ],
  },
  {
    id: 'color',
    title: 'Цветная оклейка',
    note: 'Смена цвета кузова целиком',
    kind: 'toggle',
    scale: true,
    options: [{ id: 'on', label: 'Цветная оклейка', min: 180000, max: 230000, days: 4 }],
  },
  {
    id: 'polish',
    title: 'Полировка',
    kind: 'single',
    scale: true,
    options: [
      { id: 'light', label: 'Освежающая, 1 этап', min: 18000, max: 24000, days: 1 },
      { id: 'deep', label: 'Восстановительная, 2–3 этапа', min: 35000, max: 48000, days: 2 },
    ],
  },
  {
    id: 'ceramic',
    title: 'Керамическое покрытие',
    kind: 'single',
    scale: true,
    options: [
      { id: 'one', label: 'Керамика, 1 слой', min: 28000, max: 35000, days: 1 },
      { id: 'two', label: 'Керамика, 2 слоя', min: 42000, max: 52000, days: 2 },
    ],
  },
  {
    id: 'antichrome',
    title: 'Антихром',
    note: 'Молдинги, решётка, шильдики',
    kind: 'toggle',
    scale: true,
    options: [{ id: 'on', label: 'Антихром', min: 25000, max: 40000, days: 1 }],
  },
  {
    id: 'tint',
    title: 'Тонировка',
    note: 'Задняя полусфера, по ГОСТ',
    kind: 'toggle',
    scale: false,
    parallel: true,
    options: [{ id: 'on', label: 'Тонировка', min: 12000, max: 18000, days: 1 }],
  },
  {
    id: 'interior',
    title: 'Детейлинг салона',
    note: 'Химчистка и защита кожи',
    kind: 'toggle',
    scale: true,
    parallel: true,
    options: [{ id: 'on', label: 'Детейлинг салона', min: 22000, max: 30000, days: 1 }],
  },
];

/** Выбор пользователя: id группы → id варианта (для toggle — 'on') */
export type CalcSelection = Record<string, string | undefined>;

export interface CalcLine {
  group: string;
  label: string;
  min: number;
  max: number;
  days: number;
}

export interface CalcResult {
  lines: CalcLine[];
  min: number;
  max: number;
  days: number;
}

/** Округление до 500 ₽ — так смета выглядит честно, без «копеечной точности». */
export function round500(v: number): number {
  return Math.round(v / 500) * 500;
}

/**
 * Предварительная смета.
 * Кузовные работы идут последовательно (дни складываются), салон и тонировка — параллельно,
 * поэтому срок = max(сумма кузовных дней, самая долгая параллельная работа).
 */
export function calcEstimate(classId: string, selection: CalcSelection): CalcResult {
  const cls = carClasses.find((c) => c.id === classId) ?? carClasses[0];
  const lines: CalcLine[] = [];
  let seq = 0;
  let par = 0;
  for (const g of calcGroups) {
    const pick = selection[g.id];
    if (!pick) continue;
    const opt = g.options.find((o) => o.id === pick);
    if (!opt) continue;
    const k = g.scale ? cls.k : 1;
    const line = { group: g.id, label: opt.label, min: round500(opt.min * k), max: round500(opt.max * k), days: opt.days };
    lines.push(line);
    if (g.parallel) par = Math.max(par, opt.days);
    else seq += opt.days;
  }
  return {
    lines,
    min: lines.reduce((s, l) => s + l.min, 0),
    max: lines.reduce((s, l) => s + l.max, 0),
    days: lines.length ? Math.max(seq, par) : 0,
  };
}

/* ───────── Каталог услуг ───────── */
export interface Service {
  id: string;
  /** группа калькулятора и вариант, который подставит кнопка «В расчёт» */
  calc: { group: string; option: string };
  title: string;
  short: string;
  lead: string;
  includes: string[];
  duration: string;
  priceFrom: number;
  photo: string;
  photoPos?: string;
  frame: string;
}

export const services: Service[] = [
  {
    id: 'ppf',
    calc: { group: 'ppf', option: 'front' },
    title: 'Защитная оклейка',
    short: 'PPF',
    lead: 'Прозрачный полиуретан забирает на себя сколы, песок и реагенты. Лак под ним остаётся заводским.',
    includes: [
      'Мойка и обезжиривание, осмотр под светом 5600 K',
      'Снятие эмблем и уплотнителей там, где это нужно',
      'Раскрой по лекалам, заворот плёнки на кромки',
      'Контроль через 48 часов после выдачи',
    ],
    duration: '1–4 дня',
    priceFrom: 45000,
    photo: 'bmw-m4',
    photoPos: '50% 66%',
    frame: 'Капот и бампер — первая линия сколов',
  },
  {
    id: 'color',
    calc: { group: 'color', option: 'on' },
    title: 'Цветная оклейка',
    short: 'Цвет',
    lead: 'Смена цвета без покраски: мат, сатин, глянец. Плёнку можно снять — заводской цвет остаётся под ней.',
    includes: [
      'Подбор цвета по образцам на кузове, при дневном и тёплом свете',
      'Разбор ручек, фонарей и молдингов',
      'Оклейка проёмов — по желанию',
      'Памятка по уходу за матовой плёнкой',
    ],
    duration: '4–6 дней',
    priceFrom: 180000,
    photo: 'amg-matte',
    photoPos: '50% 60%',
    frame: 'Матовый серый, сатиновая фактура',
  },
  {
    id: 'polish',
    calc: { group: 'polish', option: 'light' },
    title: 'Полировка',
    short: 'Полировка',
    lead: 'Снимаем голограммы и мелкие царапины, возвращаем глубину цвета. Толщину лака замеряем до и после.',
    includes: [
      'Замер толщиномером по всем элементам',
      'Освежающая (1 этап) или восстановительная (2–3 этапа)',
      'Работа под разными источниками света',
      'Финишная защита воском или подготовка под керамику',
    ],
    duration: '1–2 дня',
    priceFrom: 18000,
    photo: 'porsche-black',
    photoPos: '50% 62%',
    frame: 'Чёрный лак — самый честный тест полировки',
  },
  {
    id: 'ceramic',
    calc: { group: 'ceramic', option: 'one' },
    title: 'Керамическое покрытие',
    short: 'Керамика',
    lead: 'Твёрдый слой поверх лака: грязь держится хуже, вода скатывается, мыть проще.',
    includes: [
      'Обязательная подготовка: мойка, деконтаминация, полировка',
      'Один или два слоя состава',
      'Покрытие дисков и стёкол — по желанию',
      'Сушка в боксе с контролем температуры',
    ],
    duration: '1–2 дня',
    priceFrom: 28000,
    photo: 'foam-wash',
    photoPos: '40% 50%',
    frame: 'Вода и пена после нанесения состава',
  },
  {
    id: 'antichrome',
    calc: { group: 'antichrome', option: 'on' },
    title: 'Антихром',
    short: 'Антихром',
    lead: 'Чёрный глянец или мат вместо хрома на молдингах, решётке и шильдиках. Обратимо.',
    includes: [
      'Плёнка или окраска элементов — по согласованию',
      'Снятие и обратная установка деталей',
      'Решётка радиатора и шильдики',
    ],
    duration: '1 день',
    priceFrom: 25000,
    photo: 'audi-rs',
    photoPos: '50% 78%',
    frame: 'Решётка и окантовки — в чёрном',
  },
  {
    id: 'tint',
    calc: { group: 'tint', option: 'on' },
    title: 'Тонировка',
    short: 'Тонировка',
    lead: 'Задняя полусфера плёнками, которые не дают «зеркала» и не мешают датчикам.',
    includes: [
      'Задние стёкла и заднее стекло',
      'Атермальная плёнка на лобовое — по ГОСТ, по желанию',
      'Проверка пропускания прибором при выдаче',
    ],
    duration: '1 день',
    priceFrom: 12000,
    photo: 'sedan-garage',
    photoPos: '50% 60%',
    frame: 'Задняя полусфера, плёнка 5 %',
  },
  {
    id: 'interior',
    calc: { group: 'interior', option: 'on' },
    title: 'Детейлинг салона',
    short: 'Салон',
    lead: 'Химчистка, уход за кожей и пластиком без глянцевого «жира» и сильных отдушек.',
    includes: [
      'Чистка сидений, потолка, ковров и багажника',
      'Очистка и защитный крем для кожи',
      'Пластик — матовое средство без блеска',
      'Озонирование — по желанию',
    ],
    duration: '1 день',
    priceFrom: 22000,
    photo: 'hand-wash',
    photoPos: '55% 55%',
    frame: 'Ручная работа, без пеногенераторов в салоне',
  },
];

/* ───────── Работы ───────── */
export const bodyTypes = [
  { id: 'sedan', label: 'Седан' },
  { id: 'crossover', label: 'Кроссовер' },
  { id: 'sport', label: 'Спорткар' },
  { id: 'suv', label: 'Внедорожник' },
] as const;

export const workTags = [
  { id: 'ppf', label: 'PPF' },
  { id: 'color', label: 'Цвет' },
  { id: 'polish', label: 'Полировка' },
  { id: 'ceramic', label: 'Керамика' },
  { id: 'antichrome', label: 'Антихром' },
] as const;

export interface Work {
  id: string;
  photo: string;
  car: string;
  body: (typeof bodyTypes)[number]['id'];
  tags: (typeof workTags)[number]['id'][];
  work: string;
  /** раскладка в сетке: wide — широкий кадр, tall — вертикальный */
  shape: 'wide' | 'tall' | 'std';
  pos?: string;
}

export const works: Work[] = [
  { id: 'w1', photo: 'rangerover', car: 'Range Rover Sport', body: 'suv', tags: ['ppf', 'antichrome'], work: 'Полный кузов в PPF, антихром решётки', shape: 'wide', pos: '50% 60%' },
  { id: 'w2', photo: 'porsche-gt', car: 'Porsche 911 GT3', body: 'sport', tags: ['ceramic', 'polish'], work: 'Полировка в 2 этапа, керамика в 2 слоя', shape: 'tall', pos: '50% 65%' },
  { id: 'w3', photo: 'panamera', car: 'Porsche Panamera', body: 'sedan', tags: ['ppf'], work: 'Передняя часть в PPF', shape: 'std', pos: '50% 60%' },
  { id: 'w4', photo: 'amg-matte', car: 'Mercedes-AMG GT R', body: 'sport', tags: ['color'], work: 'Цветная оклейка, матовый серый', shape: 'std', pos: '50% 60%' },
  { id: 'w5', photo: 'nissan-dark', car: 'Nissan Juke', body: 'crossover', tags: ['ceramic'], work: 'Керамика в 1 слой', shape: 'tall', pos: '50% 70%' },
  { id: 'w6', photo: 'amg-harbor', car: 'Mercedes-AMG GT', body: 'sport', tags: ['ppf', 'ceramic'], work: 'Ударная зона в PPF, керамика', shape: 'tall', pos: '50% 75%' },
  { id: 'w7', photo: 'sedan-garage', car: 'Toyota Camry', body: 'sedan', tags: ['antichrome', 'polish'], work: 'Антихром, освежающая полировка', shape: 'wide', pos: '50% 62%' },
  { id: 'w8', photo: 'supra', car: 'Toyota Supra A80', body: 'sport', tags: ['polish', 'ceramic'], work: 'Восстановительная полировка, керамика', shape: 'std', pos: '50% 70%' },
  { id: 'w9', photo: 'camaro-garage', car: 'Chevrolet Camaro', body: 'sport', tags: ['antichrome', 'ppf'], work: 'Антихром, оптика в PPF', shape: 'std', pos: '70% 60%' },
];

/* ───────── Процесс ───────── */
export const steps = [
  { title: 'Осмотр под светом', text: 'Вместе обходим машину под лампой 5600 K, фиксируем сколы и царапины на фото.' },
  { title: 'Смета и сроки', text: 'Называем точную сумму и день выдачи. Расчёт на сайте — ориентир до осмотра.' },
  { title: 'Работа в закрытом боксе', text: 'Без сквозняков и пыли. Присылаем фото этапов в мессенджер.' },
  { title: 'Выдача', text: 'Показываем результат под тем же светом, рассказываем об уходе.' },
];

/* ───────── FAQ ───────── */
export const faq = [
  {
    q: 'Почему на сайте вилка, а не точная цена?',
    a: 'Итог зависит от состояния лака и конкретной модели: у двух кроссоверов одного класса площадь бампера может отличаться в полтора раза. Точную сумму называем после осмотра, она не выходит за верхнюю границу расчёта без вашего согласия.',
  },
  {
    q: 'Сколько служит защитная плёнка?',
    a: 'Срок службы указывает производитель плёнки. До начала работ показываем паспорт материала и условия гарантии производителя.',
  },
  {
    q: 'Можно ли мыть машину после керамики?',
    a: 'Первые 7 дней — только бесконтактно и без химии. Дальше — обычная двухфазная мойка, без жёстких щёток. Памятку отдаём при выдаче.',
  },
  {
    q: 'Нужно ли оставлять автомобиль?',
    a: 'Для плёнки, полировки и керамики — да, на срок из сметы. Салон и тонировку можно сделать за день, пока вы на работе.',
  },
  {
    q: 'Работаете с матовыми заводскими покрытиями?',
    a: 'Да. Матовый лак нельзя полировать, поэтому для него есть отдельные плёнки и составы. Скажите об этом при записи.',
  },
  {
    q: 'Что если на кузове уже есть сколы?',
    a: 'Мелкие сколы подкрашиваем перед оклейкой, крупные повреждения — к кузовному мастеру. Под плёнку дефект не прячем.',
  },
];

/* ───────── Схема зон кузова: что защищать и чем ─────────
 * x, y — положение точки на кадре раздела «Технология», в процентах.
 * Схема ознакомительная: окончательный план защиты составляется на осмотре. */
export interface Zone {
  id: string;
  label: string;
  x: number;
  y: number;
  risk: string;
  advice: string;
  /** какая услуга закрывает зону — id вкладки в «Услугах» */
  svc: 'ppf' | 'ceramic' | 'polish' | 'tint' | 'antichrome';
  svcLabel: string;
}
export const zones: Zone[] = [
  { id: 'bumper', label: 'Передний бампер', x: 22, y: 50, svc: 'ppf', svcLabel: 'Плёнка PPF',
    risk: 'Первым принимает песок и гравий с трассы: здесь появляется больше всего сколов.',
    advice: 'Полиуретановая плёнка забирает удар на себя; при повреждении меняется только деталь плёнки.' },
  { id: 'hood', label: 'Капот', x: 33, y: 30, svc: 'ppf', svcLabel: 'Плёнка PPF',
    risk: 'Передняя кромка и центр капота страдают от камней и реагентов.',
    advice: 'Обычно клеим полностью или передние 40 см — входит в пакет «Передняя часть».' },
  { id: 'lights', label: 'Фары', x: 44, y: 38, svc: 'ppf', svcLabel: 'Плёнка PPF',
    risk: 'Пластик мутнеет от песка и ультрафиолета, на стекле остаются сколы.',
    advice: 'Прозрачная плёнка на оптику не меняет свет фар и сохраняет прозрачность.' },
  { id: 'fender', label: 'Передние крылья', x: 55, y: 33, svc: 'ppf', svcLabel: 'Плёнка PPF',
    risk: 'Зона за колесом: летящий из-под шин песок шлифует лак.',
    advice: 'Клеим целиком с заворотом на кромку, чтобы плёнку не было видно.' },
  { id: 'roof', label: 'Крыша и стойки', x: 52, y: 14, svc: 'ceramic', svcLabel: 'Керамика',
    risk: 'Солнце, птицы и смола: лак на горизонтальных панелях стареет быстрее.',
    advice: 'Керамическое покрытие даёт гидрофобный слой — грязь и вода скатываются легче.' },
  { id: 'mirrors', label: 'Зеркала', x: 70, y: 24, svc: 'ppf', svcLabel: 'Плёнка PPF',
    risk: 'Выступающие корпуса зеркал задевают при парковке и ловят гравий.',
    advice: 'Небольшие детали плёнки по лекалам, входят в пакет «Ударная зона».' },
  { id: 'sills', label: 'Двери и пороги', x: 76, y: 45, svc: 'ceramic', svcLabel: 'Керамика',
    risk: 'Пороги собирают реагенты, на дверях — царапины от ключей и сумок.',
    advice: 'Пороги — в плёнку, двери — керамика после освежающей полировки.' },
  { id: 'wheels', label: 'Диски', x: 59, y: 52, svc: 'ceramic', svcLabel: 'Керамика',
    risk: 'Тормозная пыль въедается в лак дисков и плохо отмывается.',
    advice: 'Керамика для дисков упрощает мойку; наносим на снятые колёса.' },
];
