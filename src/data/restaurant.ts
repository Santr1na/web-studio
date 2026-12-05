/**
 * «Зола» — вымышленный ресторан кухни открытого огня. Все блюда, цены, события и контакты демонстрационные.
 * Файл — чистый TypeScript (без astro и изображений): функции расчёта импортируются в тесты.
 */

export const info = {
  name: 'Зола',
  tagline: 'Кухня открытого огня',
  address: 'ул. Кузнечная, 14',
  addressNote: 'вход со двора, по запаху дыма',
  phone: '+7 (900) 000-00-00',
  phoneHref: 'tel:+79000000000',
  hoursShort: 'ежедневно 12:00–00:00',
  hours: [
    { days: 'Пн–Чт', time: '12:00–00:00' },
    { days: 'Пт–Сб', time: '12:00–01:00' },
    { days: 'Вс', time: '12:00–23:00' },
  ],
  kitchenNote: 'Кухня принимает заказы до 23:00, в воскресенье — до 22:00.',
};

export type TagKey = 'fire' | 'veg' | 'spicy';
export const tags: Record<TagKey, { label: string; hint: string }> = {
  fire: { label: 'огонь', hint: 'готовится на открытом огне или углях' },
  veg: { label: 'вегетарианское', hint: 'без мяса и рыбы' },
  spicy: { label: 'острое', hint: 'заметная острота' },
};

export interface Category { id: string; name: string; note: string }
export const categories: Category[] = [
  { id: 'starters', name: 'Закуски', note: 'К вину и к разговору, пока разгорается печь' },
  { id: 'vegetables', name: 'Овощи с углей', note: 'Печём целиком в золе, потом доводим на решётке' },
  { id: 'fish', name: 'Рыба и море', note: 'Рыба на решётке над берёзовыми углями' },
  { id: 'meat', name: 'Мясо с огня', note: 'Отдыхает после жара столько же, сколько готовилось' },
  { id: 'bread', name: 'Хлеб и соусы', note: 'Хлеб печём каждое утро в той же печи' },
  { id: 'desserts', name: 'Десерты', note: 'Сладкое тоже бывает копчёным' },
  { id: 'drinks', name: 'Напитки', note: 'Коктейли бара у огня и вино по бокалам' },
];

export interface Dish {
  id: string;
  cat: string;
  name: string;
  desc: string;
  composition: string;
  weight: string;
  price: number;
  tags: TagKey[];
  allergens: string[];
  /** ключ фото в src/assets/restaurant */
  image?: string;
  /** показывать в подборке на главной */
  featured?: boolean;
  /** блюдо сезонного меню: вкладка «Сезонное» и слайдер первого экрана */
  seasonal?: boolean;
}

