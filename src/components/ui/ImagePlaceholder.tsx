// Отрисовка портретов персонажей с поддержкой 3 форматов (card, icon, splash)
// и точным позиционированием (X%, Y%, Scale%), настроенным в Админке
import { useState } from 'react';
import { IMAGES } from '../../data/images';
import { getCharacterArtUrls, ORIGINAL_IMAGES_SNAPSHOT, type CharacterArtBundle } from '../../utils/adminStorage';

const canonicalImages = new Map(
  Object.values(ORIGINAL_IMAGES_SNAPSHOT).map(path => [path.toLowerCase(), path]),
);

function assetUrl(raw: string) {
  const url = raw.trim();
  const base = import.meta.env.BASE_URL;
  // Старые сохранения могут содержать путь проекта Pages или другой регистр файла.
  const path = url.startsWith(base) ? url.slice(base.length) : url;
  const local = path.replace(/^(?:\.\/|\/)?(?:wuwa-wiki\/|public\/)?(images|icons)\//i, '/$1/');
  if (!/^\/(images|icons)\//i.test(local)) return url;
  const pathname = local.split(/[?#]/, 1)[0];
  const canonical = canonicalImages.get(pathname.toLowerCase()) ?? pathname;
  return base + canonical.slice(1) + local.slice(pathname.length);
}

const GRADIENTS: Record<string, string> = {
  Spectro: 'from-yellow-600/50 to-yellow-950/60',
  Havoc: 'from-fuchsia-600/50 to-purple-950/60',
  Fusion: 'from-red-600/50 to-red-950/60',
  Glacio: 'from-cyan-600/50 to-cyan-950/60',
  Electro: 'from-purple-600/50 to-violet-950/60',
  Aero: 'from-green-600/50 to-green-950/60',
};

const SMALL_ICON_CLASS_RE =
  /\b(w-7|w-8|w-9|w-10|w-11|w-12|w-14|w-16|w-20|aspect-square|aspect-\[3\/3\.8\])\b/;

interface Props {
  id: string;
  initials: string;
  element: string;
  className?: string;
  artwork?: CharacterArtBundle;
  variant?: 'card' | 'icon' | 'splash';
}

export const ImagePlaceholder = ({
  id,
  initials,
  element,
  className = '',
  variant,
  artwork,
}: Props) => {
  const arts = artwork ?? getCharacterArtUrls(id);

  let resolvedVariant: 'card' | 'icon' | 'splash' = variant ?? 'card';
  if (!variant) {
    if (SMALL_ICON_CLASS_RE.test(className)) {
      resolvedVariant = 'icon';
    } else if (
      typeof window !== 'undefined' &&
      window.location.pathname.startsWith(`/characters/${id}`) &&
      !className.includes('aspect-[3/')
    ) {
      resolvedVariant = 'splash';
    }
  }

  const preferred = resolvedVariant === 'icon' ? [arts.icon, arts.card, arts.splash]
    : resolvedVariant === 'splash' ? [arts.splash, arts.card, arts.icon]
    : [arts.card, arts.icon, arts.splash];
  // IMAGES может быть заменён админкой. Завершаем цепочку оригинальным файлом из сборки.
  const sources = [...new Set([...preferred, IMAGES[id], ORIGINAL_IMAGES_SNAPSHOT[id]]
    .filter(url => typeof url === 'string' && url.trim())
    .map(assetUrl))];
  const [failed, setFailed] = useState<string[]>([]);
  const src = sources.find(url => !failed.includes(url));
  const pos = arts.transforms[resolvedVariant] ?? { x: 50, y: 15, scale: 100 };

  if (src) {
    return (
      <img
        src={src}
        alt={initials}
        decoding={resolvedVariant === 'icon' ? 'auto' : 'async'}
        onError={() => setFailed(previous => [...previous, src])}
        style={{
          imageRendering: 'auto',
          WebkitBackfaceVisibility: 'hidden',
          backfaceVisibility: 'hidden',
          objectPosition: `${pos.x}% ${pos.y}%`,
          transformOrigin: `${pos.x}% ${pos.y}%`,
          transform:
            pos.scale && pos.scale !== 100
              ? `scale(${pos.scale / 100}) translateZ(0)`
              : 'translateZ(0)',
        }}
        className={`object-cover select-none ${className}`}
        draggable={false}
      />
    );
  }

  return (
    <div
      className={`flex items-center justify-center bg-gradient-to-br ${
        GRADIENTS[element] ?? 'from-gray-700 to-gray-900'
      } ${className}`}
      aria-hidden="true"
    >
      <span className="text-2xl font-bold text-white/80 drop-shadow-md">{initials}</span>
    </div>
  );
};