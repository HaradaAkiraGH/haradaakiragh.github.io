import type { Character, ElementType } from '../data/types';

export interface CharacterTheme {
  heroGradient: string;
  heroFade: string;
  spot: string;
  tabActive: string;
  skillCard: string;
  medallion: string;
  skills: { resonance: string; liberation: string };
}

export const DEFAULT_THEME: CharacterTheme = {
  heroGradient: 'from-accent/60 via-[#2a2017]/80 to-[#110e0b]/95',
  heroFade: 'via-[#19140f]/60 to-[#110e0b]',
  spot: 'bg-accent/25',
  tabActive: 'bg-accent/20 text-ivory border-accent/45 shadow-glow-sm',
  skillCard: 'bg-accent/20 border-accent-light/30 hover:bg-accent/30',
  medallion: 'bg-ivory/15 border-ivory/30',
  skills: { resonance: 'Резонансный навык', liberation: 'Резонансный взрыв' },
};

// Автоматические темы по стихии для всех новых персонажей (чтобы каждый из 61 резонатора имел свой атмосферный цвет)
export const ELEMENT_HERO_THEMES: Record<ElementType, CharacterTheme> = {
  Spectro: {
    heroGradient: 'from-amber-500/55 via-amber-900/65 to-zinc-950/95',
    heroFade: 'via-amber-950/55 to-zinc-950',
    spot: 'bg-amber-500/25',
    tabActive: 'bg-amber-500/20 text-amber-100 border-amber-400/45 shadow-[0_0_16px_rgba(245,158,11,0.3)]',
    skillCard: 'bg-amber-500/20 border-amber-300/30 hover:bg-amber-500/30',
    medallion: 'bg-amber-200/20 border-amber-200/35',
    skills: { resonance: 'Спектральный резонанс', liberation: 'Сияющий приговор' },
  },
  Havoc: {
    heroGradient: 'from-rose-600/65 via-rose-950/75 to-zinc-950/95',
    heroFade: 'via-rose-950/60 to-zinc-950',
    spot: 'bg-rose-600/25',
    tabActive: 'bg-rose-500/20 text-rose-100 border-rose-400/45 shadow-[0_0_16px_rgba(244,63,94,0.35)]',
    skillCard: 'bg-rose-500/20 border-rose-300/30 hover:bg-rose-500/30',
    medallion: 'bg-rose-200/20 border-rose-200/35',
    skills: { resonance: 'Импульс Затмения', liberation: 'Разлом Хаоса' },
  },
  Fusion: {
    heroGradient: 'from-orange-600/65 via-red-950/75 to-zinc-950/95',
    heroFade: 'via-red-950/60 to-zinc-950',
    spot: 'bg-orange-600/25',
    tabActive: 'bg-orange-500/20 text-orange-100 border-orange-400/45 shadow-[0_0_16px_rgba(249,115,22,0.35)]',
    skillCard: 'bg-orange-500/20 border-orange-300/30 hover:bg-orange-500/30',
    medallion: 'bg-orange-200/20 border-orange-200/35',
    skills: { resonance: 'Пирокластический натиск', liberation: 'Сердце сверхновой' },
  },
  Glacio: {
    heroGradient: 'from-cyan-500/60 via-sky-950/75 to-zinc-950/95',
    heroFade: 'via-sky-950/60 to-zinc-950',
    spot: 'bg-cyan-500/25',
    tabActive: 'bg-cyan-500/20 text-cyan-100 border-cyan-400/45 shadow-[0_0_16px_rgba(34,211,238,0.35)]',
    skillCard: 'bg-cyan-500/20 border-cyan-300/30 hover:bg-cyan-500/30',
    medallion: 'bg-cyan-200/20 border-cyan-200/35',
    skills: { resonance: 'Криогенный узор', liberation: 'Абсолютный ноль' },
  },
  Electro: {
    heroGradient: 'from-violet-600/65 via-indigo-950/75 to-zinc-950/95',
    heroFade: 'via-indigo-950/60 to-zinc-950',
    spot: 'bg-violet-600/25',
    tabActive: 'bg-violet-500/20 text-violet-100 border-violet-400/45 shadow-[0_0_16px_rgba(139,92,246,0.35)]',
    skillCard: 'bg-violet-500/20 border-violet-300/30 hover:bg-violet-500/30',
    medallion: 'bg-violet-200/20 border-violet-200/35',
    skills: { resonance: 'Грозовой контур', liberation: 'Высоковольтный шторм' },
  },
  Aero: {
    heroGradient: 'from-emerald-500/60 via-teal-950/75 to-zinc-950/95',
    heroFade: 'via-teal-950/60 to-zinc-950',
    spot: 'bg-emerald-500/25',
    tabActive: 'bg-emerald-500/20 text-emerald-100 border-emerald-400/45 shadow-[0_0_16px_rgba(16,185,129,0.35)]',
    skillCard: 'bg-emerald-500/20 border-emerald-300/30 hover:bg-emerald-500/30',
    medallion: 'bg-emerald-200/20 border-emerald-200/35',
    skills: { resonance: 'Штормовой росчерк', liberation: 'Дыхание стратосферы' },
  },
};

