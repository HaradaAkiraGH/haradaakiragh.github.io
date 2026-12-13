// Интерактивный калькулятор Stellar Wiki:
// 1) Оценщик ценности Эхо (Echo Scorer) под конкретного персонажа с рангами C / B / A / S / SS / SSS
// 2) Калькулятор итогового урона и Crit Value (CV)
import { useMemo, useState } from 'react';
import {
  Calculator,
  Sparkles,
  Swords,
  Plus,
  Trash2,
  RotateCcw,
  Award,
} from 'lucide-react';
import { CHARACTERS, getCharacterById } from '../data/characters';
import { ImagePlaceholder } from '../components/ui/ImagePlaceholder';
import { useLocalStorage } from '../hooks/useLocalStorage';
import { useDocumentMeta } from '../hooks/useDocumentMeta';
import { DamageCalculator } from '../components/calculator/DamageCalculator';
import { scoreEcho, DEFAULT_SLOTS, SUBSTATS, type SavedEchoItem, type SubstatSlot } from '../utils/echoScore';

export const CalculatorPage = () => {
  useDocumentMeta({
    title: 'Оценщик Эхо и Калькулятор — Stellar Wiki',
    description: 'Калькулятор ценности Эхо (Echo Scorer) с рангами B–SSS и расчёт урона резонаторов.',
  });

  const [activeTab, setActiveTab] = useState<'scorer' | 'damage'>('scorer');

  // Состояние Echo Scorer
  const [selectedCharId, setSelectedCharId] = useState('camellya');
  const [echoCost, setEchoCost] = useState<4 | 3 | 1>(4);
  const [mainStat, setMainStat] = useState('Crit DMG 44%');
  const [slots, setSlots] = useState<SubstatSlot[]>(DEFAULT_SLOTS);
  const [savedEchoes, setSavedEchoes] = useLocalStorage<SavedEchoItem[]>('ww_saved_echoes_v1', []);

  const selectedChar = useMemo(
    () => getCharacterById(selectedCharId) ?? CHARACTERS[0],
    [selectedCharId],
  );

  const echoResult = useMemo(() => scoreEcho(slots, selectedChar.role), [slots, selectedChar.role]);

  const updateSlotStat = (idx: number, nextStatId: string) => {
    const def = SUBSTATS.find((s) => s.id === nextStatId);
    if (!def) return;
    setSlots((prev) => {
      if (prev.some((slot) => slot.statId === nextStatId)) return prev;
      return prev.map((item, i) => i === idx ? { statId: def.id, value: def.defaultVal } : item);
    });
  };

  const updateSlotValue = (idx: number, nextVal: number) => {
    setSlots((prev) => prev.map((item, i) => (i === idx ? { ...item, value: nextVal } : item)));
  };

  const saveCurrentEcho = () => {
    const item: SavedEchoItem = {
      id: `${Date.now()}`,
      charId: selectedChar.id,
      cost: echoCost,
      mainStat,
      score: echoResult.score,
      cv: echoResult.cv,
      grade: echoResult.grade,
    };
    setSavedEchoes([item, ...savedEchoes.slice(0, 14)]);
  };

  const removeSavedEcho = (id: string) => {
    setSavedEchoes(savedEchoes.filter((x) => x.id !== id));
  };

  return (
    <div className="space-y-6 max-w-5xl">
      {/* Шапка и переключатель режимов */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-3xl font-bold text-ivory flex items-center gap-2.5">
            <Calculator className="text-accent-light" /> Инженерный терминал: Оценщик Эхо и Урон
          </h2>
          <p className="text-gray-400 text-sm mt-1">
            Проверь ценность выпавшего Эхо под конкретного резонатора или рассчитай пиковый урон
          </p>
        </div>

        <div className="flex gap-2 p-1 rounded-2xl bg-black/40 border border-white/10 shrink-0">
          <button
            type="button"
            onClick={() => setActiveTab('scorer')}
            className={`flex items-center gap-2 px-4 py-2 rounded-xl text-xs font-extrabold transition-all ${
              activeTab === 'scorer'
                ? 'bg-gradient-to-r from-[#caa07d] to-[#f7ece6] text-[#09090b]'
                : 'text-gray-400 hover:text-white'
            }`}
          >
            <Sparkles size={14} />
            <span>Оценщик Эхо (Echo Scorer)</span>
          </button>
          <button
            type="button"
            onClick={() => setActiveTab('damage')}
            className={`flex items-center gap-2 px-4 py-2 rounded-xl text-xs font-extrabold transition-all ${
              activeTab === 'damage'
                ? 'bg-gradient-to-r from-[#caa07d] to-[#f7ece6] text-[#09090b]'
                : 'text-gray-400 hover:text-white'
            }`}
          >
            <Swords size={14} />
            <span>Калькулятор урона</span>
          </button>
        </div>
      </div>

      {/* ==================== ВКЛАДКА 1: ECHO SCORER ==================== */}
      {activeTab === 'scorer' && (
        <div className="grid grid-cols-1 lg:grid-cols-[1fr,340px] gap-6 items-start">
          {/* Левая панель ввода */}
          <div className="glass-panel p-5 sm:p-6 space-y-5">
            {/* Выбор персонажа и параметров куска Эхо */}
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              <label className="block">
                <span className="block text-xs font-bold text-gray-300 mb-1.5">Резонатор</span>
                <select
                  value={selectedCharId}
                  onChange={(e) => setSelectedCharId(e.target.value)}
                  className="w-full bg-bg-secondary border border-glass-border rounded-xl px-3 py-2.5 text-sm text-ivory focus-ring"
                >
                  {CHARACTERS.map((c) => (
                    <option key={c.id} value={c.id}>
                      {c.name} ({c.role})
                    </option>
                  ))}
                </select>
              </label>

              <label className="block">
                <span className="block text-xs font-bold text-gray-300 mb-1.5">Cost Эхо</span>
                <div className="grid grid-cols-3 gap-1.5">
                  {([4, 3, 1] as const).map((cost) => (
                    <button
                      key={cost}
                      type="button"
                      onClick={() => setEchoCost(cost)}
                      className={`py-2 rounded-xl text-xs font-extrabold border transition-all ${
                        echoCost === cost
                          ? 'bg-accent/25 border-accent text-accent-light'
                          : 'bg-white/[0.04] border-white/10 text-gray-400 hover:text-white'
                      }`}
                    >
                      Cost {cost}
                    </button>
                  ))}
                </div>
              </label>

              <label className="block">
                <span className="block text-xs font-bold text-gray-300 mb-1.5">Основной стат</span>
                <select
                  value={mainStat}
                  onChange={(e) => setMainStat(e.target.value)}
                  className="w-full bg-bg-secondary border border-glass-border rounded-xl px-3 py-2.5 text-sm text-ivory focus-ring"
                >
                  <option value="Crit Rate 22%">Crit Rate 22%</option>
                  <option value="Crit DMG 44%">Crit DMG 44%</option>
                  <option value="Element DMG 30%">Element DMG 30%</option>
                  <option value="Energy Regen 32%">Energy Regen 32%</option>
                  <option value="ATK 30% / 18%">ATK% (30% / 18%)</option>
                  <option value="Healing Bonus 26%">Healing Bonus 26%</option>
                  <option value="HP% / DEF%">HP% / DEF%</option>
                </select>
              </label>
            </div>

            {/* 5 слотов сабстатов */}
            <div className="space-y-3 pt-2 border-t border-white/10">
              <div className="flex items-center justify-between">
                <span className="text-xs font-bold uppercase tracking-wider text-gray-300">
                  5 сабстатов твоего Эхо
                </span>
                <button
                  type="button"
                  onClick={() => setSlots(DEFAULT_SLOTS)}
                  className="text-xs text-gray-400 hover:text-white flex items-center gap-1"
                >
                  <RotateCcw size={12} /> Сбросить
                </button>
              </div>

              {slots.map((slot, idx) => {
                const def = SUBSTATS.find((s) => s.id === slot.statId) ?? SUBSTATS[0];
                return (
                  <div
                    key={idx}
                    className="p-3.5 rounded-2xl bg-white/[0.03] border border-white/10 grid grid-cols-1 sm:grid-cols-[190px,1fr,70px] gap-3 items-center"
                  >
                    <select
                      aria-label={`Характеристика ${idx + 1}`}
                      value={slot.statId}
                      onChange={(e) => updateSlotStat(idx, e.target.value)}
                      className="bg-bg-secondary border border-glass-border rounded-xl px-3 py-2 text-xs font-bold text-ivory focus-ring"
                    >
                      {SUBSTATS.filter((s) => !slots.some((other, i) => i !== idx && other.statId === s.id)).map((s) => (
                        <option key={s.id} value={s.id}>
                          {s.label}
                        </option>
                      ))}
                    </select>

                    <input
                      type="range"
                      min={def.min}
                      max={def.max}
                      step={def.step}
                      value={slot.value}
                      onChange={(e) => updateSlotValue(idx, parseFloat(e.target.value))}
                      className="w-full"
                    />

                    <span className="text-right font-mono text-sm font-extrabold text-accent-light tabular-nums">
                      {slot.value}
                      {def.unit}
                    </span>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Правая колонка: Итоговый вердикт и сохранённые Эхо */}
          <div className="space-y-4">
            <div className="glass-panel p-6 text-center space-y-4 solaris-crest">
              <div className="flex items-center justify-center gap-3">
                <ImagePlaceholder
                  id={selectedChar.id}
                  initials={selectedChar.name.slice(0, 2)}
                  element={selectedChar.element}
                  className="w-12 h-14 rounded-xl border border-white/15 object-cover object-top"
                />
                <div className="text-left">
                  <p className="text-sm font-extrabold text-white">{selectedChar.name}</p>
                  <p className="text-xs text-gray-400">
                    Роль: {selectedChar.role} · Cost {echoCost}
                  </p>
                </div>
              </div>

              <div className={`py-4 px-5 rounded-2xl border ${echoResult.color}`}>
                <p className="text-xs font-bold uppercase tracking-widest opacity-80">Итоговый грейд</p>
                <p className="text-5xl font-black tracking-tight my-1">{echoResult.grade}</p>
                <p className="text-xs font-semibold">{echoResult.title}</p>
              </div>

              <div className="grid grid-cols-2 gap-3 text-center">
                <div className="p-3 rounded-xl bg-white/[0.04] border border-white/10">
                  <span className="text-[10px] text-gray-400 uppercase font-bold block">
                    Echo Score
                  </span>
                  <strong className="text-xl font-black text-white tabular-nums">
                    {echoResult.score} pt
                  </strong>
                </div>
                <div className="p-3 rounded-xl bg-white/[0.04] border border-white/10">
                  <span className="text-[10px] text-gray-400 uppercase font-bold block">
                    Crit Value (CV)
                  </span>
                  <strong className="text-xl font-black text-accent-light tabular-nums">
                    {echoResult.cv}%
                  </strong>
                </div>
              </div>

              <button
                type="button"
                onClick={saveCurrentEcho}
                className="w-full py-2.5 rounded-xl bg-gradient-to-r from-[#caa07d] to-[#f7ece6] text-[#09090b] text-xs font-extrabold flex items-center justify-center gap-2 hover:brightness-105 transition-all"
              >
                <Plus size={15} />
                <span>Сохранить на полку Эхо</span>
              </button>
            </div>

            {/* Полка сохранённых Эхо */}
            {savedEchoes.length > 0 && (
              <div className="glass-panel p-4 space-y-2.5">
                <p className="text-xs font-bold uppercase tracking-wider text-gray-300 flex items-center gap-1.5">
                  <Award size={14} className="text-accent-light" />
                  <span>Моя полка Эхо ({savedEchoes.length})</span>
                </p>
                <div className="space-y-2 max-h-60 overflow-y-auto pr-1">
                  {savedEchoes.map((item) => {
                    const ch = getCharacterById(item.charId);
                    return (
                      <div
                        key={item.id}
                        className="p-2.5 rounded-xl bg-white/[0.03] border border-white/10 flex items-center justify-between gap-2 text-xs"
                      >
                        <div className="min-w-0">
                          <p className="font-bold text-white truncate">
                            {ch?.name ?? item.charId} · Cost {item.cost}
                          </p>
                          <p className="text-[11px] text-gray-400 truncate">
                            {item.mainStat} · CV {item.cv}%
                          </p>
                        </div>
                        <div className="flex items-center gap-2 shrink-0">
                          <span className="px-2 py-0.5 rounded bg-accent/20 text-accent-light font-black">
                            {item.grade} ({item.score})
                          </span>
                          <button
                            type="button"
                            onClick={() => removeSavedEcho(item.id)}
                            className="text-gray-500 hover:text-rose-400"
                          >
                            <Trash2 size={13} />
                          </button>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>
            )}
          </div>
        </div>
      )}

      <div hidden={activeTab !== 'damage'}>
        <DamageCalculator />
      </div>
    </div>
  );
};