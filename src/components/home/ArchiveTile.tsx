import { ArrowUpRight, BookOpen, Calculator, Dices, Layers, Map, Trophy, Users, type LucideIcon } from 'lucide-react';
import type { HomeTileItem } from '../../utils/adminStorage';
import './archive.css';

const icons: Record<string, LucideIcon> = {
  '/characters': Users,
  '/pulls': Dices,
  '/bestiary': BookOpen,
  '/calculator': Calculator,
  '/map': Map,
  '/meta': Trophy,
};

export function ArchiveTile({ tile, badge = tile.badge }: { tile: HomeTileItem; badge?: string }) {
  const Icon = icons[tile.path] ?? Layers;
  const position = `${tile.imagePosX ?? 50}% ${tile.imagePosY ?? 50}%`;

  return (
    <div className="archive-tile">
      {tile.image && (
        <div className="archive-art">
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
            className="size-full object-cover"
          />
        </div>
      )}
      <span className="archive-badge"><Icon size={17} aria-hidden="true" />{badge}</span>
      <ArrowUpRight size={17} aria-hidden="true" className="archive-arrow" />
      <div className="archive-copy">
        <h3>{tile.title}</h3>
        <p>{tile.description}</p>
      </div>
    </div>
  );
}
