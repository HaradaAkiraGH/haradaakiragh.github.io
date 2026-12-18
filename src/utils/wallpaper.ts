/** Сцены меняют только обсерваторию: без влияния на фон или звук страницы входа. */
export const WALLPAPERS = {
  classic: { label: 'Классическая обсерватория', hint: 'Затмение, звёздная карта и золотистые нити', dust: 1, trails: 0.88, stars: 1, haze: 1 },
  deep: { label: 'Глубокий космос', hint: 'Объёмная туманность и глубокое звёздное поле', dust: 1.65, trails: 1, stars: 1.25, haze: 1.35 },
  quiet: { label: 'Тихий эфир', hint: 'Мягкий свет короны и редкие огоньки', dust: 0.55, trails: 0.32, stars: 0.56, haze: 0.55 },
} as const;

export type WallpaperId = keyof typeof WALLPAPERS;
export type SkyLook = (typeof WALLPAPERS)[WallpaperId];
export const WALLPAPER_CHANGE = 'ww:wallpaperchange';

export function wallpaperId(value: unknown): WallpaperId {
  return value === 'deep' || value === 'quiet' ? value : 'classic';
}
