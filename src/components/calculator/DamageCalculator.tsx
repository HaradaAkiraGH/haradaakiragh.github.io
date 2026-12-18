import { useState } from 'react';
import { CheckCircle2, Sparkles, RotateCcw } from 'lucide-react';
import type { DamagePrefill } from '../../utils/echoScore';
import { ATTACK_TYPES, estimateAttack } from '../../utils/echoDamageScenario';
import { useLocalStorage } from '../../hooks/useLocalStorage';

type Stats = { baseAtk: number; critRatePct: number; critDmgPct: number; elemBonusPct: number; skillMultPct: number };
const DEFAULT: Stats = { baseAtk: 2350, critRatePct: 72, critDmgPct: 266, elemBonusPct: 82, skillMultPct: 420 };
const fields = [
  ['baseAtk', 'Итоговая атака (АТК)', 0, 10000, 1],
  ['critRatePct', 'Критический шанс (%)', 0, 100, 0.1],
  ['critDmgPct', 'Критический урон (%)', 100, 600, 0.1],
  ['elemBonusPct', 'Бонус стихии и выбранного типа атаки (%)', 0, 600, 0.1],
  ['skillMultPct', 'Множитель одного удара (%)', 0, 5000, 0.1],
] as const;
type Field = (typeof fields)[number];

function StatControl({ field: [key, title, min, max, step], value, onValue }: {
  field: Field; value: number; onValue: (key: keyof Stats, val: number) => void;
}) {
  const [draft, setDraft] = useState<string | null>(null);
  const commit = () => {
    if (draft !== null && draft.trim()) {
      const n = Number(draft.replace(',', '.'));
      if (Number.isFinite(n)) onValue(key, Math.min(max, Math.max(min, Math.round(n / step) * step)));
    }
    setDraft(null);
  };
  return <div>
    <div className="mb-1 flex items-center justify-between gap-2 text-xs">
      <label htmlFor={`damage-${key}`} className="font-semibold text-gray-300">{title}</label>
      <input aria-label={`Точное значение: ${title}`} inputMode="decimal" value={draft ?? value}
        onFocus={() => setDraft(String(value))} onChange={e => setDraft(e.target.value)}
        onBlur={commit} onKeyDown={e => {
          if (e.key === 'Enter') e.currentTarget.blur();
          if (e.key === 'Escape') { e.preventDefault(); setDraft(null); }
        }}
        className="w-20 rounded-lg border border-white/15 bg-bg px-2 py-1 text-right font-mono text-ivory focus-ring" />
    </div>
    <input id={`damage-${key}`} type="range" min={min} max={max} step={step} value={value}
      onChange={e => { setDraft(null); onValue(key, Number(e.target.value)); }} className="w-full" />
  </div>;
}

