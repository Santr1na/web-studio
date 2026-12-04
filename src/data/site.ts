/**
 * Единый конфиг студии. Название, автор и контакты меняются только здесь.
 * Пустые контакты не выводятся на сайте — не публикуйте непроверенные данные.
 */
export interface Contacts {
  email: string;
  telegram: string;
  github: string;
  phone: string;
}

export const studio: {
  name: string;
  shortName: string;
  description: string;
  author: string;
  locale: string;
  contacts: Contacts;
  location: string;
} = {
  name: 'Santrina Studio',
  shortName: 'Santrina',
  /** Короткое описание для SEO и превью в соцсетях */
  description:
    'Santrina Studio — независимая веб-разработка для малого и среднего бизнеса: сайты услуг, онлайн-запись, калькуляторы, каталоги. Коллекция живых демонстрационных сайтов.',
  author: 'Santrina',
  locale: 'ru_RU',
  /** Публичные контакты. Заполните только подтверждённые значения. */
  contacts: {
    email: '', // например: 'hello@example.com'
    telegram: '', // имя пользователя без @, например: 'santrina_dev'
    github: 'https://github.com/Santr1na',
    phone: '',
  },
  /** Город/часовой пояс — оставьте пустым, если не хотите указывать */
  location: '',
};

export function hasDirectContact() {
  const c = studio.contacts;
  return Boolean(c.email || c.telegram || c.phone);
}
