// Дизайн-токены, словари и темы персонажей
import type { ElementType, MapMarkerType, Tier, WeaponType } from '../data/types';

import type { PrydwenTier } from '../data/prydwenMeta';

// Меню сайдбара
export const NAV_ITEMS = [
  { id: 'home', label: 'Главная', icon: 'home', path: '/home' },
  { id: 'characters', label: 'Персонажи', icon: 'users', path: '/characters' },
  { id: 'bestiary', label: 'Бестиарий', icon: 'bestiary', path: '/bestiary' },
  { id: 'pulls', label: 'Крутки', icon: 'dice', path: '/pulls' },
  { id: 'map', label: 'Карта', icon: 'map', path: '/map' },
  { id: 'meta', label: 'Мета', icon: 'trophy', path: '/meta' },
  { id: 'calculator', label: 'Калькулятор', icon: 'calculator', path: '/calculator' },
  { id: 'news', label: 'Новости', icon: 'news', path: '/news' },
  { id: 'guides', label: 'Гайды', icon: 'guides', path: '/guides' },
  { id: 'settings', label: 'Настройки', icon: 'settings', path: '/settings' },
];

// Мобильный таб-бар: 4 вкладки + «Ещё»
export const MOBILE_NAV_ITEMS = [
  { id: 'home', label: 'Главная', icon: 'home', path: '/home' },
  { id: 'characters', label: 'Герои', icon: 'users', path: '/characters' },
  { id: 'map', label: 'Карта', icon: 'map', path: '/map' },
  { id: 'meta', label: 'Мета', icon: 'trophy', path: '/meta' },
  { id: 'more', label: 'Ещё', icon: 'more', path: '#more' },
];

// Шторка «Ещё»
export const MORE_ITEMS = [
  { id: 'bestiary', label: 'Бестиарий', icon: 'bestiary', path: '/bestiary' },
  { id: 'pulls', label: 'Крутки', icon: 'dice', path: '/pulls' },
  { id: 'calculator', label: 'Калькулятор', icon: 'calculator', path: '/calculator' },
  { id: 'profile', label: 'Профиль', icon: 'user', path: '/profile' },
  { id: 'news', label: 'Новости', icon: 'news', path: '/news' },
  { id: 'guides', label: 'Гайды', icon: 'guides', path: '/guides' },
  { id: 'settings', label: 'Настройки', icon: 'settings', path: '/settings' },
];

// Элементы: официальные иконки игры из public/icons
export const ELEMENTS: Record<ElementType, { color: string; badge: string; icon: string; label: string }> = {
  Spectro: {
    color: 'text-amber-300',
    badge: 'border-amber-400/35 bg-amber-500/10 text-amber-200',
    icon: `${import.meta.env.BASE_URL}icons/element_spectro.webp`,
    label: 'Спектро',
  },
  Havoc: {
    color: 'text-rose-400',
    badge: 'border-rose-400/35 bg-rose-500/10 text-rose-200',
    icon: `${import.meta.env.BASE_URL}icons/element_havoc.webp`,
    label: 'Хаос',
  },
  Fusion: {
    color: 'text-orange-400',
    badge: 'border-orange-400/35 bg-orange-500/10 text-orange-200',
    icon: `${import.meta.env.BASE_URL}icons/element_fusion.webp`,
    label: 'Фьюжн',
  },
  Glacio: {
    color: 'text-cyan-300',
    badge: 'border-cyan-400/35 bg-cyan-500/10 text-cyan-200',
    icon: `${import.meta.env.BASE_URL}icons/element_glacio.webp`,
    label: 'Глацио',
  },
  Electro: {
    color: 'text-violet-400',
    badge: 'border-violet-400/35 bg-violet-500/10 text-violet-200',
    icon: `${import.meta.env.BASE_URL}icons/element_electro.webp`,
    label: 'Электро',
  },
  Aero: {
    color: 'text-emerald-400',
    badge: 'border-emerald-400/35 bg-emerald-500/10 text-emerald-200',
    icon: `${import.meta.env.BASE_URL}icons/element_aero.webp`,
    label: 'Аэро',
  },
};

// Оружие: официальные иконки игры из public/icons
export const WEAPON_ICONS: Record<WeaponType, string> = {
  Sword: `${import.meta.env.BASE_URL}icons/weapon_sword.webp`,
  Broadblade: `${import.meta.env.BASE_URL}icons/weapon_broadblade.webp`,
  Pistol: `${import.meta.env.BASE_URL}icons/weapon_pistols.webp`,
  Gauntlets: `${import.meta.env.BASE_URL}icons/weapon_gauntlets.webp`,
  Rectifier: `${import.meta.env.BASE_URL}icons/weapon_rectifier.webp`,
};

