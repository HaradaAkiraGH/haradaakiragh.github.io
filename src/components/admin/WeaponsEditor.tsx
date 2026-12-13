import { Trash2, Plus, Swords } from 'lucide-react';
import { inputCls, labelCls } from './editorOptions';
import type { DraftFields } from '../../hooks/admin/useCharacterEditor';

export function WeaponsEditor({ draftChar, setDraftChar }: DraftFields) {
  return (
    <div className="space-y-3">
      <div className="flex items-center justify-between">
        <h3 className="text-sm font-black uppercase tracking-wider text-accent-light flex items-center gap-2">
          <Swords size={15} />
          <span>Рекомендуемое оружие и % пользы ({draftChar.weapons?.length ?? 0})</span>
        </h3>
        <button
          type="button"
          onClick={() =>
            setDraftChar({
              ...draftChar,
              weapons: [
                ...(draftChar.weapons ?? []),
                {
                  name: 'Новое оружие',
                  stat: 'Crit Rate 24.3%',
                  percent: 90,
                  passive: 'Описание пассивного эффекта',
                  isBest: false,
                  rank: (draftChar.weapons?.length ?? 0) + 1,
                  note: 'Альтернатива',
                },
              ],
            })
          }
          className="flex items-center gap-1 px-3 py-1.5 rounded-xl bg-accent/20 text-accent-light text-xs font-extrabold cursor-pointer"
        >
          <Plus size={14} /> Добавить оружие
        </button>
      </div>

      {draftChar.weapons?.map((w: any, idx: number) => (
        <div
          key={idx}
          className="p-4 rounded-2xl bg-black/40 border border-white/[0.07] space-y-3"
        >
          <div className="grid grid-cols-1 sm:grid-cols-12 gap-3 items-end">
            <label className="block sm:col-span-4">
              <span className={labelCls}>Название оружия</span>
              <input
                value={w.name ?? ''}
                onChange={(e) => {
                  const next = [...draftChar.weapons];
                  next[idx] = { ...w, name: e.target.value };
                  setDraftChar({ ...draftChar, weapons: next });
                }}
                placeholder="Red Spring"
                className={inputCls}
              />
            </label>

            <label className="block sm:col-span-3">
              <span className={labelCls}>Главный стат</span>
              <input
                value={w.stat ?? ''}
                onChange={(e) => {
                  const next = [...draftChar.weapons];
                  next[idx] = { ...w, stat: e.target.value };
                  setDraftChar({ ...draftChar, weapons: next });
                }}
                placeholder="Crit Rate 24.3%"
                className={inputCls}
              />
            </label>

            <label className="block sm:col-span-2">
              <span className="block text-[11px] font-extrabold uppercase tracking-wider text-amber-300 mb-1.5">
                % Пользы
              </span>
              <input
                type="number"
                min={1}
                max={150}
                value={
                  typeof w.percent === 'number'
                    ? w.percent
                    : idx === 0
                    ? 100
                    : Math.max(70, 100 - idx * 8)
                }
                onChange={(e) => {
                  const next = [...draftChar.weapons];
                  next[idx] = {
                    ...w,
                    percent: Number(e.target.value),
                  };
                  setDraftChar({ ...draftChar, weapons: next });
                }}
                className={inputCls}
              />
            </label>

            <div className="sm:col-span-3 flex items-center gap-2">
              <input
                value={w.note ?? ''}
                onChange={(e) => {
                  const next = [...draftChar.weapons];
                  next[idx] = { ...w, note: e.target.value };
                  setDraftChar({ ...draftChar, weapons: next });
                }}
                placeholder="BiS / F2P"
                className={inputCls}
              />
              <button
                type="button"
                onClick={() =>
                  setDraftChar({
                    ...draftChar,
                    weapons: draftChar.weapons.filter(
                      (_: any, i: number) => i !== idx,
                    ),
                  })
                }
                className="p-2.5 text-gray-500 hover:text-rose-400 cursor-pointer shrink-0"
              >
                <Trash2 size={16} />
              </button>
            </div>
          </div>

          <input
            value={w.passive ?? ''}
            onChange={(e) => {
              const next = [...draftChar.weapons];
              next[idx] = { ...w, passive: e.target.value };
              setDraftChar({ ...draftChar, weapons: next });
            }}
            placeholder="Описание пассивки оружия"
            className={inputCls}
          />
        </div>
      ))}
    </div>
  );
}
