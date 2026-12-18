import { Gem, Skull, Sparkles, Swords } from 'lucide-react';

export const CATEGORY_META = new Map(Object.entries({
  Материалы: {
    subtitle:
      'Материалы Соларис-3: боссы вознесения, диковинки, еженедельные трофеи Форте, руда и ядра врагов',
    bannerGrad: 'from-amber-500/25 via-[#1c1610] to-[#0a0b10]',
    borderGlow: 'hover:border-amber-400/50',
    accentText: 'text-amber-300',
    icon: Gem,
  },
  Оружие: {
    subtitle:
      'Сигнатурные и альтернативные клинки, тяжёлые мечи, пистолеты, перчатки и резонаторы',
    bannerGrad: 'from-rose-500/25 via-[#1f1018] to-[#0a0b10]',
    borderGlow: 'hover:border-rose-400/50',
    accentText: 'text-rose-300',
    icon: Swords,
  },
  Эхо: {
    subtitle:
      'Поглощённые частоты Тасет-дискордов (Cost 4 / 3 / 1) и сонатные эффекты сетов',
    bannerGrad: 'from-cyan-500/25 via-[#0e1b26] to-[#0a0b10]',
    borderGlow: 'hover:border-cyan-400/50',
    accentText: 'text-cyan-300',
    icon: Sparkles,
  },
  Враги: {
    subtitle:
      'Мировые боссы, элитные Тасет-дискорды, Фрацидус и противники Голограмм',
    bannerGrad: 'from-purple-500/25 via-[#191129] to-[#0a0b10]',
    borderGlow: 'hover:border-purple-400/50',
    accentText: 'text-purple-300',
    icon: Skull,
  },
}));
