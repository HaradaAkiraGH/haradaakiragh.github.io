import { motion } from 'framer-motion';
import { pop, useMotionDisabled } from '../../utils/motion';
import { Layers, Plus, Scale, AlertTriangle } from 'lucide-react';
import { EchoCollectionPanel, type EchoCollectionProps } from './EchoCollectionPanel';
import {
  COST_FIXED_STAT,
  formatMainStatLabel,
  type EchoEvaluation,
} from '../../utils/echoScore';
import { ImagePlaceholder } from '../ui/ImagePlaceholder';

interface Props extends EchoCollectionProps {
  echoCost: 4 | 3 | 1;
  mainStat: string;
  evaluation: EchoEvaluation;
  hasPastEcho: boolean;
  onSaveEcho: () => void;
  onAddToLoadout: () => void;
  onPinPastEcho: () => void;
}

const MAIN_BADGE_TONE = {
  optimal: 'border-emerald-400/35 bg-emerald-500/12 text-emerald-300',
  acceptable: 'border-[rgb(var(--rim)/40%)] bg-[rgb(var(--rim)/12%)] text-[#e8bd98]',
  mismatch: 'border-rose-400/40 bg-rose-500/12 text-rose-300',
};

export function EchoVerdictPanel(props: Props) {
  const { character, echoCost, mainStat, evaluation, loadoutItems, hasPastEcho,
    onSaveEcho, onAddToLoadout, onPinPastEcho } = props;
  const disabled = useMotionDisabled();
  const progressPct = Math.min(100, Math.round((evaluation.score / 60) * 100));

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

        <p className="rounded-xl border border-white/10 p-3 text-left text-xs leading-relaxed text-gray-200"><strong>Что улучшить: </strong>{evaluation.improvement}</p>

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

      <EchoCollectionPanel {...props} />
    </div>
  );
}