export const dishes: Dish[] = [
  // Закуски
  { id: 'tartare', cat: 'starters', name: 'Тартар из говядины на углях', desc: 'Вырезка, опалённая за секунды, желток, копчёная горчица', composition: 'говяжья вырезка, желток, копчёная горчица, каперсы, шалот, хлеб из печи', weight: '160 г', price: 890, tags: ['fire'], allergens: ['яйцо', 'горчица', 'глютен'], featured: true },
  { id: 'caprese', cat: 'starters', name: 'Томаты и моцарелла', desc: 'Поздние томаты, базилик, бальзамик', composition: 'томаты, моцарелла, базилик, оливковое масло, бальзамический соус', weight: '230 г', price: 690, tags: ['veg'], allergens: ['молоко'], image: 'caprese', seasonal: true },
  { id: 'burrata', cat: 'starters', name: 'Буррата и печёные томаты', desc: 'Томаты из золы, масло с зелёным луком', composition: 'буррата, томаты черри, масло зелёного лука, базилик, хлеб', weight: '220 г', price: 760, tags: ['veg', 'fire'], allergens: ['молоко', 'глютен'] },
  { id: 'liver', cat: 'starters', name: 'Паштет из куриной печени', desc: 'Брусничный джем, тост из печи', composition: 'куриная печень, сливочное масло, коньяк, брусника, хлеб', weight: '150 г', price: 540, tags: [], allergens: ['молоко', 'глютен', 'алкоголь'] },
  { id: 'peppers', cat: 'starters', name: 'Перцы падрон', desc: 'Обжарены на чугуне, крупная соль, лимон', composition: 'перцы падрон, морская соль, лимон, оливковое масло', weight: '120 г', price: 480, tags: ['veg', 'fire', 'spicy'], allergens: [] },
  { id: 'salad', cat: 'starters', name: 'Салат с печёной свёклой', desc: 'Козий сыр, тыквенные семечки, апельсин', composition: 'свёкла из золы, козий сыр, руккола, апельсин, тыквенные семечки', weight: '210 г', price: 620, tags: ['veg'], allergens: ['молоко'], image: 'salad', featured: true },

  // Овощи
  { id: 'cabbage', cat: 'vegetables', name: 'Капуста целиком из золы', desc: 'Чёрная снаружи, сладкая внутри; соус из жжёного масла', composition: 'молодая капуста, коричневое масло, лимон, укроп, сухари', weight: '300 г', price: 590, tags: ['veg', 'fire'], allergens: ['молоко', 'глютен'], featured: true },
  { id: 'eggplant', cat: 'vegetables', name: 'Баклажан на углях', desc: 'Тахини, гранат, кинза, острое масло', composition: 'баклажан, тахини, гранат, кинза, масло с чили', weight: '260 г', price: 560, tags: ['veg', 'fire', 'spicy'], allergens: ['кунжут'] },
  { id: 'veg-plate', cat: 'vegetables', name: 'Овощи с решётки к столу', desc: 'Кабачок, перец, лук, соус ромеско', composition: 'кабачок, сладкий перец, красный лук, ромеско (миндаль, перец, хлеб)', weight: '380 г', price: 740, tags: ['veg', 'fire'], allergens: ['орехи', 'глютен'], image: 'plate-veg' },
  { id: 'potato', cat: 'vegetables', name: 'Картофель в углях', desc: 'Сметана с копчёным маслом, зелёный лук', composition: 'картофель, сметана, копчёное масло, зелёный лук', weight: '250 г', price: 390, tags: ['veg', 'fire'], allergens: ['молоко'] },

  // Рыба
  { id: 'trout', cat: 'fish', name: 'Форель целиком на решётке', desc: 'Лимон с углей, масло с фенхелем', composition: 'форель, лимон, фенхель, сливочное масло', weight: '380 г', price: 1290, tags: ['fire'], allergens: ['рыба', 'молоко'], featured: true },
  { id: 'stew', cat: 'fish', name: 'Креветки в томатном рагу', desc: 'Томаты, копчёная паприка, рис с зеленью', composition: 'тигровые креветки, томаты, копчёная паприка, чеснок, рис', weight: '340 г', price: 1180, tags: ['spicy'], allergens: ['ракообразные'], image: 'seafood-stew' },
  { id: 'pasta', cat: 'fish', name: 'Спагетти с креветками', desc: 'Черри с огня, чили, петрушка', composition: 'спагетти, креветки, томаты черри, чили, чеснок, петрушка', weight: '300 г', price: 990, tags: ['spicy'], allergens: ['глютен', 'ракообразные'], image: 'shrimp-pasta' },
  { id: 'octopus', cat: 'fish', name: 'Осьминог на углях', desc: 'Печёный картофель, айоли с дымом', composition: 'осьминог, картофель, айоли, копчёная паприка', weight: '230 г', price: 1650, tags: ['fire'], allergens: ['моллюски', 'яйцо'] },

  // Мясо
  { id: 'duck', cat: 'meat', name: 'Утиная грудка с инжиром', desc: 'Инжир с решётки, перловка, соус на портвейне', composition: 'утиная грудка, инжир, перловка, портвейн, тимьян', weight: '320 г', price: 1650, tags: ['fire'], allergens: ['алкоголь', 'глютен'], image: 'duck-plate', seasonal: true },
  { id: 'steak', cat: 'meat', name: 'Рибай с углей', desc: 'Сухое вызревание 21 день, соль из золы', composition: 'рибай, соль, чёрный перец, тимьян; соус на выбор', weight: '350 г', price: 2900, tags: ['fire'], allergens: [], image: 'steak-cut', featured: true },
  { id: 'steak-frites', cat: 'meat', name: 'Стейк из бавета и картофель', desc: 'Картофель фри на говяжьем жире, соус беарнез', composition: 'бавет, картофель, говяжий жир, беарнез', weight: '420 г', price: 1490, tags: ['fire'], allergens: ['яйцо', 'молоко'], image: 'steak-frites' },
  { id: 'ribs', cat: 'meat', name: 'Свиные рёбра в дыму', desc: 'Шесть часов над ольхой, глазурь из вишни', composition: 'свиные рёбра, вишнёвая глазурь, маринованные огурцы, картофель', weight: '550 г', price: 1390, tags: ['fire'], allergens: ['горчица'], image: 'ribs', featured: true },
  { id: 'duck', cat: 'meat', name: 'Утиная грудка', desc: 'Печёная слива, жжёный мёд', composition: 'утиная грудка, слива, мёд, тимьян', weight: '240 г', price: 1350, tags: ['fire'], allergens: [] },
  { id: 'lamb', cat: 'meat', name: 'Корейка ягнёнка', desc: 'Аджика с углей, лаваш, зелень', composition: 'корейка ягнёнка, аджика, лаваш, кинза, мята', weight: '300 г', price: 1890, tags: ['fire', 'spicy'], allergens: ['глютен'] },
  { id: 'chicken', cat: 'meat', name: 'Цыплёнок под кирпичом', desc: 'Чесночный соус, лимон с решётки', composition: 'цыплёнок, чеснок, лимон, сливочное масло, зелень', weight: '450 г', price: 1090, tags: ['fire'], allergens: ['молоко'] },

  // Хлеб и соусы
  { id: 'bread', cat: 'bread', name: 'Хлеб из печи', desc: 'Закваска, сливочное масло с золой', composition: 'пшеничная мука, закваска, масло с пеплом лука', weight: '200 г', price: 290, tags: ['veg', 'fire'], allergens: ['глютен', 'молоко'] },
  { id: 'flatbread', cat: 'bread', name: 'Лепёшка с углей', desc: 'Чеснок, розмарин, оливковое масло', composition: 'тесто, чеснок, розмарин, оливковое масло', weight: '180 г', price: 320, tags: ['veg', 'fire'], allergens: ['глютен'] },
  { id: 'chimichurri', cat: 'bread', name: 'Чимичурри', desc: 'К мясу и овощам', composition: 'петрушка, орегано, чеснок, винный уксус, чили', weight: '50 г', price: 150, tags: ['veg', 'spicy'], allergens: [] },
  { id: 'pepper-sauce', cat: 'bread', name: 'Перечный соус', desc: 'Сливки, коньяк, зелёный перец', composition: 'сливки, коньяк, зелёный перец, бульон', weight: '50 г', price: 180, tags: [], allergens: ['молоко', 'алкоголь'] },

  // Десерты
  { id: 'cheesecake', cat: 'desserts', name: 'Печёный чизкейк', desc: 'Карамелизованная корка, сливочная середина', composition: 'сливочный сыр, сливки, яйцо, сахар, ваниль', weight: '140 г', price: 490, tags: ['veg'], allergens: ['молоко', 'яйцо'], image: 'cheesecake', seasonal: true },
  { id: 'caramel', cat: 'desserts', name: 'Мороженое с копчёной карамелью', desc: 'Карамель поливаем у стола', composition: 'сливочное мороженое, карамель на дыму, шоколадный бисквит, вафля', weight: '160 г', price: 520, tags: ['veg'], allergens: ['молоко', 'яйцо', 'глютен'], image: 'dessert-pour', featured: true },
  { id: 'panna', cat: 'desserts', name: 'Панна-котта и клубника', desc: 'Клубника, обожжённая на решётке', composition: 'сливки, ваниль, клубника, мята', weight: '150 г', price: 480, tags: ['veg'], allergens: ['молоко'], image: 'panna-cotta' },
  { id: 'apple', cat: 'desserts', name: 'Яблоко из печи', desc: 'Овсяный крамбл, сметанное мороженое', composition: 'яблоко, овсяные хлопья, масло, сметанное мороженое', weight: '200 г', price: 460, tags: ['veg', 'fire'], allergens: ['молоко', 'глютен'] },

  // Напитки
  { id: 'smoked-old', cat: 'drinks', name: 'Олд фэшн на дыму', desc: 'Бурбон, вишнёвая щепа, апельсин', composition: 'бурбон, сахарный сироп, биттер, апельсиновая цедра, дым вишни', weight: '90 мл', price: 790, tags: [], allergens: ['алкоголь'], image: 'cocktail' },
  { id: 'wine-red', cat: 'drinks', name: 'Красное вино по бокалу', desc: 'Сомелье подберёт к мясу с огня', composition: 'бокал из меняющейся карты', weight: '150 мл', price: 650, tags: [], allergens: ['алкоголь', 'сульфиты'], image: 'wine' },
  { id: 'kvass', cat: 'drinks', name: 'Квас на ржаной корке', desc: 'Свой, из хлеба печи', composition: 'ржаной хлеб, солод, изюм, мята', weight: '330 мл', price: 290, tags: ['veg'], allergens: ['глютен'] },
  { id: 'tea', cat: 'drinks', name: 'Иван-чай с углей', desc: 'Чайник на двоих, мёд', composition: 'ферментированный иван-чай, чабрец, мёд', weight: '600 мл', price: 420, tags: ['veg'], allergens: [] },
];

