// Интерактивный калькулятор Stellar Wiki:
// 1) Профессиональный Оценщик Эхо (точные роллы WuWa, профиль 61 героя, мейн-статы Cost 4/3/1, полка и комплект до 12 Cost)
// 2) Калькулятор итогового урона с переносом статов из комплекта Эхо
import { useMemo, useState } from 'react';
import { Calculator, RotateCcw } from 'lucide-react';
import { CHARACTERS, getCharacterById } from '../data/characters';
import { useLocalStorage } from '../hooks/useLocalStorage';
import { useDocumentMeta } from '../hooks/useDocumentMeta';
import { SegmentedTabs } from '../components/ui/SegmentedTabs';
import { PageHeader } from '../components/ui/PageHeader';
import { DamageCalculator } from '../components/calculator/DamageCalculator';
import { ResonatorPicker } from '../components/calculator/ResonatorPicker';
import { StatSelect, type StatOption } from '../components/calculator/StatSelect';
import { SubstatRow } from '../components/calculator/SubstatRow';
import { CharacterBuildGuideCard } from '../components/calculator/CharacterBuildGuideCard';
import { EchoVerdictPanel } from '../components/calculator/EchoVerdictPanel';
import { evaluateMainStat, getEchoCharacterProfile } from '../utils/echoProfiles';
import {
  DEFAULT_SLOTS,
  MAIN_STATS_BY_COST,
  SUBSTAT_MAP,
  buildWeightsForCharacter,
  evaluateEcho,
  formatMainStatLabel,
  makePresetSlots,
  pickMainStatForCost,
  snapRollValue,
  summarizeLoadout,
  type DamagePrefill,
  type SavedEchoItem,
  type SubstatSlot,
} from '../utils/echoScore';

