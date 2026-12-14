import { ActivePill } from '../../ui/ActivePill';
import { useId, useMemo } from 'react';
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
  const id = useId();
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
          name: t.name || t.label || t.stat || 'Стат',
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

  const stats = [
    ['Базовое HP', scaledStats.hp.toLocaleString('ru-RU')],
    ['Атака', scaledStats.atk.toLocaleString('ru-RU')],
    ['Защита', scaledStats.def.toLocaleString('ru-RU')],
    ['Восст. энергии', `${scaledStats.energyRegen}%`],
  ];

  return (
    <section className="spec-panel space-y-5">
      <div className="stat-heading">
        <h2 className="flex items-center gap-2 font-bold"><Sliders size={19} />Характеристики</h2>
        <div className="level-control">
          <div className="flex items-center justify-between">
            <label htmlFor="character-level">Уровень персонажа</label>
            <strong>{previewLevel} / 90</strong>
          </div>
          <input id="character-level" type="range" min={10} max={90} step={10} value={previewLevel}
            onChange={event => setPreviewLevel(Number(event.target.value))} className="block w-full" />
          <div className="flex justify-between">
            {Object.keys(LEVEL_MULTIPLIERS).map(level => (
              <button className="relative isolate" type="button" key={level} aria-pressed={Number(level) === previewLevel}
                onClick={() => setPreviewLevel(Number(level))}>
                {Number(level) === previewLevel && <ActivePill id={id} />}
                {level}
              </button>
            ))}
          </div>
        </div>
      </div>
      <dl className="stat-grid">
        {stats.map(([label, value]) => (
          <div key={label} className="guide-item">
            <dt>{label}</dt>
            <dd>{value}</dd>
          </div>
        ))}
      </dl>
      <h3 className="font-semibold">Целевые показатели с Эхо на 90 уровне</h3>
      <dl className="stat-grid targets">
        {targetStatsList.map((st, idx) => (
          <div key={idx} className="guide-item">
            <dt>{st.name}</dt>
            <dd>{st.value}</dd>
            {st.note && <dd className="stat-note">{st.note}</dd>}
          </div>
        ))}
      </dl>
    </section>
  );
}
