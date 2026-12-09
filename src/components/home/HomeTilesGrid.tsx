import { ArrowUpRight } from 'lucide-react';
import { Link } from 'react-router-dom';
import type { HomeTileItem } from '../../utils/adminStorage';

interface Props {
  tiles: HomeTileItem[];
  characterCount: number;
  totalPulls?: number;
  mapPercent: number;
}

export function HomeTilesGrid({ tiles, characterCount, totalPulls, mapPercent }: Props) {
  const badges: Record<string, { original: string; replacement: string }> = {
    'tile-characters': { original: '61 героев', replacement: `${characterCount} героев` },
    'tile-pulls': { original: 'Трекер', replacement: totalPulls == null ? 'Трекер' : `${totalPulls} круток` },
    'tile-map': { original: 'Собрано 0%', replacement: `Собрано ${mapPercent}%` },
  };

  return (
    <nav aria-labelledby="home-tools-heading">
      <h2 id="home-tools-heading" className="mb-3 text-xs font-semibold uppercase tracking-[0.18em] text-[#caa07d]">
        Разделы архива
      </h2>
      <div className="grid auto-rows-fr gap-3 sm:grid-cols-2 xl:grid-cols-3">
        {tiles.map((tile) => {
          const badge = badges[tile.id];
          const badgeText = badge?.original === tile.badge ? badge.replacement : tile.badge;
          const position = `${tile.imagePosX ?? 50}% ${tile.imagePosY ?? 50}%`;

          return (
            <Link
              key={tile.id}
              to={tile.path || '/characters'}
              className="focus-ring group relative isolate flex min-h-36 min-w-0 flex-col justify-end gap-3 overflow-hidden rounded-2xl border border-[#caa07d]/15 bg-[#111219] p-4 transition-colors hover:border-[#caa07d]/65"
            >
              {tile.image && (
                <div aria-hidden="true" className="pointer-events-none absolute inset-y-0 right-0 -z-10 w-1/2 overflow-hidden [mask-image:linear-gradient(to_right,transparent,black_85%)]">
                  <img
                    src={tile.image}
                    alt=""
                    loading="lazy"
                    decoding="async"
                    draggable={false}
                    style={{
                      objectPosition: position,
                      transformOrigin: position,
                      transform: `scale(${(tile.imageScale ?? 105) / 100})`,
                    }}
                    className="h-full w-full object-cover opacity-45 transition-opacity group-hover:opacity-65"
                  />
                </div>
              )}
              <div aria-hidden="true" className="pointer-events-none absolute inset-0 -z-10 bg-gradient-to-t from-[#111219] via-[#111219]/40 to-transparent" />

              <ArrowUpRight size={16} aria-hidden="true" className="absolute right-4 top-4 text-[#d7ad8a]" />
              {badgeText && (
                <span className="mr-7 w-fit max-w-full rounded border border-[#caa07d]/25 bg-[#111219]/85 px-1.5 py-0.5 text-xs font-medium text-[#e0bfa5]">
                  {badgeText}
                </span>
              )}
              <div>
                <h3 className="text-base font-bold leading-tight text-[#fcf4ec] group-hover:text-[#e8bd98]">{tile.title}</h3>
                <p className="mt-1 line-clamp-2 text-xs leading-relaxed text-gray-300">{tile.description}</p>
              </div>
            </Link>
          );
        })}
      </div>
    </nav>
  );
}
