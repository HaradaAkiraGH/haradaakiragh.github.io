/* ==================== КАТАЛОГ КАСТОМНЫХ SVG-РАМОК АВАТАРКИ ==================== */
export interface AvatarFrameDef {
  id: string;
  name: string;
  rarity: 'Обычный' | 'Редкий' | 'Эпический' | 'Легендарный';
  previewBg: string;
  ringClass: string;
  glowStyle: string;
}

export const AVATAR_FRAMES: AvatarFrameDef[] = [
  {
    id: 'solaris-astrolabe',
    name: 'Астролябия Соларис',
    rarity: 'Легендарный',
    previewBg: 'from-[#2b2114] via-[#14110d] to-[#0a0b10]',
    ringClass: 'border-2 border-[#f7ece6]/80 shadow-[0_0_28px_rgba(230,201,168,0.65)]',
    glowStyle: 'radial-gradient(circle, rgba(230,201,168,0.45) 0%, transparent 70%)',
  },
  {
    id: 'camellya-bloom',
    name: 'Алый Расцвет Камеллии',
    rarity: 'Легендарный',
    previewBg: 'from-rose-950/80 via-[#1a0b12] to-[#0a0b10]',
    ringClass: 'border-2 border-rose-400 shadow-[0_0_30px_rgba(244,63,94,0.8)]',
    glowStyle: 'radial-gradient(circle, rgba(244,63,94,0.5) 0%, transparent 70%)',
  },
  {
    id: 'shorekeeper-butterfly',
    name: 'Хранительница Берега',
    rarity: 'Легендарный',
    previewBg: 'from-cyan-950/80 via-[#0b1528] to-[#0a0b10]',
    ringClass: 'border-2 border-cyan-300 shadow-[0_0_30px_rgba(56,189,248,0.8)]',
    glowStyle: 'radial-gradient(circle, rgba(56,189,248,0.5) 0%, transparent 70%)',
  },
  {
    id: 'jinhsi-dragon',
    name: 'Магистрат Цзиньчжоу',
    rarity: 'Легендарный',
    previewBg: 'from-amber-900/60 via-teal-950/50 to-[#0a0b10]',
    ringClass: 'border-2 border-amber-200 shadow-[0_0_28px_rgba(253,230,138,0.75)]',
    glowStyle: 'radial-gradient(circle, rgba(251,191,36,0.45) 0%, transparent 70%)',
  },
  {
    id: 'changli-phoenix',
    name: 'Перо Вечного Феникса',
    rarity: 'Эпический',
    previewBg: 'from-orange-950/80 via-red-950/40 to-[#0a0b10]',
    ringClass: 'border-2 border-orange-400 shadow-[0_0_26px_rgba(249,115,22,0.75)]',
    glowStyle: 'radial-gradient(circle, rgba(249,115,22,0.45) 0%, transparent 70%)',
  },
  {
    id: 'havoc-abyss',
    name: 'Сингулярность Хаоса',
    rarity: 'Эпический',
    previewBg: 'from-purple-950/80 via-fuchsia-950/40 to-[#0a0b10]',
    ringClass: 'border-2 border-fuchsia-400 shadow-[0_0_28px_rgba(192,132,252,0.8)]',
    glowStyle: 'radial-gradient(circle, rgba(168,85,247,0.5) 0%, transparent 70%)',
  },
  {
    id: 'glacio-frost',
    name: 'Хрустальный Иней',
    rarity: 'Эпический',
    previewBg: 'from-sky-950/80 via-indigo-950/40 to-[#0a0b10]',
    ringClass: 'border-2 border-sky-200 shadow-[0_0_25px_rgba(125,211,252,0.75)]',
    glowStyle: 'radial-gradient(circle, rgba(125,211,252,0.45) 0%, transparent 70%)',
  },
  {
    id: 'aero-tempest',
    name: 'Ветра Хуанлуна',
    rarity: 'Редкий',
    previewBg: 'from-emerald-950/80 via-teal-950/40 to-[#0a0b10]',
    ringClass: 'border-2 border-emerald-400 shadow-[0_0_24px_rgba(52,211,153,0.7)]',
    glowStyle: 'radial-gradient(circle, rgba(52,211,153,0.4) 0%, transparent 70%)',
  },
  {
    id: 'royal-gold',
    name: 'Золото Архонта',
    rarity: 'Редкий',
    previewBg: 'from-yellow-950/60 to-[#0a0b10]',
    ringClass: 'border-2 border-[#e6c9a8] shadow-[0_0_20px_rgba(202,160,125,0.65)]',
    glowStyle: 'radial-gradient(circle, rgba(202,160,125,0.35) 0%, transparent 70%)',
  },
  {
    id: 'none',
    name: 'Без рамки',
    rarity: 'Обычный',
    previewBg: 'from-zinc-900/40 to-[#0a0b10]',
    ringClass: 'border-2 border-white/20',
    glowStyle: 'none',
  },
];

