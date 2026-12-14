import type { AdminNewsItem } from '../utils/adminCmsStorage';

// Новости и баннеры. dateEnd — ISO-дата окончания баннера для таймера.
export interface NewsItem {
  id: string;
  type: 'banner' | 'patch';
  title: string;
  subtitle?: string;   // необязательно: у патчей подписи может не быть
  dateEnd?: string;    // для баннеров (обратный отсчёт)
  current?: boolean;   // текущая версия базы сайта
  highlights: string[];
  characters?: string[];
}

export const BUILTIN_POSTS: AdminNewsItem[] = [
  {
    id: 'post-tacet-x2',
    title: 'x2 награды в Такетных полях и события финальной недели 3.8',
    category: 'Ивент',
    date: '14.12.2026',
    summary:
      'С 14 по 21 декабря запущено событие удвоенных наград за Такетные поля. Продолжаются боевое испытание Dreamfield Odyssey, ежедневные входы In the Wake of the Wind (до 21 декабря) и поручения Lollo Campaign: Preliminary Work (до 17 декабря).',
  },
  {
    id: 'post-4-0-stream',
    title: 'Итоги спецтрансляции патча 4.0 «Embers of the Everbright»',
    category: 'Обновление',
    date: '11.12.2026',
    summary:
      'Глобальный запуск версии 4.0 состоится 22 декабря 2026 года. Игроков ждёт новый регион New Federation (старт в Sierra Buffalo), годовой сюжетный формат Chapter of the Year с фокусом на Calcharo и бесплатным мех-костюмом Strider Mechsuit, баннер Anna (5★ Фьюжн · выпрямитель, Фаза I) и Lucielle (Фаза II), а также анонс 7 резонаторов линейки 4.x. Промокоды со стрима: NEWFEDERATION, CHAPTEROFTHEYEAR, MECHREADY.',
  },
  {
    id: 'post-3-8-p2',
    title: 'Стартовала Фаза II версии 3.8 «Lilies in a Dying Dream»',
    category: 'Баннер',
    date: '03.12.2026',
    summary:
      'До 21 декабря открыты ивентовые рераны Yangyang: Xuanling, Suisui и Hiyuki вместе с их сигнатурным оружием Azure Oath, Firstlight’s Herald и Frostburn. Повышенный шанс 4★: Danjin, Baizhi и Yuanwu.',
  },
];

export const NEWS: NewsItem[] = [
  {
    id: 'banner-3-8-p2-yangyang-xuanling',
    type: 'banner',
    title: 'Баннер: Yangyang Xuanling',
    subtitle: 'Голоса на лазурных перьях — реран 5★',
    dateEnd: '2026-12-21T10:00:00',
    highlights: [
      'Повышенный шанс 5★ Хаос · Меч',
      'Сигнатурное оружие: Azure Oath',
      '4★ в ротации: Danjin, Baizhi, Yuanwu',
    ],
    characters: ['yangyang-xuanling'],
  },
  {
    id: 'banner-3-8-p2-suisui',
    type: 'banner',
    title: 'Баннер: Suisui',
    subtitle: 'Благословения росных ветров — реран 5★',
    dateEnd: '2026-12-21T10:00:00',
    highlights: [
      'Повышенный шанс 5★ Глацио · Поддержка',
      'Сигнатурное оружие: Firstlight’s Herald',
      '4★ в ротации: Danjin, Baizhi, Yuanwu',
    ],
    characters: ['suisui'],
  },
  {
    id: 'banner-3-8-p2-hiyuki',
    type: 'banner',
    title: 'Баннер: Hiyuki',
    subtitle: 'Тысяча судеб в зеркале снега — реран 5★',
    dateEnd: '2026-12-21T10:00:00',
    highlights: [
      'Повышенный шанс 5★ Глацио · Меч',
      'Сигнатурное оружие: Frostburn',
      '4★ в ротации: Danjin, Baizhi, Yuanwu',
    ],
    characters: ['hiyuki'],
  },
  {
    id: 'banner-3-8-p1-lily',
    type: 'banner',
    title: 'Баннер: Lily',
    subtitle: 'Дебют 5★ Спектро резонатора · Патч 3.8 Фаза I',
    dateEnd: '2026-12-03T10:00:00',
    highlights: [
      'Новый 5★ Спектро · Пистолеты',
      'Сигнатурное оружие Фазы I 3.8',
      '4★: Youhu, Aalto, Yangyang',
    ],
    characters: ['lily'],
  },
  {
    id: 'banner-3-8-p1-sigrika-qiuyuan',
    type: 'banner',
    title: 'Рераны: Sigrika и Qiuyuan',
    subtitle: 'Фаза I патча 3.8 (12 ноя — 3 дек 2026)',
    dateEnd: '2026-12-03T10:00:00',
    highlights: [
      'Реран 5★ Aero · Перчатки (Sigrika)',
      'Реран 5★ Aero · Меч (Qiuyuan)',
      'Завершён перед стартом Фазы II',
    ],
    characters: ['sigrika', 'qiuyuan'],
  },
  {
    id: 'n1',
    type: 'banner',
    title: 'Баннер: Camellya',
    subtitle: 'Цветок среди клинков — повышенный шанс 5★',
    dateEnd: '2026-10-20T10:00:00',
    highlights: ['Повышенный шанс 5★ Хаос', 'Сигнатурное оружие в оружейном баннере'],
    characters: ['camellya'],
  },
  {
    id: 'n2',
    type: 'banner',
    title: 'Баннер: Jinhsi',
    subtitle: 'Судья времён возвращается',
    dateEnd: '2026-10-20T10:00:00',
    highlights: ['Повышенный шанс 5★ Спектро', 'Возвращение фирменного длинного клинка'],
    characters: ['jinhsi'],
  },
  {
    id: 'patch-3-8',
    type: 'patch',
    title: 'Патч 3.8 «Lilies in a Dying Dream»',
    current: true,
    highlights: [
      'Новый 5★ резонатор Lily (Фаза I) и рераны Фазы II',
      'Боевой ивент Dreamfield Odyssey и Lollo Campaign',
      'Подготовка и спецтрансляция версии 4.0',
    ],
  },
  {
    id: 'patch-3-7',
    type: 'patch',
    title: 'Патч 3.7',
    highlights: ['Тиры Башни и Пустошей', 'Составы команд и механики', 'Материалы в Бестиарии'],
  },
  {
    id: 'n3',
    type: 'patch',
    title: 'Патч 3.5 «Мэнчжоу»',
    highlights: ['Новый регион: Мэнчжоу', 'Мировой босс: Hecate', 'Ивент: «Тени за занавесом» с наградами'],
  },
  {
    id: 'n4',
    type: 'patch',
    title: 'Патч 3.4',
    highlights: ['Босс: Lament', 'Костюм для Verina', 'Оптимизация карты Хуанлуна'],
  },
];