import type { PullsData } from '../../utils/api';
import { PullItemThumb } from './PullItemThumb';

type Props = { data: PullsData | null; bannerName: (id: string) => string };

export function BannerStats({ data, bannerName }: Props) {
  return (
    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
      {(data?.banners?.length ? data.banners.map((b) => b.id) : ['1', '2', '3', '4']).map(
        (bid) => {
          const s = data?.stats[bid] ?? null;
          if (!s) {
            return (
              <div key={bid} className="glass-panel p-5 opacity-60">
                <h4 className="font-semibold text-ivory mb-2">{bannerName(bid)}</h4>
                <p className="text-gray-500 text-sm">Нет данных — импортируй историю</p>
              </div>
            );
          }
          return (
            <div key={bid} className="glass-panel p-5">
              <div className="flex items-center justify-between gap-2 mb-3">
                <h4 className="font-bold text-ivory">{bannerName(bid)}</h4>
                <span className="text-[11px] font-mono text-gray-400">
                  До 5★: {Math.max(0, 80 - s.currentPity)}
                </span>
              </div>

              {/* Прогресс-бар текущего пити до 80 */}
              <div className="h-2 rounded-full bg-black/50 border border-white/5 overflow-hidden mb-4">
                <div
                  style={{ width: `${Math.min(100, (s.currentPity / 80) * 100)}%` }}
                  className={`h-full rounded-full transition-all ${
                    s.currentPity >= 65
                      ? 'bg-gradient-to-r from-amber-400 to-rose-500'
                      : 'bg-gradient-to-r from-accent to-accent-light'
                  }`}
                />
              </div>

              <div className="grid grid-cols-2 gap-3 text-sm">
                <div>
                  <p className="text-gray-500 text-xs">Всего круток</p>
                  <p className="text-ivory font-bold text-xl tabular-nums">{s.total}</p>
                </div>
                <div>
                  <p className="text-gray-500 text-xs">Текущий pity</p>
                  <p
                    className={`font-bold text-xl tabular-nums ${
                      s.currentPity >= 66 ? 'text-amber-300' : 'text-ivory'
                    }`}
                  >
                    {s.currentPity} <span className="text-xs text-gray-500 font-normal">/ 80</span>
                  </p>
                </div>
                <div>
                  <p className="text-gray-500 text-xs">5★ получено</p>
                  <p className="text-amber-300 font-semibold tabular-nums">{s.fiveStars}</p>
                </div>
                <div>
                  <p className="text-gray-500 text-xs">Средний pity на 5★</p>
                  <p className="text-ivory font-semibold tabular-nums">
                    {s.avgPityAtFive || '—'}
                  </p>
                </div>
                <div>
                  <p className="text-gray-500 text-xs">4★ дропов</p>
                  <p className="text-purple-400 font-semibold tabular-nums">{s.fourStars}</p>
                </div>
                <div>
                  <p className="text-gray-500 text-xs">Последняя 5★</p>
                  {s.lastFiveName ? (
                    <span className="flex items-center gap-2 mt-1 min-w-0">
                      <PullItemThumb bannerId={bid} name={s.lastFiveName} rarity={5} size="sm" />
                      <span className="text-ivory font-semibold text-xs truncate">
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
