/**
 * Охра — данные демо (вымышленный салон красоты). Чистый TS, используется и в тестах.
 * Цены и мастера — демонстрационные.
 */

export const salon = {
  name: 'Охра',
  phone: '+7 (900) 000-00-00',
  phoneHref: 'tel:+79000000000',
  address: 'Малая Садовая, 3, второй этаж',
  hint: 'Вход со двора, дверь с латунной табличкой',
  hours: 'Ежедневно 10:00–21:00',
  slots: ['10:00', '11:00', '12:00', '13:00', '14:00', '15:00', '16:00', '17:00', '18:00', '19:00'],
};

export type DirectionId = 'hair' | 'nails' | 'face' | 'brows' | 'makeup';

export interface Direction {
  id: DirectionId;
  numeral: string;
  title: string;
  lead: string;
  photo: string;
  photoAlt: string;
  detail: string;
  detailAlt: string;
}

export const directions: Direction[] = [
  {
    id: 'hair', numeral: 'I', title: 'Волосы',
    lead: 'Стрижки, окрашивание и уход. Цена на окрашивание и укладку зависит от длины — её можно указать при записи.',
    photo: 'hair-dry', photoAlt: 'Мастер укладывает клиентке волосы феном у окна',
    detail: 'tools', detailAlt: 'Фен, расчёски и щётка на белом столе',
  },
  {
    id: 'nails', numeral: 'II', title: 'Ногти',
    lead: 'Аппаратный маникюр и педикюр, покрытия без лишнего глянца. Инструменты стерилизуем при вас.',
    photo: 'nails-dark', photoAlt: 'Руки с тёмным маникюром на фоне серого свитера',
    detail: 'manicure', detailAlt: 'Мастер наносит лак на ногти клиентки',
  },
  {
    id: 'face', numeral: 'III', title: 'Лицо',
    lead: 'Чистки и уходовые программы по типу кожи. Без инъекций и аппаратной косметологии — только уход.',
    photo: 'facial', photoAlt: 'Косметолог наносит маску кистью на лицо клиентки',
    detail: 'serum', detailAlt: 'Капля масла из пипетки на ладони',
  },
  {
    id: 'brows', numeral: 'IV', title: 'Брови и ресницы',
    lead: 'Форма, цвет и ламинирование. Начинаем с разговора о том, какую форму вы носите каждый день.',
    photo: 'brushes', photoAlt: 'Кисти для бровей и макияжа в стакане на туалетном столике',
    detail: 'flatlay', detailAlt: 'Палетка теней, пудра и тушь на мраморе',
  },
  {
    id: 'makeup', numeral: 'V', title: 'Макияж',
    lead: 'Дневной, вечерний, свадебный — и уроки, после которых вы повторите макияж сами.',
    photo: 'cosmetics', photoAlt: 'Кисти, помада и пудра на песочном фоне',
    detail: 'makeup', detailAlt: 'Визажист подводит губы карандашом',
  },
];

export interface Service {
  id: string;
  dir: DirectionId;
  title: string;
  /** цена, ₽ (для услуг по длине — за короткие волосы) */
  price: number;
  /** длительность, мин */
  minutes: number;
  /** зависит от длины волос */
  byLength?: boolean;
  note?: string;
}

export const services: Service[] = [
  { id: 'cut-w', dir: 'hair', title: 'Женская стрижка', price: 3500, minutes: 60, byLength: true },
  { id: 'cut-m', dir: 'hair', title: 'Мужская стрижка', price: 2200, minutes: 45 },
  { id: 'color', dir: 'hair', title: 'Окрашивание в один тон', price: 6500, minutes: 120, byLength: true },
  { id: 'color-x', dir: 'hair', title: 'Сложное окрашивание', price: 12000, minutes: 240, byLength: true, note: 'балаяж, шатуш, airtouch' },
  { id: 'style', dir: 'hair', title: 'Укладка', price: 2500, minutes: 45, byLength: true },
  { id: 'care', dir: 'hair', title: 'Уход-восстановление', price: 3800, minutes: 60, byLength: true },

  { id: 'mani', dir: 'nails', title: 'Маникюр с покрытием', price: 2800, minutes: 90 },
  { id: 'mani-0', dir: 'nails', title: 'Маникюр без покрытия', price: 1600, minutes: 50 },
  { id: 'mani-m', dir: 'nails', title: 'Мужской маникюр', price: 1800, minutes: 50 },
  { id: 'pedi', dir: 'nails', title: 'Педикюр с покрытием', price: 3600, minutes: 100 },

  { id: 'clean', dir: 'face', title: 'Чистка лица', price: 4500, minutes: 75 },
  { id: 'facecare', dir: 'face', title: 'Уходовая программа', price: 5200, minutes: 70, note: 'подбирается по типу кожи' },
  { id: 'massage', dir: 'face', title: 'Массаж лица', price: 3200, minutes: 45 },

  { id: 'brow', dir: 'brows', title: 'Коррекция и окрашивание бровей', price: 1800, minutes: 45 },
  { id: 'brow-lam', dir: 'brows', title: 'Ламинирование бровей', price: 2600, minutes: 60 },
  { id: 'lash-lam', dir: 'brows', title: 'Ламинирование ресниц', price: 3200, minutes: 75 },
  { id: 'lash-tint', dir: 'brows', title: 'Окрашивание ресниц', price: 900, minutes: 20 },

  { id: 'mk-day', dir: 'makeup', title: 'Дневной макияж', price: 3500, minutes: 60 },
  { id: 'mk-eve', dir: 'makeup', title: 'Вечерний макияж', price: 4800, minutes: 75 },
  { id: 'mk-wed', dir: 'makeup', title: 'Свадебный макияж с пробой', price: 9000, minutes: 150 },
  { id: 'mk-lesson', dir: 'makeup', title: 'Урок макияжа для себя', price: 6000, minutes: 120 },
];

