import { ATTACK_TYPES } from '../../utils/echoDamageScenario';
import { ArrowLeftRight, RefreshCw, Scale, X } from 'lucide-react';
import type { Character } from '../../data/types';
import type { EchoComparison, EchoSnapshot } from '../../utils/echoCompare';
import {
  COST_FIXED_STAT,
  SUBSTAT_MAP,
  formatMainStatLabel,
  type EchoEvaluation,
} from '../../utils/echoScore';

interface Props {
  character: Character;
  past: EchoSnapshot;
  next: EchoSnapshot;
  comparison: EchoComparison;
  identical: boolean;
  onSwap: () => void;
  onUpdatePast: () => void;
  onClear: () => void;
}

function formatSigned(val: number, unit: string): string {
  const sign = val > 0 ? '+' : '';
  return `${sign}${val}${unit}`;
}

function EchoSideCard({
  tag,
  snapshot,
  evalData,
  element,
  highlight,
}: {
  tag: string;
  snapshot: EchoSnapshot;
  evalData: EchoEvaluation;
  element: string;
  highlight?: boolean;
}) {
  return (
    <div
      className={`p-4 rounded-2xl border space-y-3 transition-colors ${
        highlight
          ? 'border-emerald-400/45 bg-emerald-500/[0.06]'
          : 'border-glass-border bg-bg-secondary/85'
      }`}
    >
      <div className="flex items-start justify-between gap-2">
        <div className="min-w-0">
          <div className="flex flex-wrap items-center gap-1.5">
            <span className="text-[10px] font-bold uppercase tracking-wider text-gray-400">
              {tag}
            </span>
            <span
              className={`px-1.5 py-0.5 rounded text-[9px] font-bold leading-none ${
                evalData.mainVerdict.tier === 'optimal'
                  ? 'bg-emerald-500/15 text-emerald-300'
                  : evalData.mainVerdict.tier === 'acceptable'
                  ? 'bg-[rgb(var(--rim)/15%)] text-[#e8bd98]'
                  : 'bg-rose-500/15 text-rose-300'
              }`}
            >
              {evalData.mainVerdict.tier === 'optimal'
                ? 'BiS'
                : evalData.mainVerdict.tier === 'acceptable'
                ? 'Ок'
                : 'Мимо'}
            </span>
          </div>
          <p className="text-xs font-semibold text-ivory mt-1 leading-snug">
            {snapshot.setName && <span>{snapshot.setName} · </span>}Cost {snapshot.cost} · {formatMainStatLabel(snapshot.mainStat, element)}{' '}
            <span className="text-gray-400 font-normal">({COST_FIXED_STAT[snapshot.cost]})</span>
          </p>
        </div>
        <span className={`px-2 py-0.5 rounded-lg border text-xs font-black shrink-0 ${evalData.color}`}>
          {evalData.grade}
        </span>
      </div>

      <div className="grid grid-cols-2 gap-2 text-center">
        <div className="p-2 rounded-xl bg-black/25 border border-white/[0.06]">
          <span className="text-[10px] text-gray-400 uppercase block">Echo Score</span>
          <strong className="text-base font-bold text-ivory tabular-nums">{evalData.score} pt</strong>
        </div>
        <div className="p-2 rounded-xl bg-black/25 border border-white/[0.06]">
          <span className="text-[10px] text-gray-400 uppercase block">Crit Value</span>
          <strong className="text-base font-bold text-[#e8bd98] tabular-nums">{evalData.cv}%</strong>
        </div>
      </div>

      <ul className="space-y-1.5 pt-1 border-t border-white/[0.06]">
        {evalData.slots.map((sl, i) => {
          const def = SUBSTAT_MAP.get(sl.statId);
          return (
            <li key={`${sl.statId}-${i}`} className="flex items-center justify-between gap-2 text-[11px]">
              <span
                className={`leading-snug ${
                  sl.relevance === 'key'
                    ? 'text-gray-100 font-medium'
                    : sl.relevance === 'useful'
                    ? 'text-emerald-300/90'
                    : 'text-gray-400'
                }`}
              >
                {def?.label ?? sl.statId}
              </span>
              <span className="font-mono font-semibold text-ivory tabular-nums shrink-0">
                {sl.value}
                {def?.unit ?? ''}
              </span>
            </li>
          );
        })}
      </ul>
    </div>
  );
}

