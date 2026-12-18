import { Award, Layers, Scale, Swords, Trash2, Check, AlertTriangle, ArrowUpRight } from 'lucide-react';
import type { Character } from '../../data/types';
import { getCharacterById } from '../../data/characters';
import { getEchoCharacterProfile } from '../../utils/echoProfiles';
import { SUBSTAT_MAP, formatMainStatLabel, type DamagePrefill, type LoadoutSummary, type SavedEchoItem } from '../../utils/echoScore';

export interface EchoCollectionProps {
  character: Character;
  savedEchoes: SavedEchoItem[];
  loadoutItems: SavedEchoItem[];
  loadoutIds: string[];
  loadoutSummary: LoadoutSummary;
  pastEchoId?: string;
  onPinShelfAsPast: (item: SavedEchoItem) => void;
  onLoadEcho: (item: SavedEchoItem) => void;
  onToggleLoadout: (id: string) => void;
  onRemoveEcho: (id: string) => void;
  onApplyToDamage: (prefill: DamagePrefill) => void;
}

export function EchoCollectionPanel({
  character, savedEchoes, loadoutItems, loadoutIds, loadoutSummary, pastEchoId, onPinShelfAsPast, onLoadEcho, onToggleLoadout, onRemoveEcho, onApplyToDamage
}: EchoCollectionProps) {
  const profile = getEchoCharacterProfile(character);
  const canModel = !profile.preferHealOn4 && profile.scaleBase === 'atk';
  return <>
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

            {canModel ? <button
              type="button"
              disabled={loadoutSummary.overCost}
              onClick={() => onApplyToDamage(loadoutSummary.damagePrefill)}
              className="ui-secondary w-full min-h-10 text-xs"
            >
              <Swords size={14} className="text-[#e0b892]" />
              <span>Подставить сет в Расчёт урона</span>
              <ArrowUpRight size={13} />
            </button> : <p className="text-xs text-gray-300">Перенос в АТК-модель недоступен: лечение и умения со скейлом HP/DEF она не рассчитывает.</p>}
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
                        {item.setName && `${item.setName} · `}{formatMainStatLabel(item.mainStat, ch?.element)} · CV {item.cv}%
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
  </>;
}
