// Интерактивный калькулятор Stellar Wiki:
// 1) Профессиональный Оценщик Эхо (точные роллы WuWa, профиль 61 героя, мейн-статы Cost 4/3/1, полка, сравнение 2 Эхо и комплект Cost 12)
// 2) Калькулятор итогового урона с переносом статов из комплекта Эхо
import { useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { enter, useMotionDisabled } from '../utils/motion';
import { Calculator, RotateCcw } from 'lucide-react';
import { useDocumentMeta } from '../hooks/useDocumentMeta';
import { useEchoWorkbench } from '../hooks/useEchoWorkbench';
import { SegmentedTabs } from '../components/ui/SegmentedTabs';
import { PageHeader } from '../components/ui/PageHeader';
import { DamageCalculator } from '../components/calculator/DamageCalculator';
import { ResonatorPicker } from '../components/calculator/ResonatorPicker';
import { StatSelect } from '../components/calculator/StatSelect';
import { SubstatRow } from '../components/calculator/SubstatRow';
import { CharacterBuildGuideCard } from '../components/calculator/CharacterBuildGuideCard';
import { EchoComparePanel } from '../components/calculator/EchoComparePanel';
import { EchoVerdictPanel } from '../components/calculator/EchoVerdictPanel';
import type { DamagePrefill, WeaponStatChoice } from '../utils/echoScore';

export const CalculatorPage = () => {
  useDocumentMeta({
    title: 'Оценщик Эхо и Калькулятор',
    description: 'Точный Echo Scorer Wuthering Waves с роллами 5★, сравнением Эхо, комплектом Cost 12 и расчётом урона.',
  });

  const [activeTab, setActiveTab] = useState<'scorer' | 'damage'>('scorer');
  const [damagePrefill, setDamagePrefill] = useState<{ data: DamagePrefill; key: number } | null>(null);
  const wb = useEchoWorkbench();
  const disabled = useMotionDisabled();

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
            description="Реальные роллы 5★ Эхо, профиль каждого из 61 героя, сравнение двух Эхо, сборка сета Cost 12 и расчёт урона"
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
            <div className="glass-panel relative z-20 p-5 sm:p-6 space-y-4">
              <div>
                <span className="block ui-label uppercase mb-1.5">Резонатор</span>
                <ResonatorPicker value={wb.selectedCharId} onChange={wb.handleCharChange} />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-[auto,minmax(0,1fr)] gap-4 items-end">
                <div className="block">
                  <span className="block ui-label uppercase mb-1.5">Cost Эхо</span>
                  <SegmentedTabs
                    layout="triple"
                    label="Cost Эхо"
                    value={wb.echoCost}
                    onChange={wb.handleCostChange}
                    options={([4, 3, 1] as const).map(cost => ({ value: cost, label: `Cost ${cost}` }))}
                  />
                </div>

                <div className="min-w-0">
                  <span className="block ui-label uppercase mb-1.5">Основной стат</span>
                  <StatSelect
                    ariaLabel="Основной стат Эхо"
                    value={wb.resolvedMainStat}
                    options={wb.mainStatOptions}
                    onChange={wb.setMainStat}
                  />
                </div>
              </div>

              <label className="block">
                <span className="block ui-label uppercase mb-1.5">Соната Эхо</span>
                <input className="ui-input w-full" list="echo-set-names" value={wb.setName} maxLength={70}
                  placeholder="Без указанного сета" onChange={(event) => wb.setSetName(event.target.value)} />
                <datalist id="echo-set-names">
                  {[...new Set([wb.profile.sonataName, ...wb.selectedChar.echoSets.map((set) => set.name)])]
                    .map((name) => <option key={name} value={name} />)}
                </datalist>
                <span className="block mt-1 text-[11px] text-gray-400">Название сохраняется с Эхо. Бонусы полного сета не прибавляются автоматически.</span>
              </label>

              <div>
                <div className="flex flex-wrap items-center justify-between gap-2 mb-1.5">
                  <span className="ui-label uppercase">Оружие (стат пушки)</span>
                  <span className="text-[11px] text-[#e0b892]">{wb.profile.cost4WeaponHint}</span>
                </div>
                <SegmentedTabs<WeaponStatChoice>
                  layout="quad"
                  label="Стат оружия для подбора Cost 4"
                  value={wb.weaponChoice}
                  onChange={wb.setWeaponChoice}
                  options={[
                    {
                      value: 'auto',
                      label: wb.profile.sigStat === 'cr' ? 'Сигна (КШ)'
                        : wb.profile.sigStat === 'cd' ? 'Сигна (КУ)' : 'Авто (База)',
                    },
                    { value: 'cr', label: 'Крит. шанс' },
                    { value: 'cd', label: 'Крит. урон' },
                    { value: 'other', label: 'АТК / HP / ER' },
                  ]}
                />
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
                        onClick={() => wb.applyPreset(preset.id)}
                        className="px-2.5 py-1 rounded-full border border-glass-border bg-white/[0.04] hover:border-[rgb(var(--rim)/40%)] text-[11px] font-semibold text-gray-300 hover:text-ivory transition-colors focus-ring"
                      >
                        {preset.label}
                      </button>
                    ))}
                    <button
                      type="button"
                      onClick={() => wb.applyPreset('good')}
                      className="px-2.5 py-1 rounded-full text-[11px] text-gray-400 hover:text-ivory inline-flex items-center gap-1 focus-ring"
                    >
                      <RotateCcw size={12} /> Сброс
                    </button>
                  </div>
                </div>

                {wb.slots.map((slot, idx) => (
                  <SubstatRow
                    key={idx}
                    idx={idx}
                    slot={slot}
                    allSlots={wb.slots}
                    breakdown={wb.evaluation.slots[idx]}
                    weights={wb.weights}
                    onChangeStat={wb.updateSlotStat}
                    onChangeValue={wb.updateSlotValue}
                  />
                ))}
              </div>
            </div>

            <AnimatePresence>
              {wb.pastEcho && wb.comparison && (
                <motion.div
                  key="comparison"
                  initial={disabled ? false : { height: 0, opacity: 0, y: -6 }}
                  animate={{ height: 'auto', opacity: 1, y: 0 }}
                  exit={{ height: 0, opacity: 0, pointerEvents: 'none' }}
                  transition={disabled ? { duration: 0 } : enter}
                  className="overflow-clip rounded-panel"
                >
                  <EchoComparePanel
                    character={wb.selectedChar}
                    past={wb.pastEcho}
                    next={wb.currentSnapshot}
                    comparison={wb.comparison}
                    identical={wb.compareIdentical}
                    onSwap={wb.handleSwapPastAndCurrent}
                    onUpdatePast={wb.handlePinCurrentAsPast}
                    onClear={wb.clearPastEcho}
                  />
                </motion.div>
              )}
            </AnimatePresence>

            <CharacterBuildGuideCard character={wb.selectedChar} profile={wb.profile} />
          </div>

          <EchoVerdictPanel
            character={wb.selectedChar}
            echoCost={wb.echoCost}
            mainStat={wb.resolvedMainStat}
            evaluation={wb.evaluation}
            savedEchoes={wb.savedEchoes}
            loadoutItems={wb.currentLoadoutItems}
            loadoutIds={wb.currentLoadoutIds}
            loadoutSummary={wb.loadoutSummary}
            hasPastEcho={Boolean(wb.pastEcho)}
            pastEchoId={wb.pastEcho?.id}
            onSaveEcho={wb.handleSaveEcho}
            onAddToLoadout={wb.handleAddToLoadout}
            onPinPastEcho={wb.handlePinCurrentAsPast}
            onPinShelfAsPast={wb.handlePinShelfAsPast}
            onLoadEcho={wb.handleLoadEcho}
            onToggleLoadout={wb.handleToggleLoadout}
            onRemoveEcho={wb.handleRemoveEcho}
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
