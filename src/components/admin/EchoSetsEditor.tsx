import { Trash2, Plus, Layers } from 'lucide-react';
import { inputCls, labelCls } from './editorOptions';
import type { DraftFields } from '../../hooks/admin/useCharacterEditor';

export function EchoSetsEditor({ draftChar, setDraftChar }: DraftFields) {
  return (
    <div className="space-y-3 pt-4 border-t border-white/[0.08]">
      <div className="flex items-center justify-between">
        <h3 className="text-sm font-black uppercase tracking-wider text-accent-light flex items-center gap-2">
          <Layers size={15} />
          <span>
            Лучшие наборы Эхо: Схема Cost, Мейн-статы и Приоритет саб-статов ({draftChar.echoSets?.length ?? 0})
          </span>
        </h3>
        <button
          type="button"
          onClick={() =>
            setDraftChar({
              ...draftChar,
              echoSets: [
                ...(draftChar.echoSets ?? []),
                {
                  name: 'Новый набор Эхо (5pc)',
                  cost4: 'Главное Эхо Cost 4',
                  costLayout: '4-3-3-1-1',
                  cost4Main: 'Crit Rate / Crit DMG',
                  cost3Main: `${draftChar.element} DMG% / ATK%`,
                  cost1Main: 'ATK% / ATK%',
                  substatsPriority:
                    'Crit Rate = Crit DMG > ATK% > Energy Regen',
                  description: 'Описание бонуса 2pc и 5pc',
                  substats: ['Crit Rate', 'Crit DMG', 'ATK%'],
                },
              ],
            })
          }
          className="flex items-center gap-1 px-3 py-1.5 rounded-xl bg-accent/20 text-accent-light text-xs font-extrabold cursor-pointer"
        >
          <Plus size={14} /> Добавить сет Эхо
        </button>
      </div>

      {draftChar.echoSets?.map((es: any, idx: number) => (
        <div
          key={idx}
          className="p-4 rounded-2xl bg-black/40 border border-white/[0.07] space-y-3"
        >
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <label className="block">
              <span className={labelCls}>Название набора Эхо</span>
              <input
                value={es.name ?? ''}
                onChange={(e) => {
                  const next = [...draftChar.echoSets];
                  next[idx] = { ...es, name: e.target.value };
                  setDraftChar({ ...draftChar, echoSets: next });
                }}
                placeholder="Sun-sinking Eclipse (5pc)"
                className={inputCls}
              />
            </label>

            <label className="block">
              <span className={labelCls}>Главное Эхо в 1-м слоте (Cost 4)</span>
              <input
                value={es.cost4 ?? ''}
                onChange={(e) => {
                  const next = [...draftChar.echoSets];
                  next[idx] = { ...es, cost4: e.target.value };
                  setDraftChar({ ...draftChar, echoSets: next });
                }}
                placeholder="Nightmare: Crownless"
                className={inputCls}
              />
            </label>

            <div className="flex items-end gap-2">
              <label className="block flex-1">
                <span className="block text-[11px] font-extrabold uppercase tracking-wider text-amber-300 mb-1.5">
                  Схема Cost
                </span>
                <input
                  value={es.costLayout ?? '4-3-3-1-1'}
                  onChange={(e) => {
                    const next = [...draftChar.echoSets];
                    next[idx] = { ...es, costLayout: e.target.value };
                    setDraftChar({ ...draftChar, echoSets: next });
                  }}
                  placeholder="4-3-3-1-1 или 4-4-1-1-1"
                  className={inputCls}
                />
              </label>
              <button
                type="button"
                onClick={() =>
                  setDraftChar({
                    ...draftChar,
                    echoSets: draftChar.echoSets.filter(
                      (_: any, i: number) => i !== idx,
                    ),
                  })
                }
                className="p-2.5 text-gray-500 hover:text-rose-400 cursor-pointer"
              >
                <Trash2 size={16} />
              </button>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <label className="block">
              <span className={labelCls}>Мейн-стат Cost 4</span>
              <input
                value={es.cost4Main ?? 'Crit Rate / Crit DMG'}
                onChange={(e) => {
                  const next = [...draftChar.echoSets];
                  next[idx] = { ...es, cost4Main: e.target.value };
                  setDraftChar({ ...draftChar, echoSets: next });
                }}
                placeholder="Crit Rate / Crit DMG"
                className={inputCls}
              />
            </label>

            <label className="block">
              <span className={labelCls}>Мейн-стат Cost 3</span>
              <input
                value={
                  es.cost3Main ?? `${draftChar.element} DMG% / ATK%`
                }
                onChange={(e) => {
                  const next = [...draftChar.echoSets];
                  next[idx] = { ...es, cost3Main: e.target.value };
                  setDraftChar({ ...draftChar, echoSets: next });
                }}
                placeholder="Havoc DMG% / ATK%"
                className={inputCls}
              />
            </label>

            <label className="block">
              <span className={labelCls}>Мейн-стат Cost 1</span>
              <input
                value={es.cost1Main ?? 'ATK%'}
                onChange={(e) => {
                  const next = [...draftChar.echoSets];
                  next[idx] = { ...es, cost1Main: e.target.value };
                  setDraftChar({ ...draftChar, echoSets: next });
                }}
                placeholder="ATK% / HP%"
                className={inputCls}
              />
            </label>
          </div>

          <label className="block">
            <span className={labelCls}>Приоритет саб-статов</span>
            <input
              value={
                es.substatsPriority ??
                (Array.isArray(es.substats)
                  ? es.substats.join(' > ')
                  : 'Crit Rate = Crit DMG > ATK% > Energy Regen')
              }
              onChange={(e) => {
                const next = [...draftChar.echoSets];
                next[idx] = {
                  ...es,
                  substatsPriority: e.target.value,
                };
                setDraftChar({ ...draftChar, echoSets: next });
              }}
              placeholder="Crit Rate = Crit DMG > ATK% > Basic Attack DMG% > ER%"
              className={inputCls}
            />
          </label>

          <label className="block">
            <span className={labelCls}>Описание бонуса сета</span>
            <input
              value={es.description || es.effect || ''}
              onChange={(e) => {
                const next = [...draftChar.echoSets];
                next[idx] = {
                  ...es,
                  description: e.target.value,
                  effect: e.target.value,
                };
                setDraftChar({ ...draftChar, echoSets: next });
              }}
              placeholder="Эффект набора 2pc / 5pc"
              className={inputCls}
            />
          </label>
        </div>
      ))}
    </div>
  );
}