export const CalculatorPage = () => {
  useDocumentMeta({
    title: 'Оценщик Эхо и Калькулятор',
    description: 'Точный Echo Scorer Wuthering Waves с роллами 5★, комплектом Cost 12 и расчётом урона.',
  });

  const [activeTab, setActiveTab] = useState<'scorer' | 'damage'>('scorer');
  const [selectedCharId, setSelectedCharId] = useState('camellya');
  const [echoCost, setEchoCost] = useState<4 | 3 | 1>(4);
  const [mainStat, setMainStat] = useState<string>(MAIN_STATS_BY_COST[4][0]);
  const [slots, setSlots] = useState<SubstatSlot[]>(DEFAULT_SLOTS);
  const [echoDirty, setEchoDirty] = useState(false);
  const [savedEchoes, setSavedEchoes] = useLocalStorage<SavedEchoItem[]>('ww_saved_echoes_v1', []);
  const [loadoutsByChar, setLoadoutsByChar] = useLocalStorage<Record<string, string[]>>('ww_echo_loadouts_v1', {});
  const [damagePrefill, setDamagePrefill] = useState<{ data: DamagePrefill; key: number } | null>(null);

  const selectedChar = useMemo(
    () => getCharacterById(selectedCharId) ?? CHARACTERS[0],
    [selectedCharId],
  );
  const profile = useMemo(() => getEchoCharacterProfile(selectedChar), [selectedChar]);
  const weights = useMemo(() => buildWeightsForCharacter(profile), [profile]);

  const validMainStats = MAIN_STATS_BY_COST[echoCost];
  const resolvedMainStat = validMainStats.includes(mainStat) ? mainStat : validMainStats[0];

  const mainStatOptions: StatOption[] = useMemo(
    () =>
      validMainStats.map((stat) => {
        const verdict = evaluateMainStat(profile, echoCost, stat, selectedChar.role, selectedChar.element);
        return {
          value: stat,
          label: formatMainStatLabel(stat, selectedChar.element),
          tag: verdict.tier === 'optimal' ? 'BiS' : verdict.tier === 'acceptable' ? 'Ок' : undefined,
          tagTone: verdict.tier === 'optimal' ? 'best' : 'useful',
        };
      }),
    [echoCost, profile, selectedChar.element, selectedChar.role, validMainStats],
  );

  const evaluation = useMemo(
    () => evaluateEcho(slots, selectedChar, echoCost, resolvedMainStat),
    [slots, selectedChar, echoCost, resolvedMainStat],
  );

  const currentLoadoutIds = useMemo(() => loadoutsByChar[selectedChar.id] ?? [], [loadoutsByChar, selectedChar.id]);
  const currentLoadoutItems = useMemo(
    () => currentLoadoutIds.map((id) => savedEchoes.find((x) => x.id === id)).filter(Boolean) as SavedEchoItem[],
    [currentLoadoutIds, savedEchoes],
  );
  const loadoutSummary = useMemo(
    () => summarizeLoadout(currentLoadoutItems, selectedChar),
    [currentLoadoutItems, selectedChar],
  );

  const handleCharChange = (nextId: string) => {
    setSelectedCharId(nextId);
    const nextChar = getCharacterById(nextId);
    if (!echoDirty && nextChar) {
      setSlots(makePresetSlots(nextChar, 'good'));
    }
  };

  const handleCostChange = (cost: 4 | 3 | 1) => {
    setEchoCost(cost);
    setMainStat((prev) => pickMainStatForCost(cost, prev, profile));
  };

  const updateSlotStat = (idx: number, nextStatId: string) => {
    const def = SUBSTAT_MAP.get(nextStatId);
    if (!def) return;
    setEchoDirty(true);
    setSlots((prev) => {
      const existingIdx = prev.findIndex((slot, i) => i !== idx && slot.statId === nextStatId);
      if (existingIdx !== -1) {
        // Меняем сабстаты двух строк местами, чтобы каждый стат всегда был доступен в любом слоте
        const next = [...prev];
        const current = next[idx];
        next[idx] = next[existingIdx];
        next[existingIdx] = current;
        return next;
      }
      return prev.map((item, i) => (i === idx ? { statId: def.id, value: def.rolls[def.defaultIdx] } : item));
    });
  };

  const updateSlotValue = (idx: number, nextVal: number) => {
    setEchoDirty(true);
    setSlots((prev) => prev.map((item, i) => (i === idx ? { ...item, value: snapRollValue(item.statId, nextVal) } : item)));
  };

  const buildSavedItem = (): SavedEchoItem => ({
    id: `${Date.now()}`,
    charId: selectedChar.id,
    cost: echoCost,
    mainStat: resolvedMainStat,
    slots: slots.map((s) => ({ ...s })),
    score: evaluation.score,
    cv: evaluation.cv,
    grade: evaluation.grade,
  });

  const findMatchingSaved = () => {
    const slotKey = slots.map((s) => `${s.statId}:${s.value}`).join('|');
    return savedEchoes.find(
      (item) =>
        item.charId === selectedChar.id &&
        item.cost === echoCost &&
        item.mainStat === resolvedMainStat &&
        (item.slots ?? []).map((s) => `${s.statId}:${s.value}`).join('|') === slotKey,
    );
  };

  const handleSaveEcho = () => {
    const existing = findMatchingSaved();
    if (existing) return existing;
    const item = buildSavedItem();
    setSavedEchoes([item, ...savedEchoes.slice(0, 19)]);
    return item;
  };

  const handleAddToLoadout = () => {
    const existing = findMatchingSaved();
    const item = existing ?? buildSavedItem();
    if (!existing) {
      setSavedEchoes([item, ...savedEchoes.slice(0, 19)]);
    }
    if (currentLoadoutIds.includes(item.id)) return;
    setLoadoutsByChar({
      ...loadoutsByChar,
      [selectedChar.id]: [...currentLoadoutIds.slice(0, 4), item.id],
    });
  };

  const handleToggleLoadout = (id: string) => {
    const exists = currentLoadoutIds.includes(id);
    const next = exists
      ? currentLoadoutIds.filter((x) => x !== id)
      : [...currentLoadoutIds.slice(0, 4), id];
    setLoadoutsByChar({ ...loadoutsByChar, [selectedChar.id]: next });
  };

  const handleLoadEcho = (item: SavedEchoItem) => {
    if (getCharacterById(item.charId)) setSelectedCharId(item.charId);
    setEchoCost(item.cost);
    setMainStat(item.cost === 1 && item.mainStat === 'DEF 22.8%' ? 'DEF 18%' : item.mainStat);
    if (item.slots?.length === 5) {
      setEchoDirty(true);
      setSlots(item.slots.map((s) => ({ statId: s.statId, value: snapRollValue(s.statId, s.value) })));
    }
  };

  const handleRemoveEcho = (id: string) => {
    setSavedEchoes(savedEchoes.filter((x) => x.id !== id));
    const cleaned: Record<string, string[]> = {};
    for (const [k, list] of Object.entries(loadoutsByChar)) {
      cleaned[k] = list.filter((x) => x !== id);
    }
    setLoadoutsByChar(cleaned);
  };

  const handleApplyToDamage = (prefill: DamagePrefill) => {
    setDamagePrefill({ data: prefill, key: Date.now() });
    setActiveTab('damage');
  };

  return (
    <div className="space-y-6 max-w-6xl pb-8">
      <div className="glass-panel p-5 sm:p-6 flex flex-col lg:flex-row lg:items-center justify-between gap-4">
        <div className="space-y-1.5 min-w-0">
          <span className="inline-flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-[0.18em] text-[#e0b892]">
            <Calculator size={13} aria-hidden="true" /> Инженерный терминал
          </span>
          <PageHeader
            title="Оценщик Эхо и урон"
            description="Реальные роллы 5★ Эхо, профиль каждого из 61 героя, сборка сета Cost 12 и расчёт урона"
          />
        </div>

        <div className="shrink-0 whitespace-nowrap">
          <SegmentedTabs
            label="Режим калькулятора"
            value={activeTab}
            onChange={setActiveTab}
            options={[
              { value: 'scorer', label: 'Оценщик Эхо' },
              { value: 'damage', label: 'Расчёт урона' },
            ]}
          />
        </div>
      </div>

      {activeTab === 'scorer' && (
        <div className="grid grid-cols-1 lg:grid-cols-[1fr,360px] gap-6 items-start">
          <div className="space-y-6 min-w-0">
            <div className="glass-panel relative z-20 p-5 sm:p-6 space-y-5">
              <div className="grid grid-cols-1 md:grid-cols-[minmax(0,1fr),auto,minmax(0,1.15fr)] gap-4 items-end">
                <div className="min-w-0">
                  <span className="block ui-label uppercase mb-1.5">Резонатор</span>
                  <ResonatorPicker value={selectedCharId} onChange={handleCharChange} />
                </div>

                <div className="block">
                  <span className="block ui-label uppercase mb-1.5">Cost Эхо</span>
                  <div
                    role="group"
                    aria-label="Cost Эхо"
                    className="grid grid-cols-3 gap-1.5 h-11 p-1 rounded-xl border border-glass-border bg-bg-secondary"
                  >
                    {([4, 3, 1] as const).map((cost) => (
                      <button
                        key={cost}
                        type="button"
                        aria-pressed={echoCost === cost}
                        onClick={() => handleCostChange(cost)}
                        className={`px-3 rounded-lg text-xs font-bold transition-colors focus-ring whitespace-nowrap ${
                          echoCost === cost ? 'bg-ivory text-bg' : 'text-gray-400 hover:text-ivory'
                        }`}
                      >
                        Cost {cost}
                      </button>
                    ))}
                  </div>
                </div>

                <div className="min-w-0">
                  <span className="block ui-label uppercase mb-1.5">Основной стат</span>
                  <StatSelect
                    ariaLabel="Основной стат Эхо"
                    value={resolvedMainStat}
                    options={mainStatOptions}
                    onChange={setMainStat}
                  />
                </div>
              </div>

              <div className="space-y-3 pt-3 border-t border-white/10">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <span className="text-xs font-bold uppercase tracking-wider text-gray-300">
                    5 сабстатов Эхо (реальные тиры роллов)
                  </span>

                  <div className="flex flex-wrap items-center gap-1.5">
                    {([
                      { id: 'ideal', label: 'Идеал' },
                      { id: 'good', label: 'Топ S/SS' },
                      { id: 'mid', label: 'Среднее' },
                    ] as const).map((preset) => (
                      <button
                        key={preset.id}
                        type="button"
                        onClick={() => {
                          setEchoDirty(false);
                          setSlots(makePresetSlots(selectedChar, preset.id));
                        }}
                        className="px-2.5 py-1 rounded-full border border-glass-border bg-white/[0.04] hover:border-[rgb(var(--rim)/40%)] text-[11px] font-semibold text-gray-300 hover:text-ivory transition-colors focus-ring"
                      >
                        {preset.label}
                      </button>
                    ))}
                    <button
                      type="button"
                      onClick={() => {
                        setEchoDirty(false);
                        setSlots(makePresetSlots(selectedChar, 'good'));
                      }}
                      className="px-2.5 py-1 rounded-full text-[11px] text-gray-400 hover:text-ivory inline-flex items-center gap-1 focus-ring"
                    >
                      <RotateCcw size={12} /> Сброс
                    </button>
                  </div>
                </div>

                {slots.map((slot, idx) => (
                  <SubstatRow
                    key={idx}
                    idx={idx}
                    slot={slot}
                    allSlots={slots}
                    breakdown={evaluation.slots[idx]}
                    weights={weights}
                    onChangeStat={updateSlotStat}
                    onChangeValue={updateSlotValue}
                  />
                ))}
              </div>
            </div>

            <CharacterBuildGuideCard character={selectedChar} profile={profile} />
          </div>

          <EchoVerdictPanel
            character={selectedChar}
            echoCost={echoCost}
            mainStat={resolvedMainStat}
            evaluation={evaluation}
            savedEchoes={savedEchoes}
            loadoutItems={currentLoadoutItems}
            loadoutIds={currentLoadoutIds}
            loadoutSummary={loadoutSummary}
            onSaveEcho={handleSaveEcho}
            onAddToLoadout={handleAddToLoadout}
            onLoadEcho={handleLoadEcho}
            onToggleLoadout={handleToggleLoadout}
            onRemoveEcho={handleRemoveEcho}
            onApplyToDamage={handleApplyToDamage}
          />
        </div>
      )}

      <div hidden={activeTab !== 'damage'}>
        <DamageCalculator prefill={damagePrefill} />
      </div>
    </div>
  );
};
