import { motion } from 'framer-motion';
import { pop, useMotionDisabled } from '../../utils/motion';
import { Award, Layers, Plus, Scale, Swords, Trash2, Check, AlertTriangle, ArrowUpRight } from 'lucide-react';
import type { Character } from '../../data/types';
import { getCharacterById } from '../../data/characters';
import {
  COST_FIXED_STAT,
  SUBSTAT_MAP,
  formatMainStatLabel,
  type DamagePrefill,
  type EchoEvaluation,
  type LoadoutSummary,
  type SavedEchoItem,
} from '../../utils/echoScore';
import { ImagePlaceholder } from '../ui/ImagePlaceholder';

interface Props {
  character: Character;
  echoCost: 4 | 3 | 1;
  mainStat: string;
  evaluation: EchoEvaluation;
  savedEchoes: SavedEchoItem[];
  loadoutItems: SavedEchoItem[];
  loadoutIds: string[];
  loadoutSummary: LoadoutSummary;
  hasPastEcho: boolean;
  pastEchoId?: string;
  onSaveEcho: () => void;
  onAddToLoadout: () => void;
  onPinPastEcho: () => void;
  onPinShelfAsPast: (item: SavedEchoItem) => void;
  onLoadEcho: (item: SavedEchoItem) => void;
  onToggleLoadout: (id: string) => void;
  onRemoveEcho: (id: string) => void;
  onApplyToDamage: (prefill: DamagePrefill) => void;
}

const MAIN_BADGE_TONE = {
  optimal: 'border-emerald-400/35 bg-emerald-500/12 text-emerald-300',
  acceptable: 'border-[rgb(var(--rim)/40%)] bg-[rgb(var(--rim)/12%)] text-[#e8bd98]',
  mismatch: 'border-rose-400/40 bg-rose-500/12 text-rose-300',
};

