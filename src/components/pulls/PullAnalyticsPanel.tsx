import { Link } from 'react-router-dom';
import { Sparkles, TrendingUp, Trophy } from 'lucide-react';
import { matchCharacter } from '../../utils/pullMatch';
import type { PullAnalytics } from '../../utils/pullAnalytics';
import { PullItemThumb } from './PullItemThumb';

/* Определение цвета пити-бейджа: 1–40 зелёный, 41–65 золотой, 66+ красный */
const getPityBadgeStyle = (pity: number) => {
  if (pity <= 40) {
    return {
      cls: 'bg-emerald-500/20 text-emerald-300 border-emerald-400/50 shadow-[0_0_12px_rgba(16,185,129,0.25)]',
      tag: 'Ранняя',
    };
  }
  if (pity <= 65) {
    return {
      cls: 'bg-amber-500/20 text-amber-200 border-amber-400/50',
      tag: 'Норма',
    };
  }
  return {
    cls: 'bg-rose-500/20 text-rose-300 border-rose-400/50',
    tag: 'Софт-пити',
  };
};

type Props = { luckAnalytics: PullAnalytics; bannerName: (id: string) => string };

export function PullAnalyticsPanel({ luckAnalytics, bannerName }: Props) {
  return (
    <div className="glass-panel p-5 sm:p-6 space-y-5 solaris-crest">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <div className="w-11 h-11 rounded-2xl bg-accent/15 border border-accent/35 flex items-center justify-center text-accent-light">
            <Trophy size={22} />
          </div>
          <div>
            <h3 className="text-lg font-extrabold text-white flex items-center gap-2">
              <span>Аналитика удачи аккаунта</span>
            </h3>
            <p className="text-xs text-gray-400">
              Автоматический расчёт 50/50, среднего пити и созвездий S0–S6
            </p>
          </div>
        </div>

        <div className={`px-4 py-2 rounded-2xl border flex items-center gap-2.5 ${luckAnalytics.luckColor}`}>
          <Sparkles size={16} />
          <div>
            <span className="text-xs font-black uppercase tracking-wider block">
              Ранг удачи: {luckAnalytics.luckGrade}
            </span>
            <span className="text-[11px] opacity-85 block">{luckAnalytics.luckTitle}</span>
          </div>
        </div>
      </div>

      {/* 4 сводные метрики удачи */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3.5">
        <div className="p-4 rounded-2xl bg-white/[0.03] border border-white/10">
          <p className="text-[11px] text-gray-400 uppercase font-bold">Всего круток</p>
          <p className="text-2xl font-black text-white mt-1 tabular-nums">
            {luckAnalytics.totalPulls}
          </p>
          <p className="text-[11px] text-accent-light mt-0.5">
            {(luckAnalytics.totalPulls * 160).toLocaleString('ru-RU')} астрита
          </p>
        </div>

        <div className="p-4 rounded-2xl bg-white/[0.03] border border-white/10">
          <p className="text-[11px] text-gray-400 uppercase font-bold">Средний пити 5★</p>
          <p className="text-2xl font-black text-amber-300 mt-1 tabular-nums">
            {luckAnalytics.avgPity || '—'}
          </p>
          <p className="text-[11px] text-gray-400 mt-0.5">
            Лучший дроп: {luckAnalytics.minPity ? `на ${luckAnalytics.minPity}-й` : '—'}
          </p>
        </div>

        <div className="p-4 rounded-2xl bg-white/[0.03] border border-white/10">
          <p className="text-[11px] text-gray-400 uppercase font-bold">Винрейт 50/50</p>
          <p className="text-2xl font-black text-emerald-300 mt-1 tabular-nums">
            {luckAnalytics.winRate5050 !== null ? `${luckAnalytics.winRate5050}%` : '—'}
          </p>
          <p className="text-[11px] text-gray-400 mt-0.5">
            Выиграно: {luckAnalytics.fiftyFiftyWins} из {luckAnalytics.fiftyFiftyTotal}
          </p>
        </div>

        <div className="p-4 rounded-2xl bg-white/[0.03] border border-white/10">
          <p className="text-[11px] text-gray-400 uppercase font-bold">Всего 5★ дропов</p>
          <p className="text-2xl font-black text-purple-300 mt-1 tabular-nums">
            {luckAnalytics.fiveStarCount}
          </p>
          <p className="text-[11px] text-gray-400 mt-0.5">
            Созвездия синхронизированы с профилем
          </p>
        </div>
      </div>

      {luckAnalytics.timeline.some((item) => item.bannerId === '1') && (
        <p className="text-sm text-ivory">
          Следующий ивентовый резонатор 5★: {luckAnalytics.guaranteedNext === null
            ? 'неизвестно' : luckAnalytics.guaranteedNext ? 'гарант' : '50/50'}
        </p>
      )}

      {/* Цветовая лента всех выбитых 5★ */}
      {luckAnalytics.timeline.length > 0 && (
        <div>
          <div className="flex items-center justify-between gap-2 mb-3">
            <p className="text-xs font-bold uppercase tracking-wider text-gray-300 flex items-center gap-1.5">
              <TrendingUp size={14} className="text-accent-light" />
              <span>Хронология выпавших 5★ (зелёный 1–40 · золотой 41–65 · алый 66+)</span>
            </p>
          </div>
          <div className="flex flex-wrap gap-2.5">
            {luckAnalytics.timeline.map((item) => {
              const ch = matchCharacter(item.name);
              const badge = getPityBadgeStyle(item.pity);
              return (
                <div
                  key={item.id}
                  className="flex items-center gap-2.5 p-2 pr-3 rounded-2xl bg-[#0b0d14]/80 border border-white/10 hover:border-accent/40 transition-all"
                >
                  <PullItemThumb bannerId={item.bannerId} name={item.name} rarity={5} size="md" />
                  <div className="min-w-0">
                    {ch ? (
                      <Link
                        to={`/characters/${ch.id}`}
                        className="text-xs font-extrabold text-white hover:text-accent-light block truncate max-w-[130px]"
                      >
                        {item.name}
                      </Link>
                    ) : (
                      <span className="text-xs font-extrabold text-white block truncate max-w-[130px]">
                        {item.name}
                      </span>
                    )}
                    <span className="text-[10px] text-gray-500 block truncate">
                      {bannerName(item.bannerId)}
                    </span>
                    <div className="flex items-center gap-1.5 mt-1">
                      <span
                        className={`px-2 py-0.5 rounded-md border text-[10px] font-black tabular-nums ${badge.cls}`}
                      >
                        #{item.pity}
                      </span>
                      {item.outcome === 'UNKNOWN' && (
                        <span className="text-xs text-gray-300">Нет данных</span>
                      )}
                      {item.outcome === 'WIN' && (
                        <span className="px-1.5 py-0.5 rounded bg-emerald-500/15 text-emerald-300 text-[9px] font-extrabold">
                          WIN 50/50
                        </span>
                      )}
                      {item.outcome === 'LOSE' && (
                        <span className="px-1.5 py-0.5 rounded bg-rose-500/15 text-rose-300 text-[9px] font-extrabold">
                          50/50 LOSE
                        </span>
                      )}
                      {item.outcome === 'GUARANTEED' && (
                        <span className="px-1.5 py-0.5 rounded bg-purple-500/20 text-purple-200 text-[9px] font-extrabold">
                          ГАРАНТ
                        </span>
                      )}
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
}
