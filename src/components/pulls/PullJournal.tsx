import { useState } from 'react';
import { Link } from 'react-router-dom';
import { Star } from 'lucide-react';
import type { PullEntry } from '../../utils/api';
import { RARITY_COLORS } from '../../utils/pullAnalytics';
import { matchCharacter, matchWeapon } from '../../utils/pullMatch';
import { PullItemThumb } from './PullItemThumb';

interface Props {
  filteredPulls: PullEntry[];
  rarityFilter: 'all' | 4 | 5;
  setRarityFilter: (value: 'all' | 4 | 5) => void;
  bannerName: (id: string) => string;
}
export function PullJournal({ filteredPulls, rarityFilter, setRarityFilter, bannerName }: Props) {
  const [limit, setLimit] = useState(100);
  return (
    <div className="space-y-4 pt-4 border-t border-white/10">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <h3 className="text-lg font-bold text-ivory flex items-center gap-2">
                <Star size={18} className="text-[#efbd93]" /> Журнал круток ({filteredPulls.length})
              </h3>
              <div className="flex gap-2">
                {(['all', 5, 4] as const).map((r) => (
                  <button
                    key={String(r)}
                    type="button"
                    onClick={() => setRarityFilter(r)}
                    aria-pressed={rarityFilter === r}
                    className="filter-pill focus-ring"
                  >
                    {r === 'all' ? 'Все' : `${r}★`}
                  </button>
                ))}
              </div>
            </div>
            {!filteredPulls.length && <p className="text-sm text-gray-300">По этим фильтрам круток нет.</p>}

            <div className="space-y-1.5 max-h-[460px] overflow-y-auto pr-1">
              {filteredPulls.slice(0, limit).map((p) => {
                const c = matchCharacter(p.name);
                const w = !c ? matchWeapon(p.name, p.bannerId, p.rarity) : undefined;
                return (
                  <div
                    key={p.id}
                    className={`grid grid-cols-[auto_1fr_auto] sm:flex items-center gap-x-2 gap-y-1 py-2 px-3 rounded-xl border transition-colors ${
                      p.rarity === 5
                        ? 'bg-accent/10 border-accent/25'
                        : p.rarity === 4
                        ? 'bg-white/[0.05] border-white/10'
                        : 'bg-white/[0.02] border-transparent hover:bg-glass-hover'
                    }`}
                  >
                    <PullItemThumb bannerId={p.bannerId} name={p.name} rarity={p.rarity} size="sm" />

                    <span className="text-xs text-gray-300 font-mono sm:w-11 shrink-0">
                      #{p.pullNumber}
                    </span>

                    <span
                      className={`text-xs font-bold w-14 shrink-0 ${RARITY_COLORS[p.rarity]}`}
                    >
                      {'★'.repeat(p.rarity)}
                    </span>

                    <div className="col-span-2 flex-1 min-w-0">
                      {c ? (
                        <Link
                          to={`/characters/${c.id}`}
                          className="text-sm font-bold text-ivory hover:text-accent block"
                        >
                          {p.name}
                        </Link>
                      ) : (
                        <span className="text-sm font-medium text-ivory block">
                          {p.name}
                        </span>
                      )}
                      <span className="text-[10px] text-gray-300">
                        {c ? `Резонатор · ${c.element}` : w ? `Оружие · ${w.label}` : 'Предмет'}
                      </span>
                    </div>

                    <span className="text-xs text-gray-300 max-w-[28%] hidden sm:inline">
                      {bannerName(p.bannerId)}
                    </span>
                    <span className="text-xs text-gray-300 shrink-0 tabular-nums">
                      {new Date(p.time).toLocaleDateString('ru-RU')}
                    </span>
                  </div>
                );
              })}
            </div>
            {limit < filteredPulls.length && <button type="button" className="ui-secondary focus-ring text-xs"
              onClick={() => setLimit(n => n + 100)}>Показать ещё {Math.min(100, filteredPulls.length - limit)}</button>}
          </div>
  );
}