export function EchoComparePanel({
  character,
  past,
  next,
  comparison,
  identical,
  onSwap,
  onUpdatePast,
  onClear,
}: Props) {
  const { pastEval, nextEval, scoreDiff, cvDiff, winner, statDeltas } = comparison;

  const verdictPill =
    winner === 'next'
      ? {
          text: `Новое лучше (${formatSigned(scoreDiff, ' pt')})`,
          cls: 'border-emerald-400/45 bg-emerald-500/15 text-emerald-200',
        }
      : winner === 'past'
      ? {
          text: `Прошлое лучше (${formatSigned(scoreDiff, ' pt')})`,
          cls: 'border-rose-400/40 bg-rose-500/15 text-rose-200',
        }
      : {
          text: identical ? 'Статы совпадают' : 'Ничья (0 pt)',
          cls: 'border-glass-border bg-white/[0.05] text-gray-200',
        };

  return (
    <section className="glass-panel p-5 sm:p-6 space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap items-center gap-2 min-w-0">
          <span className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-[#e0b892]">
            <Scale size={14} aria-hidden="true" /> Сравнение Эхо · {character.name}
          </span>
          <span className={`px-2.5 py-0.5 rounded-full border text-[11px] font-bold tabular-nums ${verdictPill.cls}`}>
            {verdictPill.text}
          </span>
          {Math.abs(cvDiff) >= 0.05 && (
            <span className="px-2 py-0.5 rounded-full border border-glass-border bg-bg-secondary text-[11px] font-semibold text-[#e8bd98] tabular-nums">
              CV {formatSigned(cvDiff, '%')}
            </span>
          )}
        </div>

        <div className="flex flex-wrap items-center gap-1.5">
          <button
            type="button"
            onClick={onSwap}
            title="Поменять прошлое и новое Эхо местами"
            className="px-2.5 py-1 rounded-full border border-glass-border bg-white/[0.04] hover:border-[rgb(var(--rim)/40%)] text-[11px] font-semibold text-gray-200 hover:text-ivory inline-flex items-center gap-1 transition-colors focus-ring"
          >
            <ArrowLeftRight size={12} /> Местами
          </button>
          {!identical && (
            <button
              type="button"
              onClick={onUpdatePast}
              title="Заменить «Прошлое» текущим Эхо из редактора"
              className="px-2.5 py-1 rounded-full border border-glass-border bg-white/[0.04] hover:border-[rgb(var(--rim)/40%)] text-[11px] font-semibold text-gray-300 hover:text-ivory inline-flex items-center gap-1 transition-colors focus-ring"
            >
              <RefreshCw size={11} /> Обновить прошлое
            </button>
          )}
          <button
            type="button"
            onClick={onClear}
            aria-label="Закрыть сравнение Эхо"
            title="Убрать блок сравнения"
            className="p-1.5 rounded-full border border-glass-border text-gray-400 hover:text-ivory hover:border-white/25 transition-colors focus-ring"
          >
            <X size={13} />
          </button>
        </div>
      </div>

      <div className="rounded-2xl border border-white/10 bg-white/[0.03] p-3 text-xs">
        <dl className="grid grid-cols-2 gap-3 sm:grid-cols-4">
          {[['Итоговый балл', formatSigned(scoreDiff, '')], ['Вклад сабстатов', formatSigned(comparison.effectiveDiff, '')],
            ['CV', formatSigned(cvDiff, '%')], ['Средний удар', comparison.damageScenario ? formatSigned(comparison.damageScenario.percent, '%') : 'Не рассчитан']].map(([label, value]) =>
            <div key={label}><dt className="text-gray-300">{label}</dt><dd className="mt-1 font-bold tabular-nums">{value}</dd></div>)}
        </dl>
        <p className="mt-3 text-gray-400">{comparison.damageScenario
          ? `Модель: ${ATTACK_TYPES[comparison.damageScenario.attack].toLowerCase()}, одно Эхо, базовая АТК 900, КШ 5%, КУ 150%. Без оружия, союзников и бонусов комплекта.`
          : 'АТК-модель не оценивает лечение и умения со скейлом от HP или защиты.'}</p>
      </div>
      <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
        <EchoSideCard
          tag="Прошлое Эхо"
          snapshot={past}
          evalData={pastEval}
          element={character.element}
          highlight={winner === 'past'}
        />
        <EchoSideCard
          tag="Новое Эхо (в редакторе)"
          snapshot={next}
          evalData={nextEval}
          element={character.element}
          highlight={winner === 'next'}
        />
      </div>

      <div className="pt-2 border-t border-white/10">
        {statDeltas.length === 0 ? (
          <p className="text-xs text-gray-400 leading-relaxed">
            {identical
              ? 'Прошлое Эхо зафиксировано. Измени параметры в редакторе выше или нажми на другое Эхо на полке, чтобы увидеть разницу с новым.'
              : 'Разницы по значениям сабстатов нет.'}
          </p>
        ) : (
          <div className="flex flex-wrap items-center gap-1.5">
            <span className="ui-label uppercase mr-1">Разница по сабстатам:</span>
            {statDeltas.map((d) => {
              const positive = d.diff > 0;
              return (
                <span
                  key={d.statId}
                  className={`px-2.5 py-0.5 rounded-full border text-[11px] font-semibold tabular-nums ${
                    positive
                      ? 'border-emerald-400/35 bg-emerald-500/12 text-emerald-200'
                      : 'border-rose-400/35 bg-rose-500/12 text-rose-200'
                  }`}
                >
                  {d.label}: {formatSigned(d.diff, d.unit)}
                </span>
              );
            })}
          </div>
        )}
      </div>
    </section>
  );
}
