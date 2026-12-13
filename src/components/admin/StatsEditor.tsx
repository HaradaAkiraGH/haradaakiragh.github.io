import { Trash2, Plus } from 'lucide-react';
import { inputCls, labelCls } from './editorOptions';
import type { DraftFields } from '../../hooks/admin/useCharacterEditor';

export function StatsEditor({ draftChar, setDraftChar }: DraftFields) {
  return (
    <div className="p-5 rounded-2xl bg-black/45 border border-white/10 space-y-4">
      <h3 className="text-sm font-black uppercase tracking-wider text-accent-light">
        Базовые показатели на 90 ур. (от них работает ползунок 10–90 ур.)
      </h3>
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
        <label className="block">
          <span className={labelCls}>Базовое HP (Lv.90)</span>
          <input
            type="number"
            value={draftChar.stats?.hp ?? 12450}
            onChange={(e) =>
              setDraftChar({
                ...draftChar,
                stats: {
                  ...(draftChar.stats ?? {}),
                  hp: Number(e.target.value),
                },
              })
            }
            className={inputCls}
          />
        </label>
        <label className="block">
          <span className={labelCls}>Базовая ATK (Lv.90)</span>
          <input
            type="number"
            value={draftChar.stats?.atk ?? 435}
            onChange={(e) =>
              setDraftChar({
                ...draftChar,
                stats: {
                  ...(draftChar.stats ?? {}),
                  atk: Number(e.target.value),
                },
              })
            }
            className={inputCls}
          />
        </label>
        <label className="block">
          <span className={labelCls}>Базовая DEF (Lv.90)</span>
          <input
            type="number"
            value={draftChar.stats?.def ?? 1180}
            onChange={(e) =>
              setDraftChar({
                ...draftChar,
                stats: {
                  ...(draftChar.stats ?? {}),
                  def: Number(e.target.value),
                },
              })
            }
            className={inputCls}
          />
        </label>
        <label className="block">
          <span className={labelCls}>Базовый ER (%)</span>
          <input
            type="number"
            value={draftChar.stats?.energyRegen ?? 120}
            onChange={(e) =>
              setDraftChar({
                ...draftChar,
                stats: {
                  ...(draftChar.stats ?? {}),
                  energyRegen: Number(e.target.value),
                },
              })
            }
            className={inputCls}
          />
        </label>
      </div>

      <div className="space-y-2.5 pt-3 border-t border-white/[0.08]">
        <div className="flex items-center justify-between">
          <span className={labelCls}>
            Целевые показатели статов на 90 ур. (например: Crit Rate 70–80%)
          </span>
          <button
            type="button"
            onClick={() =>
              setDraftChar({
                ...draftChar,
                targetStats: [
                  ...(draftChar.targetStats ?? []),
                  { name: 'Новый стат', value: '100%', note: '' },
                ],
              })
            }
            className="flex items-center gap-1 px-3 py-1 rounded-xl bg-accent/20 text-accent-light text-xs font-extrabold cursor-pointer"
          >
            <Plus size={13} /> Добавить целевой стат
          </button>
        </div>

        {(draftChar.targetStats ?? []).map((ts: any, idx: number) => (
          <div key={idx} className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
            <input
              value={ts.name || ts.stat || ''}
              onChange={(e) => {
                const next = [...(draftChar.targetStats ?? [])];
                next[idx] = { ...ts, name: e.target.value, stat: e.target.value };
                setDraftChar({ ...draftChar, targetStats: next });
              }}
              placeholder="Характеристика (Crit Rate)"
              className={inputCls}
            />
            <input
              value={ts.value ?? ''}
              onChange={(e) => {
                const next = [...(draftChar.targetStats ?? [])];
                next[idx] = { ...ts, value: e.target.value };
                setDraftChar({ ...draftChar, targetStats: next });
              }}
              placeholder="Значение (70–80%)"
              className={inputCls}
            />
            <div className="flex gap-2">
              <input
                value={ts.note ?? ''}
                onChange={(e) => {
                  const next = [...(draftChar.targetStats ?? [])];
                  next[idx] = { ...ts, note: e.target.value };
                  setDraftChar({ ...draftChar, targetStats: next });
                }}
                placeholder="Заметка (Приоритет)"
                className={inputCls}
              />
              <button
                type="button"
                onClick={() =>
                  setDraftChar({
                    ...draftChar,
                    targetStats: draftChar.targetStats.filter(
                      (_: any, i: number) => i !== idx,
                    ),
                  })
                }
                className="p-2 text-gray-500 hover:text-rose-400 cursor-pointer"
              >
                <Trash2 size={16} />
              </button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
