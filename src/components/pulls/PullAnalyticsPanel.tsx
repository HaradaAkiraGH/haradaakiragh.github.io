import { Link } from 'react-router-dom';
import { Sparkles, TrendingUp, Trophy } from 'lucide-react';
import { matchCharacter } from '../../utils/pullMatch';
import type { PullAnalytics } from '../../utils/pullAnalytics';
import { PullItemThumb } from './PullItemThumb';

const outcomes = {
  GUARANTEED: { label: 'Гарант', color: 'text-[#efbd93]' },
  WIN: { label: 'Победа 50/50', color: 'text-emerald-300' },
  LOSE: { label: 'Проигрыш 50/50', color: 'text-rose-300' },
  UNKNOWN: { label: 'Нет данных', color: 'text-gray-300' },
};

type Props = { luckAnalytics: PullAnalytics; bannerName: (id: string) => string };

export function PullAnalyticsPanel({ luckAnalytics, bannerName }: Props) {
  return (
    <div className="glass-panel p-4 sm:p-6 space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <div className="w-11 h-11 shrink-0 rounded-2xl bg-accent/15 border border-accent/35 flex items-center justify-center text-accent-light">
            <Trophy size={22} />
          </div>
          <div>
            <h3 className="text-lg font-extrabold text-white flex items-center gap-2">
              <span>Удача аккаунта</span>
            </h3>
            <p className="text-xs text-gray-300">
              Гарантированные выпадения не влияют на 50/50.
            </p>
          </div>
        </div>

        <div className="px-4 py-2 rounded-2xl border border-white/10 bg-white/5 text-[#efbd93] flex items-center gap-2.5">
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
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 sm:gap-3">
        <div className="p-3 sm:p-4 rounded-2xl bg-white/[0.03] border border-white/10">
          <p className="text-[11px] text-gray-300 uppercase font-bold">Всего круток</p>
          <p className="text-2xl font-black text-white mt-1 tabular-nums">
            {luckAnalytics.totalPulls}
          </p>
          <p className="text-[11px] text-accent-light mt-0.5">
            {(luckAnalytics.totalPulls * 160).toLocaleString('ru-RU')} астрита
          </p>
        </div>

        <div className="p-3 sm:p-4 rounded-2xl bg-white/[0.03] border border-white/10">
          <p className="text-[11px] text-gray-300 uppercase font-bold">Средний пити 5★</p>
          <p className="text-2xl font-black text-[#efbd93] mt-1 tabular-nums">
            {luckAnalytics.avgPity || '—'}
          </p>
          <p className="text-[11px] text-gray-300 mt-0.5">
            Лучший дроп: {luckAnalytics.minPity ? `на ${luckAnalytics.minPity}-й` : '—'}
          </p>
        </div>

        <div className="p-3 sm:p-4 rounded-2xl bg-white/[0.03] border border-white/10">
          <p className="text-[11px] text-gray-300 uppercase font-bold">Винрейт 50/50</p>
          <p className="text-2xl font-black text-white mt-1 tabular-nums">
            {luckAnalytics.winRate5050 !== null ? `${luckAnalytics.winRate5050}%` : '—'}
          </p>
          <p className="text-[11px] text-gray-300 mt-0.5">
            Выиграно: {luckAnalytics.fiftyFiftyWins} из {luckAnalytics.fiftyFiftyTotal}
          </p>
        </div>

        <div className="p-3 sm:p-4 rounded-2xl bg-white/[0.03] border border-white/10">
          <p className="text-[11px] text-gray-300 uppercase font-bold">Выпало 5★</p>
          <p className="text-2xl font-black text-white mt-1 tabular-nums">
            {luckAnalytics.fiveStarCount}
          </p>
          <p className="text-[11px] text-gray-300 mt-0.5">
            Цепи S0–S6 в профиле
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
              <span>История 5★ · пити</span>
            </p>
          </div>
          <div className="flex flex-wrap gap-3 mb-3 text-xs">
            <span className="text-emerald-300">1–40</span>
            <span className="text-[#efbd93]">41–65</span>
            <span className="text-rose-300">66+</span>
          </div>
          <div className="grid gap-2 grid-cols-[repeat(auto-fit,minmax(min(100%,240px),1fr))]">
            {luckAnalytics.timeline.map((item) => {
              const ch = matchCharacter(item.name);
              const badge = item.outcome && outcomes[item.outcome];
              const pityColor = item.pity <= 40 ? 'text-emerald-300' : item.pity <= 65 ? 'text-[#efbd93]' : 'text-rose-300';
              return (
                <div
                  key={item.id}
                  className="flex items-center gap-2.5 p-2 pr-3 rounded-2xl bg-black/25 border border-white/10 hover:border-accent/40 transition-all"
                >
                  <PullItemThumb bannerId={item.bannerId} name={item.name} rarity={5} size="md" />
                  <div className="min-w-0">
                    {ch ? (
                      <Link
                        to={`/characters/${ch.id}`}
                        className="text-xs font-extrabold text-white hover:text-accent-light block"
                      >
                        {item.name}
                      </Link>
                    ) : (
                      <span className="text-xs font-extrabold text-white block">
                        {item.name}
                      </span>
                    )}
                    <span className="text-[11px] text-gray-300 block">
                      {bannerName(item.bannerId)}
                    </span>
                    <div className="flex items-center gap-1.5 mt-1 flex-wrap">
                      <span className={`text-xs font-bold ${pityColor}`}>#{item.pity}</span>
                      {badge && (
                        <span className={`liquid-pill rounded-full px-2 py-0.5 text-[11px] font-semibold ${badge.color}`}>
                          {badge.label}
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
