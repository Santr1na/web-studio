/**
 * «Темп» — фитнес-клуб (демо). Все тренеры, цены и расписание вымышленные.
 * Чистый TS без импортов Astro и изображений — используется в тестах.
 */

export const club = {
  name: 'Темп',
  phone: '+7 (900) 000-00-00',
  phoneHref: 'tel:+79000000000',
  address: 'Проспект Строителей, 41, 2 этаж',
  hours: 'Ежедневно 07:00–23:00',
};

export type GroupId = 'cardio' | 'strength' | 'mind';
export const groups: { id: GroupId; label: string }[] = [
  { id: 'cardio', label: 'Кардио' },
  { id: 'strength', label: 'Сила' },
  { id: 'mind', label: 'Гибкость' },
];

export type Level = 'low' | 'mid' | 'high';
export const levels: { id: Level; label: string }[] = [
  { id: 'low', label: 'Лёгкая' },
  { id: 'mid', label: 'Средняя' },
  { id: 'high', label: 'Высокая' },
];
export const levelOf = (intensity: number): Level => (intensity <= 2 ? 'low' : intensity === 3 ? 'mid' : 'high');

export type WorkoutId = 'func' | 'cycle' | 'box' | 'yoga' | 'pilates' | 'strength' | 'hiit' | 'stretch';
export interface Workout {
  id: WorkoutId;
  name: string;
  group: GroupId;
  /** 1–5 */
  intensity: number;
  /** темп плейлиста, ударов в минуту */
  bpm: number;
  duration: number;
  desc: string;
  photo: string;
  studio: string;
  capacity: number;
}

export const workouts: Workout[] = [
  { id: 'func', name: 'Функциональный', group: 'strength', intensity: 3, bpm: 128, duration: 55, desc: 'Круговая работа с собственным весом, гирями и петлями. Движения, которые пригодятся в жизни.', photo: 'ropes', studio: 'Студия 1', capacity: 18 },
  { id: 'cycle', name: 'Сайкл', group: 'cardio', intensity: 4, bpm: 150, duration: 45, desc: 'Велотренажёры, свет и музыка. Интервалы по темпу трека, сопротивление выставляете сами.', photo: 'cardio-zone', studio: 'Сайкл', capacity: 20 },
  { id: 'box', name: 'Бокс', group: 'cardio', intensity: 4, bpm: 140, duration: 60, desc: 'Стойка, удары, работа на мешках и в парах. Без спаррингов, перчатки выдаём.', photo: 'grip', studio: 'Ринг', capacity: 14 },
  { id: 'yoga', name: 'Йога', group: 'mind', intensity: 1, bpm: 60, duration: 60, desc: 'Хатха-практика в спокойном темпе: дыхание, баланс, мягкая сила.', photo: 'yoga', studio: 'Студия 2', capacity: 16 },
  { id: 'pilates', name: 'Пилатес', group: 'mind', intensity: 2, bpm: 80, duration: 55, desc: 'Мышцы кора и осанка. Медленно, точно, на коврике.', photo: 'abs', studio: 'Студия 2', capacity: 16 },
  { id: 'strength', name: 'Силовой', group: 'strength', intensity: 3, bpm: 110, duration: 60, desc: 'Штанга и гантели в группе до 18 человек. Тренер ставит технику базовых упражнений.', photo: 'squat-rack', studio: 'Студия 1', capacity: 18 },
  { id: 'hiit', name: 'HIIT', group: 'cardio', intensity: 5, bpm: 165, duration: 40, desc: 'Высокоинтенсивные интервалы: 40 секунд работы, 20 отдыха. Коротко и до конца.', photo: 'barbell-floor', studio: 'Студия 1', capacity: 18 },
  { id: 'stretch', name: 'Растяжка', group: 'mind', intensity: 1, bpm: 70, duration: 50, desc: 'Подвижность суставов и мягкая растяжка. Хорошо после силовой недели.', photo: 'group-class', studio: 'Студия 2', capacity: 16 },
];

export type TrainerId = 'ak' | 'md' | 'es' | 'tr' | 'nv';
export interface Trainer { id: TrainerId; initials: string; name: string; focus: WorkoutId[]; note: string }
export const trainers: Trainer[] = [
  { id: 'ak', initials: 'АК', name: 'Алина Корнеева', focus: ['func', 'hiit'], note: 'Функциональный тренинг и интервалы. Следит за техникой прыжков.' },
  { id: 'md', initials: 'МД', name: 'Максим Дронов', focus: ['box', 'strength'], note: 'Бокс и силовые. Начинает каждую группу с разбора стойки.' },
  { id: 'es', initials: 'ЕС', name: 'Ева Соколова', focus: ['yoga', 'stretch'], note: 'Йога и растяжка. Даёт варианты асан для любого уровня.' },
  { id: 'tr', initials: 'ТР', name: 'Тимур Рахимов', focus: ['cycle', 'hiit'], note: 'Сайкл и HIIT. Собирает плейлисты под темп каждого интервала.' },
  { id: 'nv', initials: 'НВ', name: 'Наталья Вершинина', focus: ['pilates', 'stretch'], note: 'Пилатес и мобильность. Работает с осанкой и спиной.' },
];

