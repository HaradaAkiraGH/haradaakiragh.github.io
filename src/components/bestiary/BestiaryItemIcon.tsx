import { useState } from 'react';
import type { BestiaryEntry } from '../../utils/api';

const RARITY_SLOT_STYLE: Record<number, { bg: string; border: string; badge: string }> = {
  5: {
    bg: 'from-amber-500/30 via-amber-950/25 to-[#0b0d14]',
    border: 'border-amber-400/50 group-hover:border-amber-300',
    badge: 'bg-amber-400 text-[#09090b]',
  },
  4: {
    bg: 'from-purple-500/30 via-purple-950/25 to-[#0b0d14]',
    border: 'border-purple-400/45 group-hover:border-purple-300',
    badge: 'bg-purple-500 text-white',
  },
  3: {
    bg: 'from-sky-500/25 via-sky-950/20 to-[#0b0d14]',
    border: 'border-sky-400/40 group-hover:border-sky-300',
    badge: 'bg-sky-500 text-[#09090b]',
  },
  2: {
    bg: 'from-emerald-500/25 via-emerald-950/20 to-[#0b0d14]',
    border: 'border-emerald-400/40 group-hover:border-emerald-300',
    badge: 'bg-emerald-500 text-[#09090b]',
  },
  1: {
    bg: 'from-zinc-600/25 via-zinc-900/20 to-[#0b0d14]',
    border: 'border-zinc-500/40 group-hover:border-zinc-300',
    badge: 'bg-zinc-400 text-[#09090b]',
  },
};

/* Иконка оружия/предмета, увеличенная на всю площадь рамки (Скрины 3 и 4) */
export const BestiaryItemIcon = ({
  entry,
  size = 'md',
}: {
  entry: BestiaryEntry;
  size?: 'sm' | 'md' | 'lg';
}) => {
  const [failedImage, setFailedImage] = useState<string | null>(null);

  const rStyle = RARITY_SLOT_STYLE[entry.rarity ?? 4] ?? RARITY_SLOT_STYLE[4];
  const dims =
    size === 'lg'
      ? 'w-24 h-24 rounded-2xl'
      : size === 'sm'
      ? 'w-11 h-11 rounded-xl'
      : 'w-16 h-16 rounded-2xl';

  const resolvedImg =
    entry.image?.startsWith('/images/') || entry.image?.startsWith('/icons/')
      ? `${import.meta.env.BASE_URL}${entry.image.slice(1)}`
      : entry.image;

  return (
    <div
      className={`relative ${dims} bg-gradient-to-br ${rStyle.bg} border ${rStyle.border} flex items-center justify-center shrink-0 overflow-hidden shadow-inner transition-colors`}
    >
      {resolvedImg && resolvedImg !== failedImage ? (
        <img
          src={resolvedImg}
          alt={entry.name}
          onError={() => setFailedImage(resolvedImg)}
          className="w-full h-full object-cover scale-[1.18] group-hover:scale-[1.28] drop-shadow-[0_4px_10px_rgba(0,0,0,0.85)] transition-transform duration-300"
          draggable={false}
        />
      ) : (
        <span className="text-base font-black text-accent-light">
          {entry.name.slice(0, 2).toUpperCase()}
        </span>
      )}
    </div>
  );
};
