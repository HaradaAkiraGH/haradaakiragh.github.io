import { useMemo } from 'react';
import { Sliders } from 'lucide-react';
import type { Character } from '../../../data/types';

// Коэффициенты роста базовых статов от 10 до 90 уровня в Wuthering Waves
const LEVEL_MULTIPLIERS: Record<number, number> = {
  10: 0.16,
  20: 0.26,
  30: 0.37,
  40: 0.48,
  50: 0.6,
  60: 0.71,
  70: 0.81,
  80: 0.9,
  90: 1.0,
};

export type BuildProps = {
  character: Character;
  previewLevel: number;
  setPreviewLevel: (level: number) => void;
};

export function BuildStats({ character, previewLevel, setPreviewLevel }: BuildProps) {
  const charAny = character as any;

  // Базовые статы на 90 уровне (редактируются в админке)
  const baseStats90 = useMemo(() => {
    const raw = charAny.stats ?? {};
    return {
      hp: Number(raw.hp) || (character.rarity === 5 ? 12450 : 10800),
      atk: Number(raw.atk) || (character.rarity === 5 ? 435 : 375),
      def: Number(raw.def) || (character.rarity === 5 ? 1180 : 1040),
      energyRegen: Number(raw.energyRegen) || 120,
    };
  }, [charAny.stats, character.rarity]);

  // Пересчёт статов под выбранный ползунком уровень (10..90)
  const scaledStats = useMemo(() => {
    const mult = LEVEL_MULTIPLIERS[previewLevel] ?? 1;
    return {
      hp: Math.round(baseStats90.hp * mult),
      atk: Math.round(baseStats90.atk * mult),
      def: Math.round(baseStats90.def * mult),
      energyRegen: baseStats90.energyRegen,
    };
  }, [baseStats90, previewLevel]);

  // Целевые показатели статов (Target Stats)
  const targetStatsList: Array<{ name: string; value: string; note?: string }> =
    useMemo(() => {
      if (Array.isArray(charAny.targetStats) && charAny.targetStats.length > 0) {
        return charAny.targetStats.map((t: any) => ({
          name: t.name || t.stat || 'Стат',
          value: t.value || '—',
          note: t.note || '',
        }));
      }
      return [
        { name: 'Crit Rate', value: '70–80%', note: 'Приоритет' },
        { name: 'Crit DMG', value: '260–285%', note: 'С учётом базовых 150%' },
        { name: 'ATK', value: '2100–2450+', note: 'На 90 уровне' },
        { name: 'Energy Regen', value: '120–130%', note: 'Комфортный ультимейт' },
      ];
    }, [charAny.targetStats]);

  return (
    <div className="glass-panel p-6 space-y-5 solaris-crest">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 pb-4 border-b border-white/[0.08]">
        <div>
          <h2 className="text-xl font-black text-white flex items-center gap-2">
            <Sliders size={20} className="text-accent-light" />
            <span>Характеристики и Целевые показатели (Ур. {previewLevel})</span>
          </h2>
          <p className="text-xs text-gray-400 mt-0.5">
            Передвигай ползунок с шагом 10 уровней, чтобы посмотреть рост характеристик резонатора
          </p>
        </div>

        {/* Ползунок уровней 10 - 90 (шаг 10) */}
        <div className="w-full md:w-80 p-3.5 rounded-2xl bg-[#090b12]/90 border border-white/10 space-y-2">
          <div className="flex items-center justify-between text-xs font-extrabold">
            <span className="text-gray-400">Уровень персонажа:</span>
            <span className="px-2.5 py-0.5 rounded-lg bg-accent/25 text-accent-light font-mono">
              Lv. {previewLevel} / 90
            </span>
          </div>
          <input
            type="range"
            min={10}
            max={90}
            step={10}
            value={previewLevel}
            onChange={(e) => setPreviewLevel(Number(e.target.value))}
            className="w-full accent-[#caa07d] cursor-pointer"
          />
          <div className="flex justify-between text-[10px] font-mono text-gray-500 px-0.5">
            {[10, 20, 30, 40, 50, 60, 70, 80, 90].map((lvl) => (
              <button
                key={lvl}
                type="button"
                onClick={() => setPreviewLevel(lvl)}
                className={`hover:text-white cursor-pointer ${
                  previewLevel === lvl ? 'text-accent-light font-black' : ''
                }`}
              >
                {lvl}
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* 4 плитки базовых статов на выбранном уровне */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3.5">
        <div className="p-4 rounded-2xl bg-[#090a10]/85 border border-white/[0.08]">
          <span className="text-[11px] font-bold uppercase tracking-wider text-gray-400 block">
            Базовое HP (Lv.{previewLevel})
          </span>
          <strong className="text-2xl font-black text-emerald-300 tabular-nums mt-1 block">
            {scaledStats.hp.toLocaleString('ru-RU')}
          </strong>
        </div>
        <div className="p-4 rounded-2xl bg-[#090a10]/85 border border-white/[0.08]">
          <span className="text-[11px] font-bold uppercase tracking-wider text-gray-400 block">
            Базовая Атака (Lv.{previewLevel})
          </span>
          <strong className="text-2xl font-black text-amber-300 tabular-nums mt-1 block">
            {scaledStats.atk.toLocaleString('ru-RU')}
          </strong>
        </div>
        <div className="p-4 rounded-2xl bg-[#090a10]/85 border border-white/[0.08]">
          <span className="text-[11px] font-bold uppercase tracking-wider text-gray-400 block">
            Базовая Защита (Lv.{previewLevel})
          </span>
          <strong className="text-2xl font-black text-sky-300 tabular-nums mt-1 block">
            {scaledStats.def.toLocaleString('ru-RU')}
          </strong>
        </div>
        <div className="p-4 rounded-2xl bg-[#090a10]/85 border border-white/[0.08]">
          <span className="text-[11px] font-bold uppercase tracking-wider text-gray-400 block">
            Восст. энергии (ER)
          </span>
          <strong className="text-2xl font-black text-purple-300 tabular-nums mt-1 block">
            {scaledStats.energyRegen}%
          </strong>
        </div>
      </div>

      {/* Целевые показатели статов на 90 ур. (финальная сборка с Эхо и оружием) */}
      <div className="pt-2 space-y-3">
        <h3 className="text-xs font-black uppercase tracking-wider text-accent-light">
          Целевые показатели статов в готовом билде (Lv. 90 с Эхо)
        </h3>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
          {targetStatsList.map((st, idx) => (
            <div
              key={idx}
              className="p-3.5 rounded-2xl bg-white/[0.03] border border-white/10 flex flex-col justify-between"
            >
              <span className="text-xs font-bold text-gray-400">{st.name}</span>
              <span className="text-lg font-black text-white mt-1">{st.value}</span>
              {st.note && (
                <span className="text-[11px] text-accent-light/90 mt-1">
                  {st.note}
                </span>
              )}
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