export const days = ['Пн', 'Вт', 'Ср', 'Чт', 'Пт', 'Сб', 'Вс'];
export const daysLong = ['Понедельник', 'Вторник', 'Среда', 'Четверг', 'Пятница', 'Суббота', 'Воскресенье'];

export type Tod = 'morning' | 'day' | 'evening';
export const tods: { id: Tod; label: string; range: string }[] = [
  { id: 'morning', label: 'Утро', range: 'до 12:00' },
  { id: 'day', label: 'День', range: '12:00–17:00' },
  { id: 'evening', label: 'Вечер', range: 'после 17:00' },
];
export function todOf(time: string): Tod {
  const h = Number(time.split(':')[0]);
  return h < 12 ? 'morning' : h < 17 ? 'day' : 'evening';
}

export interface ClassEntry { id: string; day: number; time: string; workout: WorkoutId; trainer: TrainerId; booked: number }

// [день 0=Пн, время, направление, тренер, занято мест]
const raw: [number, string, WorkoutId, TrainerId, number][] = [
  [0, '07:30', 'cycle', 'tr', 12], [0, '09:00', 'pilates', 'nv', 9], [0, '12:30', 'func', 'ak', 6], [0, '18:30', 'box', 'md', 13], [0, '19:00', 'hiit', 'ak', 18], [0, '20:30', 'yoga', 'es', 11],
  [1, '07:30', 'hiit', 'tr', 10], [1, '10:00', 'stretch', 'nv', 5], [1, '13:00', 'strength', 'md', 8], [1, '18:00', 'func', 'ak', 15], [1, '19:30', 'cycle', 'tr', 19], [1, '20:30', 'stretch', 'es', 9],
  [2, '07:30', 'func', 'ak', 7], [2, '09:00', 'yoga', 'es', 10], [2, '12:30', 'cycle', 'tr', 8], [2, '18:30', 'strength', 'md', 16], [2, '19:00', 'pilates', 'nv', 14], [2, '20:00', 'box', 'md', 11],
  [3, '07:30', 'cycle', 'tr', 14], [3, '10:00', 'pilates', 'nv', 7], [3, '13:00', 'hiit', 'ak', 9], [3, '18:00', 'box', 'md', 14], [3, '19:30', 'yoga', 'es', 12], [3, '20:30', 'hiit', 'tr', 15],
  [4, '07:30', 'hiit', 'ak', 8], [4, '09:00', 'stretch', 'es', 6], [4, '12:30', 'strength', 'md', 5], [4, '18:30', 'cycle', 'tr', 17], [4, '19:30', 'func', 'ak', 12],
  [5, '10:00', 'yoga', 'es', 13], [5, '11:00', 'func', 'ak', 16], [5, '12:00', 'box', 'md', 10], [5, '13:00', 'pilates', 'nv', 8],
  [6, '10:00', 'stretch', 'nv', 9], [6, '11:30', 'cycle', 'tr', 15], [6, '12:00', 'yoga', 'es', 14],
];
export const schedule: ClassEntry[] = raw.map(([day, time, workout, trainer, booked]) => ({
  id: `c${day}-${time.replace(':', '')}`,
  day, time, workout, trainer, booked,
}));

export const workoutById = (id: string) => workouts.find((w) => w.id === id)!;
export const trainerById = (id: string) => trainers.find((t) => t.id === id)!;
export function spotsLeft(e: ClassEntry, extraBooked = 0): number {
  return Math.max(0, workoutById(e.workout).capacity - e.booked - extraBooked);
}