/* ==================== ВЕКТОРНЫЙ ОРНАМЕНТ РАМОК (SVG + АНИМАЦИЯ) ==================== */
export interface ProfileTitleDef {
  id: string;
  name: string;
  source: string;
  category: 'wuwa' | 'neon';
  bgClass: string;
  borderClass: string;
  textClass: string;
  glowClass: string;
  emblem: string;
  accentCharacterId?: string;
}

export const PROFILE_TITLES: ProfileTitleDef[] = [
  {
    id: 'star-law',
    name: 'Закон звёзд',
    source: 'Wuthering Waves · Достижение Соларис-3',
    category: 'wuwa',
    bgClass: 'bg-gradient-to-r from-[#1c1813] via-[#33271a] to-[#1c1813]',
    borderClass: 'border-[#e6c9a8]/70',
    textClass: 'text-[#fff7ed]',
    glowClass: 'shadow-[0_0_18px_rgba(230,201,168,0.35)]',
    emblem: '☀️',
    accentCharacterId: 'rover-spectro',
  },
  {
    id: 'loyal-blade',
    name: 'Верный клинок',
    source: 'Wuthering Waves · Испытание генерала',
    category: 'wuwa',
    bgClass: 'bg-gradient-to-r from-[#0f2926] via-[#18453f] to-[#0f2926]',
    borderClass: 'border-[#6ee7b7]/65',
    textClass: 'text-[#ecfdf5]',
    glowClass: 'shadow-[0_0_18px_rgba(52,211,153,0.35)]',
    emblem: '⚔️',
    accentCharacterId: 'jiyan',
  },
  {
    id: 'chaos-order',
    name: 'Порядок хаоса',
    source: 'Wuthering Waves · Глубины Разлома',
    category: 'wuwa',
    bgClass: 'bg-gradient-to-r from-[#1b1336] via-[#2e1f5e] to-[#1b1336]',
    borderClass: 'border-indigo-400/70',
    textClass: 'text-indigo-100',
    glowClass: 'shadow-[0_0_20px_rgba(129,140,248,0.4)]',
    emblem: '🌌',
    accentCharacterId: 'rover-havoc',
  },
  {
    id: 'universe-modulator',
    name: 'Модулятор мироздания',
    source: 'Wuthering Waves · Чёрные Берега',
    category: 'wuwa',
    bgClass: 'bg-gradient-to-r from-[#14131f] via-[#25213b] to-[#14131f]',
    borderClass: 'border-amber-300/70',
    textClass: 'text-amber-100',
    glowClass: 'shadow-[0_0_20px_rgba(252,211,77,0.35)]',
    emblem: '💠',
    accentCharacterId: 'shorekeeper',
  },
  {
    id: 'heart-no-end',
    name: 'Сердце не знает конца',
    source: 'Wuthering Waves · Пламя Советника',
    category: 'wuwa',
    bgClass: 'bg-gradient-to-r from-[#3b1212] via-[#6e1c1c] to-[#3b1212]',
    borderClass: 'border-orange-300/75',
    textClass: 'text-orange-50',
    glowClass: 'shadow-[0_0_22px_rgba(249,115,22,0.45)]',
    emblem: '🦊',
    accentCharacterId: 'changli',
  },
  {
    id: 'until-moonlight-fades',
    name: 'Пока не померкнет лунный свет',
    source: 'Wuthering Waves · Огни полуночи',
    category: 'wuwa',
    bgClass: 'bg-gradient-to-r from-[#171d47] via-[#283582] to-[#143d59]',
    borderClass: 'border-sky-300/75',
    textClass: 'text-sky-50',
    glowClass: 'shadow-[0_0_22px_rgba(56,189,248,0.45)]',
    emblem: '🌕',
    accentCharacterId: 'carlotta',
  },
  {
    id: 'gods-and-demons',
    name: 'Слышат боги и демоны',
    source: 'Wuthering Waves · Магистрат Цзиньчжоу',
    category: 'wuwa',
    bgClass: 'bg-gradient-to-r from-[#262118] via-[#3d3426] to-[#262118]',
    borderClass: 'border-[#e6c9a8]/65',
    textClass: 'text-[#f7ece6]',
    glowClass: 'shadow-[0_0_16px_rgba(230,201,168,0.3)]',
    emblem: '🐉',
    accentCharacterId: 'jinhsi',
  },
  {
    id: 'sun-bringer',
    name: 'Доставщик солнца',
    source: 'Wuthering Waves · Триумф арены',
    category: 'wuwa',
    bgClass: 'bg-gradient-to-r from-[#2b1e16] via-[#4a3122] to-[#2b1e16]',
    borderClass: 'border-amber-300/65',
    textClass: 'text-amber-50',
    glowClass: 'shadow-[0_0_16px_rgba(251,191,36,0.3)]',
    emblem: '☀️',
    accentCharacterId: 'lupa',
  },
  {
    id: 'rarity-collector',
    name: 'Собиратель редкостей',
    source: 'Wuthering Waves · Коллекционер эхо',
    category: 'wuwa',
    bgClass: 'bg-gradient-to-r from-[#1f2421] via-[#2f3833] to-[#1f2421]',
    borderClass: 'border-[#e6c9a8]/65',
    textClass: 'text-[#f7ece6]',
    glowClass: 'shadow-[0_0_16px_rgba(230,201,168,0.3)]',
    emblem: '✦',
    accentCharacterId: 'camellya',
  },
  {
    id: 'tycoon',
    name: 'Делец',
    source: 'Wuthering Waves · Торговая гильдия',
    category: 'wuwa',
    bgClass: 'bg-gradient-to-r from-[#1c1b18] via-[#302d26] to-[#1c1b18]',
    borderClass: 'border-yellow-500/65',
    textClass: 'text-yellow-100',
    glowClass: 'shadow-[0_0_16px_rgba(234,179,8,0.3)]',
    emblem: '💎',
    accentCharacterId: 'calcharo',
  },
  {
    id: 'ghoul',
    name: 'ГУЛЬ',
    source: 'Эксклюзивный неоновый титул',
    category: 'neon',
    bgClass: 'bg-rose-950/60',
    borderClass: 'border-rose-500',
    textClass: 'text-rose-400',
    glowClass: 'shadow-[0_0_16px_rgba(244,63,94,0.65)]',
    emblem: '👁',
  },
  {
    id: 'hero-of-week',
    name: 'ГЕРОЙ НЕДЕЛИ',
    source: 'Эксклюзивный неоновый титул',
    category: 'neon',
    bgClass: 'bg-purple-950/60',
    borderClass: 'border-purple-400',
    textClass: 'text-purple-200',
    glowClass: 'shadow-[0_0_18px_rgba(168,85,247,0.65)]',
    emblem: '👑',
  },
  {
    id: 'catwife',
    name: 'КОШКОЖЕНА',
    source: 'Эксклюзивный неоновый титул',
    category: 'neon',
    bgClass: 'bg-pink-950/60',
    borderClass: 'border-pink-400',
    textClass: 'text-pink-200',
    glowClass: 'shadow-[0_0_18px_rgba(236,72,153,0.65)]',
    emblem: '🌙',
  },
];

/* ==================== ПРЕСЕТЫ ШАПОК ПРОФИЛЯ ==================== */
export const BANNER_PRESETS = [
  {
    id: 'sunset-wings',
    name: 'Багровый закат',
    url: 'https://images.unsplash.com/photo-1518709268805-4e9042af9f23?auto=format&fit=crop&w=1600&q=80',
  },
  {
    id: 'solaris-night',
    name: 'Ночной Соларис-3',
    url: 'https://images.unsplash.com/photo-1534447677768-be436bb09401?auto=format&fit=crop&w=1600&q=80',
  },
  {
    id: 'black-shores',
    name: 'Чёрные Берега',
    url: 'https://images.unsplash.com/photo-1509198397868-475647b2a1e5?auto=format&fit=crop&w=1600&q=80',
  },
  {
    id: 'crimson-moon',
    name: 'Кровавая луна Камеллии',
    url: 'https://images.unsplash.com/photo-1508739773434-c26b3d09e071?auto=format&fit=crop&w=1600&q=80',
  },
  {
    id: 'rinascita-nebula',
    name: 'Звёздный горизонт',
    url: 'https://images.unsplash.com/photo-1462331940025-496dfbfc7564?auto=format&fit=crop&w=1600&q=80',
  },
];
