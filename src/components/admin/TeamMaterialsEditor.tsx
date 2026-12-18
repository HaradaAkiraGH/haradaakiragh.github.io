import { Trash2 } from 'lucide-react';
import { inputCls, labelCls } from './editorOptions';
import type { DraftFields } from '../../hooks/admin/useCharacterEditor';

export function TeamMaterialsEditor({ draftChar, setDraftChar }: DraftFields) {
  return (
<div className="space-y-3 pt-4 border-t border-white/[0.08]">
        <div className="flex items-center justify-between">
          <span className={labelCls}>Материалы вознесения</span>
          <button
            type="button"
            onClick={() =>
              setDraftChar({
                ...draftChar,
                materials: [
                  ...(draftChar.materials ?? []),
                  { type: 'Ascension', name: 'Новый материал', count: '46' },
                ],
              })
            }
            className="text-xs font-extrabold text-accent-light hover:underline cursor-pointer"
          >
            + Добавить ресурс
          </button>
        </div>

        {draftChar.materials?.map((m: any, idx: number) => (
          <div
            key={idx}
            className="grid grid-cols-1 sm:grid-cols-4 gap-2.5 animate-fade-in"
          >
            <select
              value={m.type}
              onChange={(e) => {
                const next = [...draftChar.materials];
                next[idx] = { ...m, type: e.target.value as any };
                setDraftChar({ ...draftChar, materials: next });
              }}
              className={inputCls}
            >
              <option value="Ascension">Босс / Диковинка (Ascension)</option>
              <option value="Forte">Недельный / Форте (Forte)</option>
              <option value="Skill">Навыки / Враги (Skill)</option>
            </select>
            <input
              value={m.name ?? ''}
              onChange={(e) => {
                const next = [...draftChar.materials];
                next[idx] = { ...m, name: e.target.value };
                setDraftChar({ ...draftChar, materials: next });
              }}
              placeholder="Название материала"
              className={`${inputCls} sm:col-span-2`}
            />
            <div className="flex gap-2">
              <input
                value={m.count ?? ''}
                onChange={(e) => {
                  const next = [...draftChar.materials];
                  next[idx] = { ...m, count: e.target.value };
                  setDraftChar({ ...draftChar, materials: next });
                }}
                placeholder="Кол-во"
                className={inputCls}
              />
              <button
                type="button"
                onClick={() =>
                  setDraftChar({
                    ...draftChar,
                    materials: draftChar.materials.filter(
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
  );
}
