import { useMemo, useState } from 'react';
import { CheckCircle2, Sparkles, RotateCcw } from 'lucide-react';
import type { DamagePrefill } from '../../utils/echoScore';

interface Props {
  prefill?: { data: DamagePrefill; key: number } | null;
}

export function DamageCalculator({ prefill }: Props) {
  // Состояние Калькулятора урона
  const [baseAtk, setBaseAtk] = useState(2350);
  const [critRatePct, setCritRatePct] = useState(72);
  const [critDmgPct, setCritDmgPct] = useState(265);
  const [elemBonusPct, setElemBonusPct] = useState(82);
  const [skillMultPct, setSkillMultPct] = useState(420);
  const [appliedPrefillKey, setAppliedPrefillKey] = useState<number | null>(null);
  const [activePresetLabel, setActivePresetLabel] = useState<string | null>(null);

  if (prefill && prefill.key !== appliedPrefillKey) {
    setAppliedPrefillKey(prefill.key);
    setBaseAtk(prefill.data.baseAtk);
    setCritRatePct(prefill.data.critRatePct);
    setCritDmgPct(prefill.data.critDmgPct);
    setElemBonusPct(prefill.data.elemBonusPct);
    setActivePresetLabel(prefill.data.sourceLabel);
  }

  const resetDefaults = () => {
    setBaseAtk(2350);
    setCritRatePct(72);
    setCritDmgPct(265);
    setElemBonusPct(82);
    setSkillMultPct(420);
    setActivePresetLabel(null);
  };

  // Расчёт урона для вкладки 2
  const damageResult = useMemo(() => {
    const mult = skillMultPct / 100;
    const bonus = 1 + elemBonusPct / 100;
    const defFactor = 0.48; // стандартное сопротивление и защита босса 90 ур.
    const nonCrit = Math.round(baseAtk * mult * bonus * defFactor);
    const critHit = Math.round(nonCrit * (critDmgPct / 100));
    const clampedCr = Math.min(100, Math.max(0, critRatePct)) / 100;
    const avgDmg = Math.round(nonCrit * (1 - clampedCr) + critHit * clampedCr);
    return { nonCrit, critHit, avgDmg };
  }, [baseAtk, critRatePct, critDmgPct, elemBonusPct, skillMultPct]);

  return (
    <div className="grid grid-cols-1 lg:grid-cols-[1fr,340px] gap-6 items-start">
      <div className="glass-panel p-5 sm:p-6 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h3 className="text-lg font-bold text-ivory">Параметры атаки резонатора</h3>
          <button
            type="button"
            onClick={resetDefaults}
            className="text-xs text-gray-400 hover:text-ivory inline-flex items-center gap-1 focus-ring rounded-lg px-2 py-1"
          >
            <RotateCcw size={12} /> Сбросить
          </button>
        </div>

        {activePresetLabel && (
          <div className="px-3.5 py-2 rounded-xl border border-[rgb(var(--rim)/35%)] bg-[rgb(var(--rim)/10%)] text-xs text-[#f2d2b4] flex items-center gap-2">
            <Sparkles size={13} className="shrink-0" />
            <span>Подставлены статы комплекта: <strong>{activePresetLabel}</strong></span>
          </div>
        )}

        <label className="block">
          <div className="flex justify-between text-xs mb-1">
            <span className="text-gray-300 font-semibold">Итоговая Атака (ATK)</span>
            <span className="font-mono text-accent-light font-bold">{baseAtk}</span>
          </div>
          <input
            type="range"
            min={800}
            max={4500}
            step={25}
            value={baseAtk}
            onChange={(e) => setBaseAtk(Number(e.target.value))}
            className="w-full"
          />
        </label>

        <label className="block">
          <div className="flex justify-between text-xs mb-1">
            <span className="text-gray-300 font-semibold">Crit Rate (%)</span>
            <span className="font-mono text-accent-light font-bold">{critRatePct}%</span>
          </div>
          <input
            type="range"
            min={5}
            max={100}
            step={1}
            value={critRatePct}
            onChange={(e) => setCritRatePct(Number(e.target.value))}
            className="w-full"
          />
        </label>

        <label className="block">
          <div className="flex justify-between text-xs mb-1">
            <span className="text-gray-300 font-semibold">Crit DMG (%)</span>
            <span className="font-mono text-accent-light font-bold">{critDmgPct}%</span>
          </div>
          <input
            type="range"
            min={150}
            max={380}
            step={2}
            value={critDmgPct}
            onChange={(e) => setCritDmgPct(Number(e.target.value))}
            className="w-full"
          />
        </label>

        <label className="block">
          <div className="flex justify-between text-xs mb-1">
            <span className="text-gray-300 font-semibold">Бонус элементального и тип-урона (%)</span>
            <span className="font-mono text-accent-light font-bold">{elemBonusPct}%</span>
          </div>
          <input
            type="range"
            min={0}
            max={200}
            step={2}
            value={elemBonusPct}
            onChange={(e) => setElemBonusPct(Number(e.target.value))}
            className="w-full"
          />
        </label>

        <label className="block">
          <div className="flex justify-between text-xs mb-1">
            <span className="text-gray-300 font-semibold">Множитель навыка / ульты (%)</span>
            <span className="font-mono text-accent-light font-bold">{skillMultPct}%</span>
          </div>
          <input
            type="range"
            min={50}
            max={1500}
            step={10}
            value={skillMultPct}
            onChange={(e) => setSkillMultPct(Number(e.target.value))}
            className="w-full"
          />
        </label>
      </div>

      <div className="glass-panel p-6 space-y-4">
        <h4 className="text-base font-bold text-ivory flex items-center gap-2">
          <CheckCircle2 size={17} className="text-emerald-400" />
          <span>Расчёт по боссу 90 ур.</span>
        </h4>

        <div className="p-4 rounded-2xl border border-[rgb(var(--rim)/30%)] bg-bg-elevated text-center">
          <span className="ui-label uppercase block">
            Критический удар
          </span>
          <strong className="text-3xl font-bold text-ivory tabular-nums mt-1 block">
            {damageResult.critHit.toLocaleString('ru-RU')}
          </strong>
        </div>

        <div className="grid grid-cols-2 gap-3 text-center">
          <div className="p-3 rounded-xl bg-white/[0.04] border border-white/10">
            <span className="text-[10px] text-gray-400 uppercase font-bold block">
              Средний урон
            </span>
            <strong className="text-lg font-black text-white tabular-nums">
              {damageResult.avgDmg.toLocaleString('ru-RU')}
            </strong>
          </div>
          <div className="p-3 rounded-xl bg-white/[0.04] border border-white/10">
            <span className="text-[10px] text-gray-400 uppercase font-bold block">
              Без крита
            </span>
            <strong className="text-lg font-black text-gray-300 tabular-nums">
              {damageResult.nonCrit.toLocaleString('ru-RU')}
            </strong>
          </div>
        </div>
      </div>
    </div>
  );
}