export function dishesBy(cat: string) {
  return dishes.filter((d) => d.cat === cat);
}

/** Фильтрация меню так же, как на клиенте: метка + поиск по названию/описанию/составу (ё = е). */
export function filterDishes(list: Dish[], q: string, tag: TagKey | 'all' = 'all') {
  const norm = (s: string) => s.toLowerCase().replace(/ё/g, 'е').trim();
  const words = norm(q).split(/\s+/).filter(Boolean);
  return list.filter((d) => {
    if (tag !== 'all' && !d.tags.includes(tag)) return false;
    const hay = norm(`${d.name} ${d.desc} ${d.composition}`);
    return words.every((w) => hay.includes(w));
  });
}

/* ---------- Афиша: даты считаются от сегодняшнего дня, поэтому вечера всегда впереди ---------- */
export interface EventDef {
  id: string;
  title: string;
  lede: string;
  /** день недели: 0 — вс … 6 — сб */
  weekday: number;
  /** через сколько недель после ближайшего подходящего дня */
  weekOffset: number;
  time: string;
  price: number;
  seats: number;
}
export const eventDefs: EventDef[] = [
  { id: 'whole-fish', title: 'Рыба целиком', lede: 'Пять подач с решётки: от сырой форели до копчёной щуки. Шеф разделывает у стола.', weekday: 4, weekOffset: 0, time: '19:30', price: 5900, seats: 24 },
  { id: 'natural-wine', title: 'Огонь и натуральное вино', lede: 'Шесть бокалов и шесть небольших блюд. Ведёт сомелье ресторана.', weekday: 5, weekOffset: 1, time: '20:00', price: 6800, seats: 30 },
  { id: 'smoke-night', title: 'Ночь копчения', lede: 'Ольха, вишня, можжевельник: сравниваем дым на одном и том же мясе.', weekday: 6, weekOffset: 2, time: '19:00', price: 6200, seats: 24 },
  { id: 'autumn-oven', title: 'Овощи из золы', lede: 'Вегетарианский ужин из семи подач: всё, что можно испечь в углях.', weekday: 4, weekOffset: 3, time: '19:30', price: 4900, seats: 24 },
];

