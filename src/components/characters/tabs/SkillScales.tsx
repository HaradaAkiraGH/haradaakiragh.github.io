import { RESONATOR_REFERENCE } from '../../../data/resonatorReference';

const KINDS = ['Базовая атака', 'Навык резонанса', 'Освобождение резонанса', 'Контур Форте'];
const LABELS: Record<string, string> = {
  'Stage 1 DMG': 'Урон первого удара', 'Basic Attack Stage 1 DMG': 'Урон первого удара',
  'Basic Attack 1 DMG': 'Урон первого удара', 'Skill DMG': 'Урон навыка', 'Skill Damage': 'Урон навыка',
  Healing: 'Лечение', 'Basic Attack Stage 1': 'Первый удар', 'Heavy Attack DMG': 'Урон тяжёлой атаки',
};

export function SkillScales({ id }: { id: string }) {
  const rows = RESONATOR_REFERENCE[id]?.samples;
  if (!rows?.length) return null;
  return <section className="spec-panel space-y-3">
    <h2 className="font-bold">Множители навыков</h2>
    <p className="text-sm text-gray-300">По одному эффекту из каждого раздела. Это коэффициенты, а не итоговый урон ротации.</p>
    <table className="skill-scale-table">
      <thead><tr><th scope="col">Навык и эффект</th><th scope="col">Ур. 1</th><th scope="col">Ур. 10</th></tr></thead>
      <tbody>{rows.map(([group, label, low, high]) => <tr key={group}>
        <th scope="row">{KINDS[group]}<small>{LABELS[label] ?? label}</small></th><td>{low}</td><td>{high}</td>
      </tr>)}</tbody>
    </table>
    <a className="text-xs text-accent-light underline" href={`https://yuanaruru.com/wuwa-wiki/resonators/${id}/#skills`}
      target="_blank" rel="noreferrer">Все коэффициенты · версия 3.8.9</a>
  </section>;
}
