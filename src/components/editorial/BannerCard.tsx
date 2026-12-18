import { Link } from 'react-router-dom';
import { CalendarDays, Clock } from 'lucide-react';
import { countdownParts, useNow } from '../../utils/countdown';
import { getCharacterById } from '../../data/characters';
import type { NewsItem } from '../../data/news';
import { ImagePlaceholder } from '../ui/ImagePlaceholder';

function BannerCountdown({ date }: { date: Date }) {
  const { d, h, m, s } = countdownParts(date.getTime() - useNow());
  return <>{d} д {h}:{m}:{s}</>;
}
export function BannerCard({ banner, ended }: { banner: NewsItem; ended: boolean }) {
  const end = new Date(banner.dateEnd!);

  const characters = banner.characters?.map(getCharacterById);

  return (
    <article className="editorial-card relative overflow-hidden flex flex-col">
      {characters?.[0] && (
        <ImagePlaceholder
          id={characters[0].id}
          initials={characters[0].name.slice(0, 2)}
          element={characters[0].element}
          variant="card"
          className="absolute right-0 top-0 h-32 w-32 sm:h-36 sm:w-36 opacity-85 [mask-image:radial-gradient(ellipse_at_75%_25%,black_22%,transparent_73%)]"
        />
      )}
      <div className="relative flex flex-col flex-1">
        <h3 className="text-xl font-bold tracking-tight pr-20">{banner.title}</h3>
        <p className="text-sm text-gray-200 mt-1 min-h-12 pr-24">{banner.subtitle}</p>
        <div className="mt-4 relative flex flex-wrap items-center gap-2 text-xs text-gray-200">
          {ended ? <CalendarDays size={15} /> : <Clock size={15} />}
          {ended ? 'Завершён' : 'До окончания'}
          <time dateTime={banner.dateEnd} className="font-semibold tabular-nums text-accent-light" title={end.toLocaleString('ru-RU') + ' (местное время)'}>
            {ended ? end.toLocaleDateString('ru-RU', { day: 'numeric', month: 'long', year: 'numeric' }) : <BannerCountdown date={end} />}
          </time>
        </div>
        <ul className="mt-4 pt-3 border-t border-white/10 space-y-1.5 list-disc pl-4 marker:text-accent">
          {banner.highlights.map(hint => <li key={hint} className="text-sm text-gray-300">{hint}</li>)}
        </ul>
        <div className="flex flex-wrap gap-2 mt-auto pt-4">
          {characters?.map(c => c && (
            <Link key={c.id} to={`/characters/${c.id}`} className="filter-pill focus-ring">
              <ImagePlaceholder id={c.id} initials={c.name.slice(0, 2)} element={c.element} variant="icon" className="rounded-full" />
              {c.name}
            </Link>
          ))}
        </div>
      </div>
    </article>
  );
}
