// Настройки сайта + глобальные режимы (анимации off, палитра)
import { useLocalStorage } from './useLocalStorage';
import type { WallpaperId } from '../utils/wallpaper';
import { PaletteId } from '../utils/palette';

export interface SiteSettings {
  wallpaper?: WallpaperId; // в более ранних бэкапах этого ключа нет
  reduceMotion: boolean;   // отключить все анимации и переходы
  showMetaBadge: boolean;  // бейдж тира T0–T3 на карточках
  palette: PaletteId;      // акцент-палитра интерфейса
}

const DEFAULTS: SiteSettings = { reduceMotion: false, showMetaBadge: true, palette: 'gold' };

export function useSettings() {
  return useLocalStorage<SiteSettings>('ww_settings', DEFAULTS);
}

// Изменение в этой же вкладке не вызывает событие storage. Canvas нужен сигнал сразу.
export const MOTION_CHANGE = 'ww:motionchange';

const MOTION_STYLE = 'ww-reduce-motion';

export function isMotionDisabled() {
  return document.getElementById(MOTION_STYLE) !== null;
}

export function applyReduceMotion(on: boolean) {
  const existing = document.getElementById(MOTION_STYLE);
  if (on && !existing) {
    const st = document.createElement('style');
    st.id = MOTION_STYLE;
    st.textContent = '*,*::before,*::after{animation:none!important;transition:none!important;}';
    document.head.appendChild(st);
  } else if (!on && existing) {
    existing.remove();
  }
  window.dispatchEvent(new CustomEvent(MOTION_CHANGE, { detail: on }));
}