export function toIso(d: Date) {
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
}

/** Дата события: ближайший нужный день недели не раньше чем послезавтра + weekOffset недель. Не дальше 29 дней от сегодня. */
export function eventDate(today: Date, def: Pick<EventDef, 'weekday' | 'weekOffset'>): string {
  const d = new Date(today.getFullYear(), today.getMonth(), today.getDate());
  d.setDate(d.getDate() + 2);
  while (d.getDay() !== def.weekday) d.setDate(d.getDate() + 1);
  d.setDate(d.getDate() + def.weekOffset * 7);
  return toIso(d);
}
export function upcomingEvents(today: Date) {
  return eventDefs.map((e) => ({ ...e, date: eventDate(today, e) }));
}

/* ---------- Бронирование ---------- */
export const slots = {
  lunch: ['12:00', '12:30', '13:00', '13:30', '14:00', '14:30', '15:00', '15:30'],
  dinner: ['18:00', '18:30', '19:00', '19:30', '20:00', '20:30', '21:00', '21:30', '22:00'],
};
export const allSlots = [...slots.lunch, ...slots.dinner];
export const reservationDays = 30;
export const guestsRange = { min: 1, max: 12, banquetFrom: 9 };

export const seating = [
  { id: 'hall', label: 'Зал', note: 'Столы у окон и вдоль печи' },
  { id: 'bar', label: 'Бар у огня', note: 'Стойка напротив открытой кухни, до 4 гостей' },
  { id: 'terrace', label: 'Терраса', note: 'Пледы и жаровни; в холод может быть закрыта' },
];
export const occasions = ['Без повода', 'Свидание', 'День рождения', 'Деловой ужин', 'Встреча с друзьями', 'Гастрономический вечер'];