export const ELEMENT_THEME: Record<ElementType, { gradient: string; glow: string; borderHover: string }> = {
  Spectro: {
    gradient: 'from-amber-950/95 via-amber-800/40 to-transparent',
    glow: 'group-hover:shadow-[0_14px_38px_-8px_rgba(251,191,36,0.32)]',
    borderHover: 'group-hover:border-amber-400/45',
  },
  Havoc: {
    gradient: 'from-rose-950/95 via-rose-800/45 to-transparent',
    glow: 'group-hover:shadow-[0_14px_38px_-8px_rgba(244,63,94,0.38)]',
    borderHover: 'group-hover:border-rose-400/45',
  },
  Fusion: {
    gradient: 'from-orange-950/95 via-orange-800/40 to-transparent',
    glow: 'group-hover:shadow-[0_14px_38px_-8px_rgba(249,115,22,0.35)]',
    borderHover: 'group-hover:border-orange-400/45',
  },
  Glacio: {
    gradient: 'from-cyan-950/95 via-cyan-800/40 to-transparent',
    glow: 'group-hover:shadow-[0_14px_38px_-8px_rgba(34,211,238,0.35)]',
    borderHover: 'group-hover:border-cyan-400/45',
  },
  Electro: {
    gradient: 'from-violet-950/95 via-violet-800/45 to-transparent',
    glow: 'group-hover:shadow-[0_14px_38px_-8px_rgba(167,139,250,0.38)]',
    borderHover: 'group-hover:border-violet-400/45',
  },
  Aero: {
    gradient: 'from-emerald-950/95 via-emerald-800/40 to-transparent',
    glow: 'group-hover:shadow-[0_14px_38px_-8px_rgba(52,211,153,0.35)]',
    borderHover: 'group-hover:border-emerald-400/45',
  },
};

export const WEAPON_LABELS: Record<WeaponType, string> = {
  Sword: 'Меч',
  Broadblade: 'Тяжёлый меч',
  Pistol: 'Пистолеты',
  Gauntlets: 'Перчатки',
  Rectifier: 'Ректифаер',
};

export const MARKER_TYPES: Record<MapMarkerType, { label: string; color: string; icon: string }> = {
  chest:     { label: 'Сундуки',       color: '#fbbf24', icon: `${import.meta.env.BASE_URL}icons/z3.png`  },
  puzzle:    { label: 'Головоломки',   color: '#a855f7', icon: `${import.meta.env.BASE_URL}icons/z12.png` },
  resource:  { label: 'Ресурсы',       color: '#22c55e', icon: `${import.meta.env.BASE_URL}icons/z6.png`  },
  echo:      { label: 'Эхо и элиты',   color: '#3b82f6', icon: `${import.meta.env.BASE_URL}icons/z8.png`  },
  boss:      { label: 'Боссы',         color: '#ef4444', icon: `${import.meta.env.BASE_URL}icons/z9.png`  },
  viewpoint: { label: 'Точки обзора',  color: '#06b6d4', icon: `${import.meta.env.BASE_URL}icons/z4.png`  },
};

export const TIER_STYLES: Record<Tier | PrydwenTier, string> = {
  T0: 'bg-gradient-to-b from-amber-400/30 to-amber-600/15 text-amber-300 border-amber-400/50 shadow-[0_0_24px_rgba(251,191,36,0.2)]',
  'T0.5':
    'bg-gradient-to-b from-rose-500/25 to-rose-700/15 text-rose-300 border-rose-400/45',
  T1: 'bg-gradient-to-b from-purple-500/25 to-purple-700/15 text-purple-300 border-purple-400/45',
  'T1.5':
    'bg-gradient-to-b from-sky-500/25 to-sky-700/15 text-sky-300 border-sky-400/40',
  T2: 'bg-gradient-to-b from-emerald-500/20 to-emerald-700/10 text-emerald-300 border-emerald-400/35',
  T3: 'bg-white/[0.04] text-gray-400 border-white/10',

  S: 'bg-gradient-to-br from-amber-400/25 via-yellow-500/15 to-amber-900/25 text-amber-200 border-amber-400/50 shadow-[0_0_20px_rgba(251,191,36,0.2)]',
  A: 'bg-gradient-to-br from-purple-500/25 via-fuchsia-500/15 to-purple-900/25 text-purple-200 border-purple-400/50 shadow-[0_0_18px_rgba(168,85,247,0.18)]',
  B: 'bg-gradient-to-br from-sky-500/25 via-cyan-500/15 to-sky-900/25 text-sky-200 border-sky-400/50',
  C: 'bg-gradient-to-br from-slate-500/20 to-slate-800/30 text-slate-300 border-slate-500/40',
  '-': 'bg-zinc-900/50 text-zinc-500 border-zinc-700/50',
};

export { getCharacterTheme, CHARACTER_THEME, DEFAULT_THEME, ELEMENT_HERO_THEMES, type CharacterTheme } from './characterThemes';
