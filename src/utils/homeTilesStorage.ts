const HOME_TILES_KEY = 'ww_admin_home_tiles_v2';

export const HOME_TILES_CLOUD_ID = '__home_tiles_config_v2__';

export interface HomeTileItem {
  id: string;
  title: string;
  badge: string;
  description: string;
  path: string;
  image: string;
  imagePosX?: number;
  imagePosY?: number;
  imageScale?: number;
}

export const DEFAULT_HOME_TILES: HomeTileItem[] = [
  {
    id: 'tile-characters',
    title: 'Каталог резонаторов',
    badge: '61 героев',
    description:
      '61 игровых персонажей · Билды, эхо, ротации и прокачка',
    path: '/characters',
    image: `${import.meta.env.BASE_URL}images/Jinhsi_Card.webp`,
    imagePosX: 50,
    imagePosY: 15,
    imageScale: 105,
  },
  {
    id: 'tile-pulls',
    title: 'Pull Tracker & Аналитика 50/50',
    badge: 'Трекер',
    description:
      'Импорт истории круток из игры, лента 5★ пити и авто-расчёт S0–S6',
    path: '/pulls',
    image: `${import.meta.env.BASE_URL}images/Cartethyia_Card.webp`,
    imagePosX: 50,
    imagePosY: 15,
    imageScale: 105,
  },
  {
    id: 'tile-bestiary',
    title: 'Бестиарий Соларис-3',
    badge: 'Архив 3.7',
    description:
      'Полная база всех материалов вознесения (патч 3.7), оружия, эхо и боссов',
    path: '/bestiary',
    image: `${import.meta.env.BASE_URL}icons/z9.png`,
    imagePosX: 50,
    imagePosY: 50,
    imageScale: 105,
  },
  {
    id: 'tile-calculator',
    title: 'Оценщик Эхо (Echo Scorer)',
    badge: 'SSS Калькулятор',
    description:
      'Проверка сабстатов Эхо с рангами B–SSS, расчёт Crit Value и урона',
    path: '/calculator',
    image: `${import.meta.env.BASE_URL}icons/z8.png`,
    imagePosX: 50,
    imagePosY: 50,
    imageScale: 105,
  },
  {
    id: 'tile-map',
    title: 'Интерактивная карта',
    badge: 'Собрано 0%',
    description:
      'Сундуки, боссы, головоломки и точки фарма Хуанлуна и Ринасциты',
    path: '/map',
    image: `${import.meta.env.BASE_URL}images/login-bg.jpg`,
    imagePosX: 50,
    imagePosY: 50,
    imageScale: 105,
  },
  {
    id: 'tile-meta',
    title: 'Мета-тирлист патча',
    badge: 'Tier T0–T3',
    description:
      'Актуальный рейтинг резонаторов для Tower of Adversity и Whimpering Wastes',
    path: '/meta',
    image: `${import.meta.env.BASE_URL}images/Changli_Card.webp`,
    imagePosX: 50,
    imagePosY: 15,
    imageScale: 105,
  },
];

// Обновляем точные значения прежних пресетов и сохраняем настройки редактора.
const LEGACY_STOCK_PHOTOS: Record<string, string> = {
  'tile-characters': '1508739773434-c26b3d09e071',
  'tile-pulls': '1534447677768-be436bb09401',
  'tile-bestiary': '1518709268805-4e9042af9f23',
  'tile-calculator': '1462331940025-496dfbfc7564',
  'tile-map': '1451187580459-43490279c0fa',
  'tile-meta': '1506703719100-a0f3a48c0f86',
};

function updateLegacyTile(tile: HomeTileItem): HomeTileItem {
  const defaultTile = DEFAULT_HOME_TILES.find(({ id }) => id === tile.id);
  if (!defaultTile) return tile;

  const oldPhoto = LEGACY_STOCK_PHOTOS[tile.id];
  const oldStockImage = `https://images.unsplash.com/photo-${oldPhoto}?auto=format&fit=crop&w=900&q=80`;
  const defaultAssetPath = defaultTile.image.slice(import.meta.env.BASE_URL.length - 1);
  const usesDefaultAsset = tile.image?.startsWith('/') && tile.image.endsWith(defaultAssetPath);
  const image = tile.image === oldStockImage || usesDefaultAsset ? defaultTile.image : tile.image;
  const description = tile.id === 'tile-map'
    ? tile.description?.replace('Хуанлуна и Ринаты', 'Хуанлуна и Ринасциты')
    : tile.description;

  return image === tile.image && description === tile.description ? tile : { ...tile, image, description };
}

export const getHomeTiles = (): HomeTileItem[] => {
  try {
    const raw = localStorage.getItem(HOME_TILES_KEY);
    if (!raw) return DEFAULT_HOME_TILES;
    const parsed = JSON.parse(raw) as HomeTileItem[];
    return Array.isArray(parsed) && parsed.length > 0 ? parsed.map(updateLegacyTile) : DEFAULT_HOME_TILES;
  } catch {
    return DEFAULT_HOME_TILES;
  }
};

export const saveHomeTiles = (tiles: HomeTileItem[]): void => {
  try {
    localStorage.setItem(HOME_TILES_KEY, JSON.stringify(tiles.map(updateLegacyTile)));
  } catch {
    // игнорируем переполнение
  }
};

export const resetHomeTiles = (): HomeTileItem[] => {
  try {
    localStorage.removeItem(HOME_TILES_KEY);
  } catch {
    // игнорируем
  }
  return DEFAULT_HOME_TILES;
};