export function clampGuests(n: number) {
  return Math.min(guestsRange.max, Math.max(guestsRange.min, Math.round(Number.isFinite(n) ? n : 2)));
}
/** Подсказка по количеству гостей: бар — только до 4, от 9 — предложить банкет. */
export function guestAdvice(n: number, seat = 'hall'): 'banquet' | 'bar-limit' | null {
  const g = clampGuests(n);
  if (g >= guestsRange.banquetFrom) return 'banquet';
  if (seat === 'bar' && g > 4) return 'bar-limit';
  return null;
}

/* ---------- Банкеты ---------- */
export interface Hall { id: string; name: string; min: number; max: number; minSpend: number; note: string; image: string }
export const halls: Hall[] = [
  { id: 'fireplace', name: 'Каминный зал', min: 8, max: 24, minSpend: 120000, note: 'Отдельный зал с камином и длинным дубовым столом', image: 'banquet' },
  { id: 'terrace', name: 'Терраса', min: 12, max: 40, minSpend: 180000, note: 'С мая по сентябрь; жаровни и пледы в прохладные вечера', image: 'terrace' },
  { id: 'whole', name: 'Весь ресторан', min: 30, max: 90, minSpend: 450000, note: 'Зал, бар у огня и терраса; открытая кухня работает только на вас', image: 'hall' },
];
export interface Format { id: string; name: string; perGuest: number; note: string }
export const formats: Format[] = [
  { id: 'buffet', name: 'Фуршет', perGuest: 3900, note: 'Закуски с огня и станция с мясом на разделке' },
  { id: 'banquet', name: 'Банкет', perGuest: 5500, note: 'Подачи к столу: закуски, горячее, десерт' },
  { id: 'chef', name: 'Ужин шефа', perGuest: 7800, note: 'Семь подач, шеф готовит при гостях' },
];
export const banquetOptions = {
  pairing: { label: 'Винное сопровождение', perGuest: 2400 },
  welcome: { label: 'Приветственный коктейль', perGuest: 900 },
};

export interface BanquetInput { hall: string; format: string; guests: number; pairing?: boolean; welcome?: boolean }
export function calcBanquet(input: BanquetInput) {
  const hall = halls.find((h) => h.id === input.hall) ?? halls[0];
  const format = formats.find((f) => f.id === input.format) ?? formats[1];
  const guests = Math.min(hall.max, Math.max(hall.min, Math.round(input.guests)));
  const perGuest = format.perGuest
    + (input.pairing ? banquetOptions.pairing.perGuest : 0)
    + (input.welcome ? banquetOptions.welcome.perGuest : 0);
  const menu = perGuest * guests;
  const total = Math.max(menu, hall.minSpend);
  return {
    hall, format, guests, perGuest, menu, total,
    /** меню не добирает до минимального заказа зала */
    belowMin: menu < hall.minSpend,
    deposit: Math.round((total * 0.3) / 100) * 100,
  };
}