export function DamageCalculator({ prefill }: { prefill?: { data: DamagePrefill; key: number } | null }) {
  const [stats, setStats] = useState<Stats>(DEFAULT);
  const [applied, setApplied] = useState<number | null>(null);
  const [label, setLabel] = useState('');
  const [name, setName] = useState('');
  const [presets, setPresets] = useLocalStorage<{ name: string; stats: Stats }[]>('ww_damage_presets_v1', []);
  const [revision, setRevision] = useState(0);
  const [saveMessage, setSaveMessage] = useState('');

  if (prefill && applied !== prefill.key) {
    const { data } = prefill;
    setApplied(prefill.key);
    setStats({ baseAtk: Math.round(data.baseAtk), critRatePct: Number(data.critRatePct.toFixed(1)),
      critDmgPct: Number(data.critDmgPct.toFixed(1)), elemBonusPct: Number(data.elemBonusPct.toFixed(1)), skillMultPct: stats.skillMultPct });
    setLabel(`${data.sourceLabel} · ${ATTACK_TYPES[data.attackType]}`);
    setRevision(n => n + 1);
  }
  const applyStats = (values: Stats, tag: string) => {
    setStats(values); setLabel(tag); setRevision(n => n + 1);
  };
  const damage = estimateAttack(stats, stats.skillMultPct);
  const named = name.trim();
  return <div className="grid items-start gap-6 lg:grid-cols-[minmax(0,1fr),340px]">
    <div className="glass-panel space-y-4 p-5 sm:p-6">
      <header className="flex flex-wrap items-center justify-between gap-2">
        <h3 className="text-lg font-bold text-ivory">Параметры атаки резонатора</h3>
        <button type="button" className="ui-secondary focus-ring text-xs" onClick={() => applyStats(DEFAULT, '')}>
          <RotateCcw size={12} /> Сбросить</button>
      </header>
      {label && <p className="flex items-center gap-2 rounded-xl border border-white/10 p-3 text-xs text-accent-light">
        <Sparkles size={14} />{label}</p>}
      {fields.map(field => <StatControl key={`${field[0]}-${revision}`} field={field} value={stats[field[0]]}
        onValue={(key, n) => { setStats(s => ({ ...s, [key]: Number(n.toFixed(1)) })); setLabel('Пользовательские параметры'); }} />)}
      <details className="rounded-2xl border border-white/10 p-3">
        <summary className="cursor-pointer font-semibold text-sm">Мои сценарии оружия и отряда</summary>
        <p className="my-2 text-xs text-gray-300">Введите итоговые статы с нужными баффами и сохраните комбинацию в этом браузере.</p>
        <div className="flex flex-wrap gap-2">
          <input value={name} onChange={e => setName(e.target.value)} maxLength={70} aria-label="Название сценария"
            placeholder="Например: Камеллия · с баффом" className="min-w-0 flex-1 rounded-xl border border-white/10 bg-bg p-2 text-sm" />
          <button type="button" disabled={!named} className="ui-secondary text-xs focus-ring disabled:opacity-50" onClick={() => {
            if (presets.length >= 8 && !presets.some(p => p.name === named)) { setSaveMessage('Сохранено 8 сценариев. Сначала удалите ненужный.'); return; }
            try { setPresets([{ name: named, stats: { ...stats } }, ...presets.filter(p => p.name !== named)]); setSaveMessage('Сценарий сохранён.'); }
            catch { setSaveMessage('Не удалось записать сценарий в браузер.'); }
          }}>{presets.some(p => p.name === named) ? 'Обновить' : 'Сохранить'}</button>
        </div>
        <p role="status" className="text-xs text-gray-300">{saveMessage}</p>
        {presets.map(p => <div key={p.name} className="mt-2 flex min-w-0 items-center gap-2">
          <button type="button" className="ui-secondary min-w-0 break-all text-left text-xs" onClick={() => { applyStats(p.stats, p.name); setName(p.name); }}>{p.name}</button>
          <button type="button" aria-label={`Удалить сценарий ${p.name}`} className="text-xs text-gray-300" onClick={() => {
            try { setPresets(presets.filter(entry => entry.name !== p.name)); setSaveMessage('Сценарий удалён.'); }
            catch { setSaveMessage('Не удалось удалить сценарий.'); }
          }}>Убрать</button></div>)}
      </details>
    </div>
    <section className="glass-panel space-y-4 p-6">
      <h4 className="flex items-center gap-2 font-bold text-ivory"><CheckCircle2 size={17} className="text-emerald-400" /> Модель одного удара</h4>
      <p className="text-xs leading-relaxed text-gray-300">Скейл от АТК, общий множитель цели 0,48. Это сравнение при равных условиях, не точный DPS. Перенос Эхо использует базовую АТК 900 без бонусов оружия, союзников и сонаты.</p>
      <dl className="grid grid-cols-2 gap-3 text-center">
        {([['Критический удар', damage.critHit], ['Средний урон', damage.avgDmg], ['Без крита', damage.nonCrit]] as const).map(([title, n], i) =>
          <div key={title} className={`rounded-2xl border border-white/10 bg-white/[0.03] p-3 ${i === 0 ? 'col-span-2' : ''}`}>
            <dt className="ui-label">{title}</dt><dd className={`font-bold tabular-nums text-ivory ${i === 0 ? 'text-3xl' : 'text-lg'}`}>{Math.round(n).toLocaleString('ru-RU')}</dd>
          </div>)}
      </dl>
    </section>
  </div>;
}