export const CHARACTER_THEME: Record<string, CharacterTheme> = {
  camellya: {
    heroGradient: 'from-rose-500/70 via-rose-900/70 to-zinc-950/95',
    heroFade: 'via-rose-950/55 to-zinc-950',
    spot: 'bg-rose-600/25',
    tabActive: 'bg-rose-500/20 text-rose-100 border-rose-400/45 shadow-[0_0_16px_rgba(244,63,94,0.35)]',
    skillCard: 'bg-rose-500/25 border-rose-200/30 hover:bg-rose-500/35',
    medallion: 'bg-rose-100/20 border-rose-100/30',
    skills: { resonance: 'Вальс цветов и погибели', liberation: 'Пышный расцвет' },
  },
  phoebe: {
    heroGradient: 'from-sky-500/60 via-sky-900/70 to-zinc-950/95',
    heroFade: 'via-sky-950/55 to-zinc-950',
    spot: 'bg-sky-500/25',
    tabActive: 'bg-sky-500/20 text-sky-100 border-sky-400/45 shadow-[0_0_16px_rgba(14,165,233,0.35)]',
    skillCard: 'bg-sky-500/25 border-sky-200/30 hover:bg-sky-500/35',
    medallion: 'bg-sky-100/20 border-sky-100/30',
    skills: { resonance: 'Гимн рассвета', liberation: 'Сияющий покров' },
  },
  jinhsi: {
    heroGradient: 'from-cyan-500/60 via-cyan-900/70 to-zinc-950/95',
    heroFade: 'via-cyan-950/55 to-zinc-950',
    spot: 'bg-cyan-500/25',
    tabActive: 'bg-cyan-500/20 text-cyan-100 border-cyan-400/45 shadow-[0_0_16px_rgba(34,211,238,0.35)]',
    skillCard: 'bg-cyan-500/25 border-cyan-200/30 hover:bg-cyan-500/35',
    medallion: 'bg-cyan-100/20 border-cyan-100/30',
    skills: { resonance: 'Блеск вечности', liberation: 'Великое царство' },
  },
  changli: {
    heroGradient: 'from-orange-500/70 via-orange-900/70 to-zinc-950/95',
    heroFade: 'via-orange-950/55 to-zinc-950',
    spot: 'bg-orange-600/25',
    tabActive: 'bg-orange-500/20 text-orange-100 border-orange-400/45 shadow-[0_0_16px_rgba(249,115,22,0.35)]',
    skillCard: 'bg-orange-500/25 border-orange-200/30 hover:bg-orange-500/35',
    medallion: 'bg-orange-100/20 border-orange-100/30',
    skills: { resonance: 'Пылающее перо', liberation: 'Танец феникса' },
  },
  yinlin: {
    heroGradient: 'from-violet-500/70 via-violet-900/70 to-zinc-950/95',
    heroFade: 'via-violet-950/55 to-zinc-950',
    spot: 'bg-violet-600/25',
    tabActive: 'bg-violet-500/20 text-violet-100 border-violet-400/45 shadow-[0_0_16px_rgba(139,92,246,0.35)]',
    skillCard: 'bg-violet-500/25 border-violet-200/30 hover:bg-violet-500/35',
    medallion: 'bg-violet-100/20 border-violet-100/30',
    skills: { resonance: 'Громовой дозор', liberation: 'Казнящая молния' },
  },
  encore: {
    heroGradient: 'from-red-500/70 via-red-900/70 to-zinc-950/95',
    heroFade: 'via-red-950/55 to-zinc-950',
    spot: 'bg-red-600/25',
    tabActive: 'bg-red-500/20 text-red-100 border-red-400/45 shadow-[0_0_16px_rgba(239,68,68,0.35)]',
    skillCard: 'bg-red-500/25 border-red-200/30 hover:bg-red-500/35',
    medallion: 'bg-red-100/20 border-red-100/30',
    skills: { resonance: 'Овация огня', liberation: 'Финальный аккорд' },
  },
  verina: {
    heroGradient: 'from-emerald-500/60 via-emerald-900/70 to-zinc-950/95',
    heroFade: 'via-emerald-950/55 to-zinc-950',
    spot: 'bg-emerald-500/25',
    tabActive: 'bg-emerald-500/20 text-emerald-100 border-emerald-400/45 shadow-[0_0_16px_rgba(16,185,129,0.35)]',
    skillCard: 'bg-emerald-500/25 border-emerald-200/30 hover:bg-emerald-500/35',
    medallion: 'bg-emerald-100/20 border-emerald-100/30',
    skills: { resonance: 'Весенний побег', liberation: 'Цветущий покров' },
  },
  calcharo: {
    heroGradient: 'from-indigo-500/70 via-indigo-900/70 to-zinc-950/95',
    heroFade: 'via-indigo-950/55 to-zinc-950',
    spot: 'bg-indigo-600/25',
    tabActive: 'bg-indigo-500/20 text-indigo-100 border-indigo-400/45 shadow-[0_0_16px_rgba(99,102,241,0.35)]',
    skillCard: 'bg-indigo-500/25 border-indigo-200/30 hover:bg-indigo-500/35',
    medallion: 'bg-indigo-100/20 border-indigo-100/30',
    skills: { resonance: 'Приговор тени', liberation: 'Экзекуция' },
  },
  jiyan: {
    heroGradient: 'from-teal-500/60 via-teal-900/70 to-zinc-950/95',
    heroFade: 'via-teal-950/55 to-zinc-950',
    spot: 'bg-teal-500/25',
    tabActive: 'bg-teal-500/20 text-teal-100 border-teal-400/45 shadow-[0_0_16px_rgba(20,184,166,0.35)]',
    skillCard: 'bg-teal-500/25 border-teal-200/30 hover:bg-teal-500/35',
    medallion: 'bg-teal-100/20 border-teal-100/30',
    skills: { resonance: 'Вихрь дракона', liberation: 'Гнев небес' },
  },
  zhezhi: {
    heroGradient: 'from-blue-500/60 via-blue-900/70 to-zinc-950/95',
    heroFade: 'via-blue-950/55 to-zinc-950',
    spot: 'bg-blue-500/25',
    tabActive: 'bg-blue-500/20 text-blue-100 border-blue-400/45 shadow-[0_0_16px_rgba(59,130,246,0.35)]',
    skillCard: 'bg-blue-500/25 border-blue-200/30 hover:bg-blue-500/35',
    medallion: 'bg-blue-100/20 border-blue-100/30',
    skills: { resonance: 'Морозная кисть', liberation: 'Полотно зимы' },
  },
};

// Возвращает персональную тему или стихийную тему для любого из 61 персонажа
export const getCharacterTheme = (char: Character): CharacterTheme =>
  CHARACTER_THEME[char.id] ?? ELEMENT_HERO_THEMES[char.element] ?? DEFAULT_THEME;
