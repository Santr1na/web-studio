/**
 * Единый конфиг студии: название, автор, контакты.
 * Все страницы, шапка, подвал и панель демо-сайтов берут контакты только отсюда.
 * Пустое значение — канал не выводится нигде.
 */
export interface Contacts {
  /** Имя пользователя Telegram без @ */
  telegram: string;
  /** Ссылка на страницу ВКонтакте */
  vk: string;
  email: string;
  github: string;
}

export const studio = {
  name: 'Santrina Studio',
  shortName: 'Santrina',
  /** Короткое описание для SEO и превью в соцсетях */
  description:
    'Сайты для малого бизнеса: онлайн-запись, калькуляторы стоимости, каталоги и Telegram-боты. Восемь рабочих демо-сайтов и цены от 15 000 ₽. Santrina Studio — независимая веб-разработка.',
  author: 'Santrina',
  locale: 'ru_RU',
  contacts: {
    telegram: 'Santr1na',
    vk: 'https://vk.ru/pwjchc',
    email: 'f.klokov00@gmail.com',
    github: 'https://github.com/Santr1na',
  } satisfies Contacts as Contacts,
};

export type Channel = 'telegram' | 'vk' | 'email';

export interface ContactLink {
  channel: Channel;
  /** «Telegram» */
  name: string;
  /** Действие для кнопки: «Написать в Telegram» */
  action: string;
  /** Что видит человек: @Santr1na, адрес почты */
  value: string;
  href: string;
}

/**
 * Ссылки для связи. Если передан текст сообщения:
 * — в почте он подставляется в тему и письмо (mailto);
 * — в Telegram добавляется параметр ?text= (поддерживают не все клиенты, поэтому рядом всегда есть «Скопировать текст»);
 * — ВКонтакте не умеет подставлять текст по ссылке — открывается профиль.
 * Ничего не отправляется автоматически.
 */
export function contactLinks(message?: { subject: string; body: string }): ContactLink[] {
  const c = studio.contacts;
  const out: ContactLink[] = [];
  if (c.telegram) {
    out.push({
      channel: 'telegram', name: 'Telegram', action: 'Написать в Telegram', value: `@${c.telegram}`,
      href: `https://t.me/${c.telegram}${message ? `?text=${encodeURIComponent(message.body)}` : ''}`,
    });
  }
  if (c.vk) {
    out.push({ channel: 'vk', name: 'ВКонтакте', action: 'Написать ВКонтакте', value: c.vk.replace(/^https?:\/\//, ''), href: c.vk });
  }
  if (c.email) {
    const q = message ? `?subject=${encodeURIComponent(message.subject)}&body=${encodeURIComponent(message.body)}` : '';
    out.push({ channel: 'email', name: 'Почта', action: 'Написать на почту', value: c.email, href: `mailto:${c.email}${q}` });
  }
  return out;
}

/** Текст сообщения о похожем сайте для конкретного демо */
export function projectMessage(p: { name: string; of: string }) {
  return {
    subject: `Похожий сайт — как ${p.name}`,
    body: `Здравствуйте! Мне понравился ваш демонстрационный сайт ${p.of}. Хочу обсудить разработку похожего сайта для своего бизнеса.`,
  };
}

export const generalMessage = {
  subject: 'Разработка сайта',
  body: 'Здравствуйте! Мне понравилось ваше портфолио. Хочу обсудить разработку сайта для своего бизнеса.',
};

export const studioMessage = {
  subject: 'Сотрудничество с веб-студией',
  body: 'Здравствуйте! Мы веб-студия. Хотим обсудить работу на субподряде: задача — …, сроки — …',
};
