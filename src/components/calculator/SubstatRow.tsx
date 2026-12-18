import { useRef, useState, type KeyboardEvent } from 'react';
import {
  SUBSTATS,
  SUBSTAT_MAP,
  getRollIndex,
  type SlotBreakdown,
  type SubstatSlot,
} from '../../utils/echoScore';
import { StatSelect, type StatOption } from './StatSelect';

interface Props {
  idx: number;
  slot: SubstatSlot;
  allSlots: SubstatSlot[];
  breakdown: SlotBreakdown;
  weights: Record<string, number>;
  onChangeStat: (idx: number, nextStatId: string) => void;
  onChangeValue: (idx: number, nextVal: number) => void;
}

const RELEVANCE_STYLE = {
  key: 'border-[rgb(var(--rim)/40%)] bg-[rgb(var(--rim)/12%)] text-[#e8bd98]',
  useful: 'border-emerald-400/35 bg-emerald-500/12 text-emerald-300',
  filler: 'border-glass-border bg-white/[0.04] text-gray-400',
};

export function SubstatRow({
  idx,
  slot,
  allSlots,
  breakdown,
  weights,
  onChangeStat,
  onChangeValue,
}: Props) {
  const def = SUBSTAT_MAP.get(slot.statId) ?? SUBSTATS[0];
  const rollIdx = getRollIndex(def.id, slot.value);
  const maxRollIdx = def.rolls.length - 1;
  const midRollIdx = Math.floor(maxRollIdx / 2);
  const currentRoll = def.rolls[rollIdx];

  const [draft, setDraft] = useState<string | null>(null);
  const cancelOnBlurRef = useRef(false);

  const commitDraft = () => {
    if (draft === null) return;
    const cleaned = draft.trim().replace(/%$/, '').trim().replace(',', '.');
    if (cleaned === '') {
      setDraft(null);
      return;
    }
    const parsed = Number(cleaned);
    if (!Number.isFinite(parsed)) {
      setDraft(null);
      return;
    }
    if (draft.trim() !== String(currentRoll)) {
      onChangeValue(idx, parsed);
    }
    setDraft(null);
  };

  const handleKeyDown = (e: KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'Enter') {
      e.preventDefault();
      commitDraft();
      return;
    }
    if (e.key === 'Escape') {
      e.preventDefault();
      cancelOnBlurRef.current = true;
      setDraft(null);
      e.currentTarget.blur();
      return;
    }
    if (e.key === 'ArrowUp' || e.key === 'ArrowDown') {
      e.preventDefault();
      const delta = e.key === 'ArrowUp' ? 1 : -1;
      const nextIdx = Math.min(maxRollIdx, Math.max(0, rollIdx + delta));
      setDraft(null);
      if (nextIdx !== rollIdx) {
        onChangeValue(idx, def.rolls[nextIdx]);
      }
    }
  };

  // Показываем все 13 сабстатов в каждом слоте; выбор уже занятого стата меняет строки местами
  const options: StatOption[] = SUBSTATS.map((s) => {
    const w = weights[s.id] ?? 0.15;
    const usedInIdx = allSlots.findIndex((other, i) => i !== idx && other.statId === s.id);
    return {
      value: s.id,
      label: s.label,
      hint: usedInIdx !== -1 ? `↔ слот ${usedInIdx + 1}` : undefined,
      tag: w >= 1.1 ? 'Ключ' : w >= 0.55 ? 'Полезно' : undefined,
      tagTone: w >= 1.1 ? 'best' : 'useful',
    };
  });

  const quickTiers = [
    { label: 'Мин', targetIdx: 0 },
    { label: 'Ср', targetIdx: midRollIdx },
    { label: 'Топ', targetIdx: maxRollIdx },
  ];

  return (
    <div className="p-3.5 rounded-2xl bg-bg-secondary/75 border border-glass-border space-y-2.5">
      <div className="grid grid-cols-1 sm:grid-cols-[minmax(190px,225px),1fr,auto] gap-3 items-center">
        <StatSelect
          compact
          ariaLabel={`Сабстат ${idx + 1}`}
          value={slot.statId}
          options={options}
          onChange={(id) => {
            setDraft(null);
            onChangeStat(idx, id);
          }}
        />

        <div className="min-w-0 flex items-center gap-2.5">
          <input
            type="range"
            aria-label={`Ролл ${def.label}`}
            min={0}
            max={maxRollIdx}
            step={1}
            value={rollIdx}
            onChange={(e) => {
              setDraft(null);
              onChangeValue(idx, def.rolls[Number(e.target.value)]);
            }}
            className="w-full"
          />
          <div
            className="flex items-center shrink-0 w-[4.1rem] rounded-lg border border-white/15 bg-white/[0.04] hover:border-[rgb(var(--rim)/45%)] focus-within:border-[rgb(var(--rim)/80%)] focus-within:bg-white/[0.07] transition-colors px-2 py-1"
            title="Можно ввести значение вручную (поддерживаются . и ,)"
          >
            <input
              type="text"
              inputMode="decimal"
              aria-label={`Значение ${def.label}`}
              value={draft ?? String(currentRoll)}
              onFocus={() => {
                cancelOnBlurRef.current = false;
                setDraft(String(currentRoll));
              }}
              onChange={(e) => setDraft(e.target.value)}
              onBlur={() => {
                if (cancelOnBlurRef.current) {
                  cancelOnBlurRef.current = false;
                  return;
                }
                commitDraft();
              }}
              onKeyDown={handleKeyDown}
              className="w-full min-w-0 bg-transparent font-mono text-sm font-bold text-ivory tabular-nums text-right focus:outline-none"
            />
            {def.unit === '%' && (
              <span className="font-mono text-xs font-semibold text-gray-400 select-none pl-0.5 shrink-0">
                %
              </span>
            )}
          </div>
        </div>

        <div className="flex items-center justify-between sm:justify-end gap-2">
          <span
            className={`px-2 py-0.5 rounded-full border text-[11px] font-bold tabular-nums shrink-0 ${RELEVANCE_STYLE[breakdown.relevance]}`}
            title="Вклад сабстата в оценку Эхо"
          >
            +{breakdown.contribution} б.
          </span>
        </div>
      </div>

      <div>
        <div className="mb-1 flex justify-between text-[11px] text-gray-300">
          <span>Сила ролла</span><span className="font-semibold tabular-nums text-ivory">{breakdown.capPercent}% от максимума</span>
        </div>
        <meter aria-label={`Сила ролла: ${def.label}`} min={0} max={100} value={breakdown.capPercent}
          className="w-full h-2 block accent-[rgb(var(--rim))]" />
      </div>
      <div className="flex flex-wrap items-center justify-between gap-2 text-[11px] pt-1 border-t border-white/[0.05]">
        <div className="flex items-center gap-2 text-gray-400">
          <span
            className={
              breakdown.rollTier === 'max'
                ? 'text-[#e8bd98] font-semibold'
                : breakdown.rollTier === 'high'
                ? 'text-emerald-300 font-medium'
                : ''
            }
          >
            {breakdown.rollLabel} ({rollIdx + 1}/{def.rolls.length})
          </span>
          <span aria-hidden="true">·</span>
          <span>
            {breakdown.relevance === 'key'
              ? 'Ключевой для героя'
              : breakdown.relevance === 'useful'
              ? 'Полезный доп. стат'
              : 'Мало пользы герою'}
          </span>
        </div>

        <div className="flex items-center gap-1">
          {quickTiers.map((tier) => {
            const active = rollIdx === tier.targetIdx;
            return (
              <button
                key={tier.label}
                type="button"
                onClick={() => {
                  setDraft(null);
                  onChangeValue(idx, def.rolls[tier.targetIdx]);
                }}
                className={`px-2 py-0.5 rounded-md text-[10px] font-bold transition-colors focus-ring ${
                  active
                    ? 'bg-ivory text-bg'
                    : 'bg-white/[0.04] text-gray-400 hover:text-ivory'
                }`}
              >
                {tier.label}
              </button>
            );
          })}
        </div>
      </div>
    </div>
  );
}