/* ---------- абонементы ---------- */
export type Period = 'month' | 'year';
export type PlanId = 'day' | 'full' | 'plus';
export interface Plan { id: PlanId; name: string; monthly: number; tagline: string }
export const plans: Plan[] = [
  { id: 'day', name: 'Дневной', monthly: 3900, tagline: 'Зал и группы до 17:00. Для свободного графика.' },
  { id: 'full', name: 'Полный', monthly: 5900, tagline: 'Любое время, все групповые направления.' },
  { id: 'plus', name: 'Темп+', monthly: 8900, tagline: 'Всё из «Полного» и персональные тренировки.' },
];
/** Годовой абонемент = 10 месяцев (два месяца в подарок) */
export const YEAR_MONTHS_PAID = 10;
export function planPrice(id: PlanId | string, period: Period): { total: number; perMonth: number } {
  const p = plans.find((x) => x.id === id);
  if (!p) throw new Error(`Нет тарифа ${id}`);
  if (period === 'month') return { total: p.monthly, perMonth: p.monthly };
  const total = p.monthly * YEAR_MONTHS_PAID;
  return { total, perMonth: Math.round(total / 12) };
}
export const compare: { label: string; values: Record<PlanId, string | boolean> }[] = [
  { label: 'Тренажёрный зал', values: { day: 'до 17:00', full: '07:00–23:00', plus: '07:00–23:00' } },
  { label: 'Групповые: йога, пилатес, функциональный, силовой', values: { day: 'до 17:00', full: true, plus: true } },
  { label: 'Сайкл, бокс, HIIT', values: { day: false, full: true, plus: true } },
  { label: 'Персональные тренировки', values: { day: false, full: false, plus: '4 в месяц' } },
  { label: 'Заморозка', values: { day: '7 дней', full: '14 дней', plus: '30 дней' } },
  { label: 'Гостевые визиты', values: { day: false, full: '1 в месяц', plus: '4 в месяц' } },
  { label: 'Полотенце и шкафчик', values: { day: true, full: true, plus: true } },
];

/* ---------- подбор программы ---------- */
export type Goal = 'fat' | 'strength' | 'flex' | 'energy';
export type Exp = 'new' | 'mid' | 'pro';
export const goals: { id: Goal; label: string }[] = [
  { id: 'fat', label: 'Сбросить вес' },
  { id: 'strength', label: 'Стать сильнее' },
  { id: 'flex', label: 'Гибкость и спина' },
  { id: 'energy', label: 'Выносливость' },
];
export const exps: { id: Exp; label: string; hint: string }[] = [
  { id: 'new', label: 'Новичок', hint: 'не тренируюсь или перерыв больше года' },
  { id: 'mid', label: 'Иногда', hint: 'тренируюсь, но нерегулярно' },
  { id: 'pro', label: 'Регулярно', hint: '3 и больше тренировок в неделю' },
];
export const freqs = [2, 3, 4];

const goalWorkouts: Record<Goal, WorkoutId[]> = {
  fat: ['hiit', 'cycle', 'func'],
  strength: ['strength', 'func', 'box'],
  flex: ['yoga', 'pilates', 'stretch'],
  energy: ['cycle', 'box', 'func'],
};
const goalNames: Record<Goal, string> = {
  fat: 'Интервальный ритм',
  strength: 'Сила с нуля',
  flex: 'Ровная спина',
  energy: 'Длинное дыхание',
};
const maxIntensity: Record<Exp, number> = { new: 3, mid: 4, pro: 5 };

export interface Program { name: string; workouts: WorkoutId[]; perWeek: number; plan: PlanId; maxIntensity: number }
export function recommend(goal: Goal, exp: Exp, freq: number): Program {
  const cap = maxIntensity[exp];
  const list = goalWorkouts[goal].filter((w) => workoutById(w).intensity <= cap);
  if (list.length < 2) list.push('stretch');
  const name = exp === 'new' ? `${goalNames[goal]}: старт` : goalNames[goal];
  return { name, workouts: list, perWeek: freq, plan: freq >= 4 ? 'plus' : 'full', maxIntensity: cap };
}
/** Занятия из расписания, подходящие программе, по порядку недели */
export function matchClasses(p: Program): ClassEntry[] {
  return schedule
    .filter((e) => p.workouts.includes(e.workout))
    .sort((a, b) => a.day - b.day || a.time.localeCompare(b.time));
}

export const faq = [
  { q: 'Я никогда не занимался. С чего начать?', a: 'С пробного занятия и подбора программы на этой странице. Для новичков подходят направления с лёгкой и средней интенсивностью: йога, пилатес, растяжка, функциональный и силовой. На первом занятии тренер покажет технику.' },
  { q: 'Что взять с собой?', a: 'Удобную одежду, сменную обувь и воду. Полотенце и шкафчик входят в любой абонемент, коврики и перчатки для бокса выдаём.' },
  { q: 'Как отменить запись на занятие?', a: 'В рабочей версии — в личном кабинете или по телефону не позднее чем за 2 часа. В этом демо запись хранится только на странице и сбрасывается при перезагрузке.' },
  { q: 'Можно ли заморозить абонемент?', a: 'Да: на 7, 14 или 30 дней в зависимости от тарифа. Это видно в таблице сравнения.' },
  { q: 'Это настоящий клуб?', a: 'Нет. «Темп» — демонстрационный сайт: клуб, тренеры, цены и расписание вымышлены, данные форм никуда не отправляются.' },
];
