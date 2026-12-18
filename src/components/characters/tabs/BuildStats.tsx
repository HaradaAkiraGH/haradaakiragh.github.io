import { ActivePill } from '../../ui/ActivePill';
import { useId, useState } from 'react';
import { Sliders } from 'lucide-react';
import type { Character, TargetStat } from '../../../data/types';
import { RESONATOR_REFERENCE } from '../../../data/resonatorReference';
import { previewBaseStats, type StatOverrides } from '../../../utils/resonatorStats';

const LEVELS = [1, 10, 20, 30, 40, 50, 60, 70, 80, 90];
type EditableTarget = Partial<TargetStat> & { name?: string; stat?: string; note?: string };
type CharacterWithOverrides = Character & { stats?: StatOverrides };

export type BuildProps = {
  character: Character;
  previewLevel: number;
  setPreviewLevel: (level: number) => void;
};

export function BuildStats({ character, previewLevel, setPreviewLevel }: BuildProps) {
  const id = useId();
  const [after, setAfter] = useState(true);
  const reference = RESONATOR_REFERENCE[character.id];
  const overrides = (character as CharacterWithOverrides).stats;
  const { numbers, er, estimated, hasStages, rank } = previewBaseStats(reference, overrides, previewLevel, after);
  const targets: EditableTarget[] = Array.isArray(character.targetStats) ? character.targetStats : [];
  const cards = ['Базовое HP', 'Атака', 'Защита', 'Восст. энергии'].map((label, i) => {
    const n = i === 3 ? er : numbers[i];
    return { label, text: n == null ? '—' : n.toLocaleString('ru-RU') + (i === 3 ? '%' : '') };
  });

  return (
    <section className="spec-panel space-y-5">
      <div className="stat-heading">
        <h2 className="flex items-center gap-2 font-bold"><Sliders size={19} />Характеристики</h2>
        <div className="level-control">
          <div className="flex items-center justify-between">
            <label htmlFor={id}>Уровень персонажа</label>
            <strong>{previewLevel} / 90</strong>
          </div>
          <input id={id} type="range" min={0} max={LEVELS.length - 1} step={1} value={LEVELS.indexOf(previewLevel)}
            aria-valuetext={`Уровень ${previewLevel}`} onChange={event => setPreviewLevel(LEVELS[Number(event.target.value)])}
            className="block w-full" />
          <div className="flex flex-wrap justify-between">
            {LEVELS.map(level => (
              <button className="relative isolate" type="button" key={level} aria-pressed={level === previewLevel}
                aria-label={`Уровень ${level}`} onClick={() => setPreviewLevel(level)}>
                {level === previewLevel && <ActivePill id={id} />}{level}
              </button>
            ))}
          </div>
        </div>
      </div>
      <div className="flex flex-wrap gap-2 items-center text-xs text-gray-300">
        {hasStages && <div role="group" aria-label="Стадия возвышения" className="filter-line">
          {[false, true].map(v => <button key={String(v)} type="button" className="filter-pill"
            aria-pressed={v === after} onClick={() => setAfter(v)}>{v ? 'После возвышения' : 'До возвышения'}</button>)}
        </div>}
        {rank != null && <span>Ранг возвышения: {rank}</span>}
      </div>
      <dl className="stat-grid" aria-live="polite">
        {cards.map(({ label, text }) => <div key={label} className="guide-item"><dt>{label}</dt><dd>{text}</dd></div>)}
      </dl>
      <p className="text-xs text-gray-300">
        {estimated ? 'Приближённый пересчёт между контрольными точками или для ручной правки. ' : ''}
        {reference ? <>Данные клиента 3.8.9, без оружия и Эхо. <a className="underline" target="_blank" rel="noreferrer"
          href={`https://yuanaruru.com/wuwa-wiki/resonators/${character.id}/`}>Таблица уровней</a>.</> : 'Для этого резонатора нет таблицы роста.'}
        {overrides && ' Сохранённые в редакторе значения имеют приоритет.'}
      </p>
      <h3 className="font-semibold">Целевые показатели с Эхо на 90 уровне</h3>
      {targets.length ? <dl className="stat-grid targets">
        {targets.map((st, idx) => <div key={idx} className="guide-item">
          <dt>{st.name || st.label || st.stat || 'Характеристика'}</dt><dd>{st.value ?? '—'}</dd>
          {st.note && <dd className="stat-note">{st.note}</dd>}
        </div>)}
      </dl> : <p className="text-sm text-gray-300">Для этой сборки целевые значения ещё не указаны. Приоритеты Эхо приведены ниже.</p>}
    </section>
  );
}
