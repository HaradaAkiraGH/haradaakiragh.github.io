import { Trash2, Plus } from 'lucide-react';
import { inputCls } from './editorOptions';
import type { DraftFields } from '../../hooks/admin/useCharacterEditor';

export function SkillsEditor({ draftChar, setDraftChar }: DraftFields) {
  return (
    <div className="space-y-6 animate-fade-in">
      <div className="space-y-3">
        <div className="flex items-center justify-between">
          <h3 className="text-sm font-black uppercase tracking-wider text-accent-light">
            Навыки резонатора ({draftChar.skills?.length ?? 0})
          </h3>
          <button
            type="button"
            onClick={() =>
              setDraftChar({
                ...draftChar,
                skills: [
                  ...(draftChar.skills ?? []),
                  {
                    type: 'Skill',
                    name: 'Новый навык',
                    description: 'Описание механики навыка',
                  },
                ],
              })
            }
            className="flex items-center gap-1 px-3 py-1.5 rounded-xl bg-accent/20 text-accent-light text-xs font-extrabold cursor-pointer"
          >
            <Plus size={14} /> Добавить навык
          </button>
        </div>

        {draftChar.skills?.map((sk: any, idx: number) => (
          <div
            key={idx}
            className="p-3.5 rounded-2xl bg-black/40 border border-white/[0.07] space-y-2.5 animate-fade-in"
          >
            <div className="flex gap-2.5">
              <select
                value={sk.type}
                onChange={(e) => {
                  const next = [...draftChar.skills];
                  next[idx] = { ...sk, type: e.target.value as any };
                  setDraftChar({ ...draftChar, skills: next });
                }}
                className="bg-[#090b12] border border-white/12 rounded-xl px-3 py-2 text-xs font-bold text-accent-light focus-ring"
              >
                <option value="Basic">Basic</option>
                <option value="Skill">Skill</option>
                <option value="Forte">Forte</option>
                <option value="Liberation">Liberation</option>
                <option value="Intro">Intro</option>
                <option value="Outro">Outro</option>
              </select>
              <input
                value={sk.name ?? ''}
                onChange={(e) => {
                  const next = [...draftChar.skills];
                  next[idx] = { ...sk, name: e.target.value };
                  setDraftChar({ ...draftChar, skills: next });
                }}
                placeholder="Название навыка"
                className={inputCls}
              />
              <button
                type="button"
                onClick={() =>
                  setDraftChar({
                    ...draftChar,
                    skills: draftChar.skills.filter(
                      (_: any, i: number) => i !== idx,
                    ),
                  })
                }
                className="p-2 text-gray-500 hover:text-rose-400 cursor-pointer"
              >
                <Trash2 size={16} />
              </button>
            </div>
            <textarea
              rows={2}
              value={sk.description ?? ''}
              onChange={(e) => {
                const next = [...draftChar.skills];
                next[idx] = { ...sk, description: e.target.value };
                setDraftChar({ ...draftChar, skills: next });
              }}
              className={inputCls}
            />
          </div>
        ))}
      </div>

      <div className="space-y-3 pt-4 border-t border-white/[0.08]">
        <div className="flex items-center justify-between">
          <h3 className="text-sm font-black uppercase tracking-wider text-amber-300">
            Резонансные цепи S1–S6 ({draftChar.constellations?.length ?? 0})
          </h3>
          <button
            type="button"
            onClick={() =>
              setDraftChar({
                ...draftChar,
                constellations: [
                  ...(draftChar.constellations ?? []),
                  {
                    name: `Цепь S${(draftChar.constellations?.length ?? 0) + 1}`,
                    description: 'Описание бонуса созвездия',
                  },
                ],
              })
            }
            className="flex items-center gap-1 px-3 py-1.5 rounded-xl bg-amber-500/20 text-amber-300 text-xs font-extrabold cursor-pointer"
          >
            <Plus size={14} /> Добавить цепь
          </button>
        </div>

        {draftChar.constellations?.map((con: any, idx: number) => (
          <div
            key={idx}
            className="p-3.5 rounded-2xl bg-black/40 border border-white/[0.07] space-y-2 animate-fade-in"
          >
            <div className="flex items-center gap-2.5">
              <span className="px-2.5 py-1.5 rounded-lg bg-amber-400 text-[#09090b] text-xs font-black select-none">
                S{idx + 1}
              </span>
              <input
                value={con.name ?? ''}
                onChange={(e) => {
                  const next = [...draftChar.constellations];
                  next[idx] = { ...con, name: e.target.value };
                  setDraftChar({ ...draftChar, constellations: next });
                }}
                className={inputCls}
              />
              <button
                type="button"
                onClick={() =>
                  setDraftChar({
                    ...draftChar,
                    constellations: draftChar.constellations.filter(
                      (_: any, i: number) => i !== idx,
                    ),
                  })
                }
                className="p-2 text-gray-500 hover:text-rose-400 cursor-pointer"
              >
                <Trash2 size={16} />
              </button>
            </div>
            <textarea
              rows={2}
              value={con.description ?? ''}
              onChange={(e) => {
                const next = [...draftChar.constellations];
                next[idx] = { ...con, description: e.target.value };
                setDraftChar({ ...draftChar, constellations: next });
              }}
              className={inputCls}
            />
          </div>
        ))}
      </div>
    </div>
  );
}
