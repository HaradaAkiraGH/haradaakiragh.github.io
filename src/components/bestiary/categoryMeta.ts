import { Gem, Skull, Sparkles, Swords } from 'lucide-react';

export const CATEGORY_META = new Map(Object.entries({
  Материалы: {
    subtitle:
      'Материалы Соларис-3: боссы вознесения, диковинки, еженедельные трофеи Форте, руда и ядра врагов',
    bannerGrad: 'from-amber-500/25 via-[#1c1610] to-[#0a0b10]',
    borderGlow: 'hover:border-amber-400/50',
    accentText: 'text-amber-300',
    icon: Gem,
    coverArt:
      'https://images.unsplash.com/photo-1518709268805-4e9042af9f23?auto=format&fit=crop&w=900&q=80',
  },
  Оружие: {
    subtitle:
      'Сигнатурные и альтернативные клинки, тяжёлые мечи, пистолеты, перчатки и резонаторы',
    bannerGrad: 'from-rose-500/25 via-[#1f1018] to-[#0a0b10]',
    borderGlow: 'hover:border-rose-400/50',
    accentText: 'text-rose-300',
    icon: Swords,
    coverArt:
      'https://images.unsplash.com/photo-1534447677768-be436bb09401?auto=format&fit=crop&w=900&q=80',
  },
  Эхо: {
    subtitle:
      'Поглощённые частоты Тасет-дискордов (Cost 4 / 3 / 1) и сонатные эффекты сетов',
    bannerGrad: 'from-cyan-500/25 via-[#0e1b26] to-[#0a0b10]',
    borderGlow: 'hover:border-cyan-400/50',
    accentText: 'text-cyan-300',
    icon: Sparkles,
    coverArt:
      'https://images.unsplash.com/photo-1509198397868-475647b2a1e5?auto=format&fit=crop&w=900&q=80',
  },
  Враги: {
    subtitle:
      'Мировые боссы, элитные Тасет-дискорды, Фрацидус и противники Голограмм',
    bannerGrad: 'from-purple-500/25 via-[#191129] to-[#0a0b10]',
    borderGlow: 'hover:border-purple-400/50',
    accentText: 'text-purple-300',
    icon: Skull,
    coverArt:
      'https://images.unsplash.com/photo-1508739773434-c26b3d09e071?auto=format&fit=crop&w=900&q=80',
  },
}));
