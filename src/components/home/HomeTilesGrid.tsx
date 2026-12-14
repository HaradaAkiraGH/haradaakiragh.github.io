import { Link } from 'react-router-dom';
import type { HomeTileItem } from '../../utils/adminStorage';
import { ArchiveTile } from './ArchiveTile';
import { StellarMark } from '../ui/StellarMark';

interface Props {
  tiles: HomeTileItem[];
  characterCount: number;
  totalPulls?: number;
  mapPercent: number;
}

export function HomeTilesGrid({ tiles, characterCount, totalPulls, mapPercent }: Props) {
  const badges: Record<string, { presets: string[]; replacement: string }> = {
    'tile-characters': { presets: ['61 героев', 'Героев: 61'], replacement: `Героев: ${characterCount}` },
    'tile-pulls': { presets: ['Трекер', '50/50'], replacement: totalPulls == null ? '50/50' : `Круток: ${totalPulls}` },
    'tile-map': { presets: ['Собрано 0%'], replacement: `Собрано ${mapPercent}%` },
  };

  return (
    <nav aria-labelledby="home-tools-heading" className="home-archive">
      <h2 id="home-tools-heading" className="flex items-center gap-2.5 text-xl font-bold">
        <span className="text-[#efbb8c]"><StellarMark size={17} /></span>
        Разделы архива
      </h2>
      <div className="archive-grid">
        {tiles.map((tile, index) => {
          const badge = badges[tile.id];
          return (
            <Link key={tile.id} to={tile.path || '/characters'}
              style={{ animationDelay: `${Math.min(index, 5) * 18}ms` }}
              className="focus-ring min-w-0 rounded-[22px]">
              <ArchiveTile tile={tile} badge={badge?.presets.includes(tile.badge) ? badge.replacement : tile.badge} />
            </Link>
          );
        })}
      </div>
    </nav>
  );
}