export const hairLengths = [
  { id: 'short', label: 'Короткие', hint: 'до подбородка', k: 1, extra: 0 },
  { id: 'medium', label: 'Средние', hint: 'до лопаток', k: 1.25, extra: 0.2 },
  { id: 'long', label: 'Длинные', hint: 'ниже лопаток', k: 1.5, extra: 0.4 },
] as const;
export type HairLength = (typeof hairLengths)[number]['id'];

export interface Master {
  id: string;
  name: string;
  initials: string;
  role: string;
  dirs: DirectionId[];
  /** услуги, которые мастер не делает, хотя они в его направлениях */
  skip?: string[];
  about: string;
  tone: 'oxblood' | 'ochre' | 'sand' | 'ink';
}

export const masters: Master[] = [
  { id: 'vera', name: 'Вера Лаптева', initials: 'ВЛ', role: 'колорист', dirs: ['hair'], skip: ['cut-m'], about: 'Сложное окрашивание и тонирование. Любит натуральные оттенки.', tone: 'oxblood' },
  { id: 'timur', name: 'Тимур Сафин', initials: 'ТС', role: 'парикмахер-стилист', dirs: ['hair'], skip: ['color-x'], about: 'Мужские и короткие женские стрижки, укладки.', tone: 'ink' },
  { id: 'alina', name: 'Алина Мороз', initials: 'АМ', role: 'мастер маникюра', dirs: ['nails'], about: 'Аппаратный маникюр, спокойные покрытия, педикюр.', tone: 'sand' },
  { id: 'daria', name: 'Дарья Ким', initials: 'ДК', role: 'косметик-эстетист', dirs: ['face', 'brows'], skip: ['brow'], about: 'Уход за лицом по типу кожи и ламинирование.', tone: 'ochre' },
  { id: 'polina', name: 'Полина Орлова', initials: 'ПО', role: 'бровист, визажист', dirs: ['brows', 'makeup'], about: 'Брови, дневной и свадебный макияж.', tone: 'oxblood' },
  { id: 'nika', name: 'Ника Белова', initials: 'НБ', role: 'визажист, маникюр', dirs: ['makeup', 'nails'], skip: ['pedi', 'mk-wed'], about: 'Вечерний макияж и уроки, маникюр.', tone: 'sand' },
];

export const dirLabel: Record<DirectionId, string> = Object.fromEntries(directions.map((d) => [d.id, d.title])) as Record<DirectionId, string>;

export function doesService(m: Master, serviceId: string): boolean {
  const s = services.find((x) => x.id === serviceId);
  return !!s && m.dirs.includes(s.dir) && !(m.skip || []).includes(serviceId);
}

export function mastersFor(serviceId: string): Master[] {
  return masters.filter((m) => doesService(m, serviceId));
}

export function servicesOf(masterId: string): Service[] {
  const m = masters.find((x) => x.id === masterId);
  return m ? services.filter((s) => doesService(m, s.id)) : [];
}

/** Стоимость и длительность визита. Цена округляется до 100 ₽, время — до 15 минут. */
export function calcVisit(serviceId: string, length: HairLength = 'short'): { price: number; minutes: number } {
  const s = services.find((x) => x.id === serviceId);
  if (!s) return { price: 0, minutes: 0 };
  if (!s.byLength) return { price: s.price, minutes: s.minutes };
  const l = hairLengths.find((h) => h.id === length) ?? hairLengths[0];
  return {
    price: Math.round((s.price * l.k) / 100) * 100,
    minutes: Math.round((s.minutes * (1 + l.extra)) / 15) * 15,
  };
}

export function formatMinutes(min: number): string {
  const h = Math.floor(min / 60);
  const m = min % 60;
  if (!h) return `${m} мин`;
  return m ? `${h} ч ${m} мин` : `${h} ч`;
}

export const gallery = [
  { photo: 'hair-wash', alt: 'Мастер моет клиентке волосы у раковины', cap: 'Уход после окрашивания', shape: 'tall' },
  { photo: 'salon-dark', alt: 'Зал салона с круглыми зеркалами и чёрной стеной', cap: 'Зал, иллюстрация', shape: 'wide' },
  { photo: 'nails-dark', alt: 'Тёмное покрытие на коротких ногтях', cap: 'Тёмное покрытие', shape: 'sq' },
  { photo: 'manicure', alt: 'Мастер покрывает ногти тёмным лаком', cap: 'Покрытие в работе', shape: 'sq' },
  { photo: 'salon-bw', alt: 'Чёрно-белый снимок зала с креслами у окон', cap: 'Зал у окон, иллюстрация', shape: 'wide' },
  { photo: 'serum', alt: 'Масло для лица в пипетке', cap: 'Уходовая программа', shape: 'tall' },
] as const;

export const faq = [
  { q: 'Как перенести или отменить запись?', a: 'Позвоните или напишите не позже чем за 6 часов. Перенос бесплатный, без предоплаты.' },
  { q: 'Если я не знаю, какая услуга нужна?', a: 'Выберите «Консультацию» в комментарии к записи или любую близкую услугу — мастер уточнит на месте, а цена пересчитается по факту.' },
  { q: 'Как считается цена окрашивания?', a: 'По длине волос: короткие — до подбородка, средние — до лопаток, длинные — ниже. Расход материала мастер назовёт до начала работы.' },
  { q: 'Чем вы работаете?', a: 'Профессиональными линиями, которые мастер покажет и назовёт перед процедурой. Если есть аллергия — скажите при записи.' },
  { q: 'Что если я опаздываю?', a: 'Предупредите — постараемся сохранить время. При опоздании больше 15 минут услугу могут сократить или перенести.' },
];
