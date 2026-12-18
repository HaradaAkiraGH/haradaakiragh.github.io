import { IMAGES } from '../data/images';

const CUSTOM_IMAGES_KEY = 'ww_admin_custom_images_v1';
const CUSTOM_ICONS_KEY = 'ww_admin_custom_icons_v1';
const CUSTOM_SPLASHES_KEY = 'ww_admin_custom_splashes_v1';
const CUSTOM_ART_POS_KEY = 'ww_admin_custom_art_pos_v1';
export const ORIGINAL_IMAGES_SNAPSHOT: Readonly<Record<string, string>> = { ...IMAGES };
export const CHARACTER_ICONS: Record<string, string> = {};
export const CHARACTER_SPLASHES: Record<string, string> = {};

export interface ArtPosition {
  x: number;
  y: number;
  scale: number;
}

export interface CharacterArtTransforms {
  card: ArtPosition;
  icon: ArtPosition;
  splash: ArtPosition;
}

export const DEFAULT_ART_TRANSFORMS: CharacterArtTransforms = {
  card: { x: 50, y: 15, scale: 100 },
  icon: { x: 50, y: 15, scale: 100 },
  splash: { x: 50, y: 25, scale: 100 },
};

export const CHARACTER_ART_TRANSFORMS: Record<string, CharacterArtTransforms> = {};

export interface CharacterArtBundle {
  card: string;
  icon: string;
  splash: string;
  transforms: CharacterArtTransforms;
}

function readArtMap<T>(key: string): Record<string, T> {
  try {
    const raw = localStorage.getItem(key);
    const parsed: unknown = raw ? JSON.parse(raw) : null;
    return parsed && typeof parsed === 'object' && !Array.isArray(parsed) ? parsed as Record<string, T> : {};
  } catch {
    return {};
  }
}

export const getCustomImagesMap = () => readArtMap<string>(CUSTOM_IMAGES_KEY);
export const getCustomIconsMap = () => readArtMap<string>(CUSTOM_ICONS_KEY);
export const getCustomSplashesMap = () => readArtMap<string>(CUSTOM_SPLASHES_KEY);
export const getCustomArtPosMap = () => readArtMap<CharacterArtTransforms>(CUSTOM_ART_POS_KEY);

export const getCharacterArtUrls = (charId: string): CharacterArtBundle => {
  // Карты артов заполняются при старте и при каждой записи из редактора.
  // Не разбираем повторно четыре JSON с изображениями на каждый портрет.
  const cardUrl = IMAGES[charId] || '';
  const iconUrl = CHARACTER_ICONS[charId] || '';
  const splashUrl = CHARACTER_SPLASHES[charId] || '';
  const savedTransforms = CHARACTER_ART_TRANSFORMS[charId];
  const transforms: CharacterArtTransforms = {
    card: { ...DEFAULT_ART_TRANSFORMS.card, ...(savedTransforms?.card ?? {}) },
    icon: { ...DEFAULT_ART_TRANSFORMS.icon, ...(savedTransforms?.icon ?? {}) },
    splash: { ...DEFAULT_ART_TRANSFORMS.splash, ...(savedTransforms?.splash ?? {}) },
  };

  return {
    card: cardUrl,
    icon: iconUrl,
    splash: splashUrl,
    transforms,
  };
};

export const saveCharacterArtBundle = (
  charId: string,
  bundle: {
    card?: string;
    icon?: string;
    splash?: string;
    transforms?: CharacterArtTransforms;
  },
): void => {
  try {
    if (bundle.card !== undefined) {
      const cards = getCustomImagesMap();
      if (bundle.card.trim()) {
        cards[charId] = bundle.card.trim();
        IMAGES[charId] = bundle.card.trim();
      } else {
        delete cards[charId];
        if (ORIGINAL_IMAGES_SNAPSHOT[charId]) {
          IMAGES[charId] = ORIGINAL_IMAGES_SNAPSHOT[charId];
        } else {
          delete IMAGES[charId];
        }
      }
      localStorage.setItem(CUSTOM_IMAGES_KEY, JSON.stringify(cards));
    }

    if (bundle.icon !== undefined) {
      const icons = getCustomIconsMap();
      if (bundle.icon.trim()) {
        icons[charId] = bundle.icon.trim();
        CHARACTER_ICONS[charId] = bundle.icon.trim();
      } else {
        delete icons[charId];
        delete CHARACTER_ICONS[charId];
      }
      localStorage.setItem(CUSTOM_ICONS_KEY, JSON.stringify(icons));
    }

    if (bundle.splash !== undefined) {
      const splashes = getCustomSplashesMap();
      if (bundle.splash.trim()) {
        splashes[charId] = bundle.splash.trim();
        CHARACTER_SPLASHES[charId] = bundle.splash.trim();
      } else {
        delete splashes[charId];
        delete CHARACTER_SPLASHES[charId];
      }
      localStorage.setItem(CUSTOM_SPLASHES_KEY, JSON.stringify(splashes));
    }

    if (bundle.transforms !== undefined) {
      const posMap = getCustomArtPosMap();
      posMap[charId] = bundle.transforms;
      CHARACTER_ART_TRANSFORMS[charId] = bundle.transforms;
      localStorage.setItem(CUSTOM_ART_POS_KEY, JSON.stringify(posMap));
    }
  } catch {
    // игнорируем переполнение localStorage
  }
};

export const saveCustomCharacterImage = (charId: string, imageUrl: string): void => {
  saveCharacterArtBundle(charId, { card: imageUrl });
};
