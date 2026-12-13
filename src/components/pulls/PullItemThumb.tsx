import { Star } from 'lucide-react';
import { ImagePlaceholder } from '../ui/ImagePlaceholder';
import { RARITY_COLORS } from '../../utils/pullAnalytics';
import { matchCharacter, matchWeapon } from '../../utils/pullMatch';

/* Универсальная миниатюра дропа: портрет персонажа ИЛИ иконка оружия */
export const PullItemThumb = ({
  name,
  rarity,
  bannerId,
  size = 'sm',
}: {
  name: string;
  rarity: number;
  bannerId: string;
  size?: 'sm' | 'md';
}) => {
  const char = matchCharacter(name);
  const weapon = !char ? matchWeapon(name, bannerId, rarity) : undefined;
  const boxCls = size === 'md' ? 'w-11 h-14 rounded-xl' : 'w-8 h-10 rounded-lg';

  if (char) {
    return (
      <ImagePlaceholder
        id={char.id}
        initials={char.name.slice(0, 2)}
        element={char.element}
        className={`${boxCls} border border-white/15 shrink-0 object-cover object-top`}
      />
    );
  }

  if (weapon) {
    const rarityBg =
      rarity === 5
        ? 'from-amber-500/30 via-amber-900/25 to-[#0b0d14] border-amber-400/50'
        : rarity === 4
        ? 'from-purple-500/30 via-purple-900/25 to-[#0b0d14] border-purple-400/45'
        : 'from-sky-500/20 via-sky-950/20 to-[#0b0d14] border-sky-400/30';
    return (
      <span
        title={`${weapon.label}: ${weapon.name}`}
        className={`${boxCls} bg-gradient-to-br ${rarityBg} border flex items-center justify-center shrink-0 p-1.5`}
      >
        <img
          src={weapon.icon}
          alt={weapon.label}
          className="w-full h-full object-contain drop-shadow"
          draggable={false}
        />
      </span>
    );
  }

  return (
    <span
      className={`${boxCls} bg-bg-secondary border border-glass-border flex items-center justify-center shrink-0`}
    >
      <Star size={13} className={RARITY_COLORS[rarity] ?? 'text-gray-400'} />
    </span>
  );
};