export function EchoVerdictPanel({
  character,
  echoCost,
  mainStat,
  evaluation,
  savedEchoes,
  loadoutItems,
  loadoutIds,
  loadoutSummary,
  hasPastEcho,
  pastEchoId,
  onSaveEcho,
  onAddToLoadout,
  onPinPastEcho,
  onPinShelfAsPast,
  onLoadEcho,
  onToggleLoadout,
  onRemoveEcho,
  onApplyToDamage,
}: Props) {
  const disabled = useMotionDisabled();
  const progressPct = Math.min(100, Math.round((evaluation.score / 54) * 100));

  return (
    <div className="space-y-4">
      <div className="glass-panel p-5 sm:p-6 text-center space-y-4">
        <div className="flex items-center gap-3 text-left">
          <ImagePlaceholder
            id={character.id}
            initials={character.name.slice(0, 2)}
            element={character.element}
            variant="icon"
            className="w-12 h-12 rounded-xl border border-glass-border object-cover object-top shrink-0"
          />
          <div className="min-w-0 flex-1">
            <div className="flex flex-wrap items-center justify-between gap-1.5">
              <p className="text-sm font-bold text-ivory truncate">{character.name}</p>
              <span
                className={`px-2 py-0.5 rounded-full border text-[10px] font-bold shrink-0 ${MAIN_BADGE_TONE[evaluation.mainVerdict.tier]}`}
                title={evaluation.mainVerdict.hint}
              >
                {evaluation.mainVerdict.label}
              </span>
            </div>
            <p className="text-xs text-gray-400 mt-0.5 leading-snug">
              Cost {echoCost} · {formatMainStatLabel(mainStat, character.element)}{' '}
              <span className="text-gray-400">({COST_FIXED_STAT[echoCost]})</span>
            </p>
          </div>
        </div>

        <div className={`py-4 px-5 rounded-2xl border transition-colors duration-200 ${evaluation.color}`}>
          <p className="text-[11px] font-bold uppercase tracking-widest opacity-80">Итоговый грейд</p>
          <p aria-live="polite" aria-atomic="true" className="font-display text-[42px] leading-tight font-extrabold tracking-[-.03em] my-1">
            <motion.span
              key={evaluation.grade}
              className="inline-block"
              initial={disabled ? false : { opacity: 0.5, scale: 0.82, y: 5 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              transition={pop}
            >
              {evaluation.grade}
            </motion.span>
          </p>
          <p className="text-xs font-semibold">{evaluation.title}</p>

          <div className="mt-3 space-y-1">
            <div className="h-1.5 rounded-full bg-black/35 overflow-hidden">
              <div
                className="h-full rounded-full bg-gradient-to-r from-[rgb(var(--rim))] to-ivory origin-left transition-transform duration-200"
                style={{ transform: `scaleX(${progressPct / 100})` }}
              />
            </div>
            <p className="text-[11px] text-gray-300">
              {evaluation.nextGradeLabel
                ? `До ранга ${evaluation.nextGradeLabel}: +${evaluation.pointsToNext} pt`
                : 'Достигнут максимальный ранг!'}
            </p>
          </div>
        </div>

        {evaluation.mainVerdict.tier === 'mismatch' && (
          <div className="p-2.5 rounded-xl border border-rose-400/35 bg-rose-500/10 text-left flex items-start gap-2 text-xs text-rose-200">
            <AlertTriangle size={14} className="shrink-0 mt-0.5 text-rose-300" />
            <span>
              Штраф за мейн-стат (×{evaluation.mainVerdict.factor}): {evaluation.mainVerdict.hint}
            </span>
          </div>
        )}

        {evaluation.mainVerdict.tier === 'acceptable' && (
          <div className="p-2.5 rounded-xl border border-[rgb(var(--rim)/30%)] bg-[rgb(var(--rim)/8%)] text-left text-[11px] text-[#f2d2b4] leading-snug">
            <strong>×{evaluation.mainVerdict.factor}</strong> · {evaluation.mainVerdict.hint}
          </div>
        )}

        <div className="grid grid-cols-2 gap-2.5 text-center">
          <div className="p-3 rounded-xl bg-bg-secondary/90 border border-glass-border">
            <span className="ui-label uppercase block">Echo Score</span>
            <strong className="text-xl font-bold text-ivory tabular-nums">
              {evaluation.score} pt
            </strong>
            <span className="block text-[10px] text-gray-400">Саб-статы: {evaluation.rawSubScore}</span>
          </div>
          <div className="p-3 rounded-xl bg-bg-secondary/90 border border-glass-border">
            <span className="ui-label uppercase block">Crit Value</span>
            <strong className="text-xl font-bold text-[#e8bd98] tabular-nums">
              {evaluation.cv}%
            </strong>
            <span className="block font-mono text-[10px] text-gray-400">CR × 2 + CD</span>
          </div>
        </div>

        <div className="space-y-2">
          <button type="button" onClick={onSaveEcho} className="ui-primary w-full text-xs">
            <Plus size={15} />
            <span>Сохранить на полку Эхо</span>
          </button>
          <button type="button" onClick={onAddToLoadout} className="ui-secondary w-full min-h-10 text-xs">
            <Layers size={14} className="text-[#e0b892]" />
            <span>В комплект {character.name} ({loadoutItems.length}/5)</span>
          </button>
          <button type="button" onClick={onPinPastEcho} className="ui-secondary w-full min-h-10 text-xs">
            <Scale size={14} className="text-[#e0b892]" />
            <span>{hasPastEcho ? 'Обновить «Прошлое» для сравнения' : 'Сравнить с новым («Прошлое»)'}</span>
          </button>
        </div>
      </div>

      {/* Комплект 5 Эхо (Cost <= 12) */}
      <div className="glass-panel p-4 space-y-3">
        <div className="flex items-center justify-between gap-2">
          <span className="text-xs font-bold uppercase tracking-wider text-gray-200 flex items-center gap-1.5">
            <Layers size={14} className="text-[#e0b892]" />
            Комплект {character.name} ({loadoutItems.length}/5)
          </span>
          <span
            className={`px-2 py-0.5 rounded-full text-[11px] font-bold tabular-nums border ${
              loadoutSummary.overCost
                ? 'border-rose-400/40 bg-rose-500/15 text-rose-300'
                : 'border-glass-border bg-bg-secondary text-ivory'
            }`}
          >
            Cost {loadoutSummary.totalCost}/12
          </span>
        </div>

        {loadoutItems.length === 0 ? (
          <p className="text-xs text-gray-400 leading-relaxed">
            Нажми «В комплект {character.name}» или отметь сохранённые Эхо на полке, чтобы собрать сет 4-3-3-1-1 и перенести статы в расчёт урона.
          </p>
        ) : (
          <>
            <div className="grid grid-cols-3 gap-2 text-center text-xs">
              <div className="p-2 rounded-xl bg-bg-secondary border border-glass-border">
                <span className="text-[10px] text-gray-400 block">Сумма Score</span>
                <strong className="font-bold text-ivory tabular-nums">{loadoutSummary.totalScore}</strong>
              </div>
              <div className="p-2 rounded-xl bg-bg-secondary border border-glass-border">
                <span className="text-[10px] text-gray-400 block">Средний грейд</span>
                <strong className="font-bold text-[#e8bd98]">{loadoutSummary.avgGrade.grade}</strong>
              </div>
              <div className="p-2 rounded-xl bg-bg-secondary border border-glass-border">
                <span className="text-[10px] text-gray-400 block">Сумма CV</span>
                <strong className="font-bold text-ivory tabular-nums">{loadoutSummary.totalCv}%</strong>
              </div>
            </div>

            {loadoutSummary.overCost && (
              <p className="text-[11px] text-rose-300 flex items-center gap-1.5">
                <AlertTriangle size={12} className="shrink-0" />
                Превышен лимит Cost 12 — сними одно лишнее Эхо ниже.
              </p>
            )}

            <button
              type="button"
              onClick={() => onApplyToDamage(loadoutSummary.damagePrefill)}
              className="ui-secondary w-full min-h-10 text-xs"
            >
              <Swords size={14} className="text-[#e0b892]" />
              <span>Подставить сет в Расчёт урона</span>
              <ArrowUpRight size={13} />
            </button>
          </>
        )}
      </div>

      {/* Полка сохранённых Эхо */}
      {savedEchoes.length > 0 && (
        <div className="glass-panel p-4 space-y-2.5">
          <div className="flex items-center justify-between gap-2">
            <p className="text-xs font-bold uppercase tracking-wider text-gray-300 flex items-center gap-1.5">
              <Award size={14} className="text-[#e0b892]" />
              <span>Моя полка Эхо ({savedEchoes.length})</span>
            </p>
            <span className="text-[10px] text-gray-400">Клик — загрузить</span>
          </div>

          <div className="space-y-2 max-h-72 overflow-y-auto pr-1">
            {savedEchoes.map((item) => {
              const ch = getCharacterById(item.charId);
              const inLoadout = loadoutIds.includes(item.id);
              const isPinnedPast = pastEchoId === item.id;
              const isWeakest = inLoadout && loadoutSummary.weakestId === item.id;
              const subSummary = (item.slots ?? [])
                .slice(0, 3)
                .map((s) => `${SUBSTAT_MAP.get(s.statId)?.shortLabel ?? s.statId} ${s.value}`)
                .join(' · ');

              return (
                <div
                  key={item.id}
                  className={`p-2.5 rounded-xl border transition-colors text-xs ${
                    inLoadout
                      ? 'bg-[rgb(var(--rim)/8%)] border-[rgb(var(--rim)/40%)]'
                      : 'bg-bg-secondary/90 border-glass-border hover:border-white/25'
                  }`}
                >
                  <div className="flex items-center justify-between gap-2">
                    <button
                      type="button"
                      onClick={() => onLoadEcho(item)}
                      className="min-w-0 flex-1 text-left focus-ring rounded-lg"
                      title="Загрузить параметры Эхо в редактор"
                    >
                      <div className="flex flex-wrap items-center gap-1.5">
                        <span className="font-bold text-ivory truncate">{ch?.name ?? item.charId} · Cost {item.cost}</span>
                        {isWeakest && (
                          <span className="px-1.5 py-0.5 rounded bg-amber-500/20 text-amber-200 text-[9px] font-bold shrink-0">
                            Слабое звено
                          </span>
                        )}
                      </div>
                      <p className="text-[11px] text-gray-400 truncate">
                        {formatMainStatLabel(item.mainStat, ch?.element)} · CV {item.cv}%
                      </p>
                      {subSummary && (
                        <p className="text-[10px] text-gray-400 truncate mt-0.5">{subSummary}</p>
                      )}
                    </button>

                    <div className="flex items-center gap-1.5 shrink-0">
                      <span className="px-2 py-0.5 rounded-md border border-glass-border bg-white/[0.06] text-ivory font-bold tabular-nums">
                        {item.grade} ({item.score})
                      </span>
                      <button
                        type="button"
                        onClick={() => onPinShelfAsPast(item)}
                        aria-label="Сравнить как прошлое Эхо"
                        title={isPinnedPast ? 'Зафиксировано как «Прошлое»' : 'Сделать «Прошлым» для сравнения'}
                        className={`p-1.5 rounded-lg border transition-colors focus-ring ${
                          isPinnedPast
                            ? 'border-[rgb(var(--rim)/55%)] bg-[rgb(var(--rim)/18%)] text-[#f2d2b4]'
                            : 'bg-white/[0.04] text-gray-400 border-glass-border hover:text-ivory'
                        }`}
                      >
                        <Scale size={12} />
                      </button>
                      <button
                        type="button"
                        onClick={() => onToggleLoadout(item.id)}
                        aria-label={inLoadout ? 'Убрать из комплекта' : 'Добавить в комплект'}
                        title={inLoadout ? 'Убрать из комплекта' : 'Добавить в комплект'}
                        className={`p-1.5 rounded-lg border transition-colors focus-ring ${
                          inLoadout
                            ? 'bg-ivory text-bg border-ivory'
                            : 'bg-white/[0.04] text-gray-400 border-glass-border hover:text-ivory'
                        }`}
                      >
                        <Check size={12} />
                      </button>
                      <button
                        type="button"
                        aria-label="Удалить сохранённое Эхо"
                        onClick={() => onRemoveEcho(item.id)}
                        className="p-1.5 rounded-lg text-gray-400 hover:text-rose-400 focus-ring"
                      >
                        <Trash2 size={13} />
                      </button>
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
