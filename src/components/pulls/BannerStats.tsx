import { useMemo } from 'react';
import { fourStarStreaks } from '../../utils/pullAnalytics';
import type { PullsData } from '../../utils/api';
import { PullItemThumb } from './PullItemThumb';

type Props = { ids: string[]; data: PullsData | null; bannerName: (id: string) => string };

export function BannerStats({ ids, data, bannerName }: Props) {
  const streaks = useMemo(() => fourStarStreaks(data?.pulls ?? []), [data]);
  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 [&>:only-child]:col-span-full">
      {ids.map(
        (bid) => {
          const s = data?.stats[bid] ?? null;
          const four = streaks.get(bid);
          const standardLimit = ['1', '2', '3', '4'].includes(bid);
          if (!s) {
            return (
              <div key={bid} className="rounded-2xl bg-white/[.025] border border-white/10 p-4">
                <h4 className="font-semibold text-ivory mb-2">{bannerName(bid)}</h4>
                <p className="text-gray-300 text-sm">Нет данных — импортируй историю</p>
              </div>
            );
          }
          return (
            <div key={bid} className="rounded-2xl bg-white/[.035] border border-white/10 p-4">
              <div className="flex items-center justify-between gap-2 mb-3">
                <h4 className="font-bold text-ivory">{bannerName(bid)}</h4>
                <span className="text-[11px] shrink-0 text-gray-300">
                  {standardLimit ? `До гаранта 5★: ${Math.max(0, 80 - s.currentPity)}` : 'Особый баннер'}
                </span>
              </div>

              {/* Прогресс-бар текущего пити до 80 */}
              {standardLimit && <div className="h-2 rounded-full bg-black/50 border border-white/5 overflow-hidden mb-4">
                <div
                  style={{ width: `${Math.min(100, (s.currentPity / 80) * 100)}%` }}
                  className="h-full rounded-full bg-[#efb47e] transition-all"
                />
              </div>}
              {standardLimit && <p className="text-xs mb-3 text-gray-300">{s.currentPity < 65 ? `До ориентира 65+: ${65 - s.currentPity}` : 'Ориентир 65+ достигнут'}. Это не гарантия выпадения.</p>}

              <div className="grid grid-cols-2 gap-3 text-sm">
                <div>
                  <p className="text-gray-300 text-xs">Всего круток</p>
                  <p className="text-ivory font-bold text-xl tabular-nums">{s.total}</p>
                </div>
                <div>
                  <p className="text-gray-300 text-xs">Текущий пити</p>
                  <p
                    className={`font-bold text-xl tabular-nums ${
                      standardLimit && s.currentPity >= 65 ? 'text-[#efbd93]' : 'text-ivory'
                    }`}
                  >
                    {s.currentPity} {standardLimit && <span className="text-xs text-gray-300 font-normal">/ 80</span>}
                  </p>
                </div>
                <div>
                  <p className="text-gray-300 text-xs">5★ получено</p>
                  <p className="text-[#efbd93] font-semibold tabular-nums">{s.fiveStars}</p>
                </div>
                <div>
                  <p className="text-gray-300 text-xs">Средний пити на 5★</p>
                  <p className="text-ivory font-semibold tabular-nums">
                    {s.avgPityAtFive || '—'}
                  </p>
                </div>
                <div>
                  <p className="text-gray-300 text-xs">Круток после 4★ или выше</p>
                  <p className="text-ivory font-bold tabular-nums">{four ? `${four.exact ? '' : '≥ '}${four.count}` : '—'}</p>
                </div>
                <div>
                  <p className="text-gray-300 text-xs">4★ получено</p>
                  <p className="text-gray-200 font-semibold tabular-nums">{s.fourStars}</p>
                </div>
                <div>
                  <p className="text-gray-300 text-xs">Последняя 5★</p>
                  {s.lastFiveName ? (
                    <span className="flex items-center gap-2 mt-1 min-w-0">
                      <PullItemThumb bannerId={bid} name={s.lastFiveName} rarity={5} size="sm" />
                      <span className="text-ivory font-semibold text-xs break-words">
                        {s.lastFiveName}
                      </span>
                    </span>
                  ) : (
                    <p className="text-ivory">—</p>
                  )}
                </div>
              </div>
            </div>
          );
        },
      )}
    </div>
  );
}
