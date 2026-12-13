import { Trash2, Plus, ArrowUp, ArrowDown, Users } from 'lucide-react';
import { CHARACTERS } from '../../data/characters';
import { ELEMENTS } from '../../utils/constants';
import { TEAM_PRESET_TAGS, inputCls, labelCls } from './editorOptions';
import type { DraftFields, EditorModel } from '../../hooks/admin/useCharacterEditor';

type Props = DraftFields & Pick<EditorModel, 'customTeamTagInput' | 'setCustomTeamTagInput' | 'moveTeamPriority'>;

export function TeamsEditor({
  draftChar,
  setDraftChar,
  customTeamTagInput,
  setCustomTeamTagInput,
  moveTeamPriority,
}: Props) {
  return (
    <div className="space-y-6 animate-fade-in">
      <div className="space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <h3 className="text-sm font-black uppercase tracking-wider text-accent-light flex items-center gap-2">
              <Users size={16} />
              <span>
                Команды персонажа, Метки и Приоритет ({draftChar.teams?.length ?? 0})
              </span>
            </h3>
            <p className="text-xs text-gray-400">
              Добавляй отряды, выбирай 3 героев, ставь метки команды и меняй приоритет стрелками ↑ / ↓
            </p>
          </div>
          <button
            type="button"
            onClick={() =>
              setDraftChar({
                ...draftChar,
                teams: [
                  ...(draftChar.teams ?? []),
                  {
                    name: `Отряд #${(draftChar.teams?.length ?? 0) + 1}`,
                    priority: (draftChar.teams?.length ?? 0) + 1,
                    tags: ['Hypercarry'],
                    members: [draftChar.id, 'roccia', 'shorekeeper'],
                    note: 'Описание ротации и синергии команды',
                  },
                ],
              })
            }
            className="flex items-center gap-1.5 px-4 py-2 rounded-xl bg-gradient-to-r from-[#caa07d] to-[#f7ece6] text-[#09090b] text-xs font-black cursor-pointer"
          >
            <Plus size={15} />
            <span>Добавить команду</span>
          </button>
        </div>

        {(draftChar.teams ?? []).map((team: any, idx: number) => {
          const members: string[] = Array.isArray(team.members)
            ? team.members
            : [draftChar.id, '', ''];
          const tags: string[] = Array.isArray(team.tags) ? team.tags : [];

          return (
            <div
              key={idx}
              className="p-5 rounded-2xl bg-black/45 border border-white/10 space-y-4"
            >
              <div className="flex flex-wrap items-center justify-between gap-3 pb-3 border-b border-white/[0.07]">
                <div className="flex items-center gap-2">
                  <span className="px-3 py-1.5 rounded-xl bg-amber-400 text-[#09090b] text-xs font-black">
                    Приоритет #{team.priority ?? idx + 1}
                  </span>

                  <button
                    type="button"
                    onClick={() => moveTeamPriority(idx, -1)}
                    disabled={idx === 0}
                    className="p-2 rounded-xl bg-white/[0.06] hover:bg-white/[0.12] text-gray-200 disabled:opacity-30 cursor-pointer"
                  >
                    <ArrowUp size={14} />
                  </button>
                  <button
                    type="button"
                    onClick={() => moveTeamPriority(idx, 1)}
                    disabled={idx === (draftChar.teams?.length ?? 1) - 1}
                    className="p-2 rounded-xl bg-white/[0.06] hover:bg-white/[0.12] text-gray-200 disabled:opacity-30 cursor-pointer"
                  >
                    <ArrowDown size={14} />
                  </button>
                </div>

                <div className="flex-1 min-w-[220px]">
                  <input
                    value={team.name ?? ''}
                    onChange={(e) => {
                      const next = [...draftChar.teams];
                      next[idx] = { ...team, name: e.target.value };
                      setDraftChar({ ...draftChar, teams: next });
                    }}
                    placeholder="Название команды"
                    className={inputCls}
                  />
                </div>

                <button
                  type="button"
                  onClick={() =>
                    setDraftChar({
                      ...draftChar,
                      teams: draftChar.teams.filter(
                        (_: any, i: number) => i !== idx,
                      ),
                    })
                  }
                  className="p-2 text-gray-500 hover:text-rose-400 cursor-pointer"
                >
                  <Trash2 size={17} />
                </button>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                {[0, 1, 2].map((slotIdx) => (
                  <label key={slotIdx} className="block">
                    <span className={labelCls}>
                      Слот {slotIdx + 1}{' '}
                      {slotIdx === 0
                        ? '(Main DPS)'
                        : slotIdx === 1
                        ? '(Sub DPS / Amp)'
                        : '(Support / Sustain)'}
                    </span>
                    <select
                      value={members[slotIdx] ?? ''}
                      onChange={(e) => {
                        const nextMembers = [...members];
                        nextMembers[slotIdx] = e.target.value;
                        const nextTeams = [...draftChar.teams];
                        nextTeams[idx] = {
                          ...team,
                          members: nextMembers,
                        };
                        setDraftChar({ ...draftChar, teams: nextTeams });
                      }}
                      className={inputCls}
                    >
                      <option value="">— Выбери резонатора —</option>
                      {CHARACTERS.map((ch) => (
                        <option key={ch.id} value={ch.id}>
                          {ch.name} ({ELEMENTS[ch.element].label})
                        </option>
                      ))}
                    </select>
                  </label>
                ))}
              </div>

              <div className="space-y-2">
                <span className={labelCls}>
                  Метки команды (кликни для выбора или добавь свою метку)
                </span>
                <div className="flex flex-wrap items-center gap-1.5">
                  {TEAM_PRESET_TAGS.map((tTag) => {
                    const active = tags.includes(tTag);
                    return (
                      <button
                        key={tTag}
                        type="button"
                        onClick={() => {
                          const nextTags = active
                            ? tags.filter((x) => x !== tTag)
                            : [...tags, tTag];
                          const nextTeams = [...draftChar.teams];
                          nextTeams[idx] = { ...team, tags: nextTags };
                          setDraftChar({
                            ...draftChar,
                            teams: nextTeams,
                          });
                        }}
                        className={`px-2.5 py-1 rounded-lg text-[11px] font-extrabold border transition-all cursor-pointer ${
                          active
                            ? 'bg-accent/30 text-accent-light border-accent'
                            : 'bg-white/[0.04] text-gray-400 border-white/10 hover:text-white'
                        }`}
                      >
                        {tTag}
                      </button>
                    );
                  })}

                  {tags
                    .filter((x) => !TEAM_PRESET_TAGS.includes(x))
                    .map((customT) => (
                      <button
                        key={customT}
                        type="button"
                        onClick={() => {
                          const nextTags = tags.filter(
                            (x) => x !== customT,
                          );
                          const nextTeams = [...draftChar.teams];
                          nextTeams[idx] = { ...team, tags: nextTags };
                          setDraftChar({
                            ...draftChar,
                            teams: nextTeams,
                          });
                        }}
                        className="px-2.5 py-1 rounded-lg text-[11px] font-extrabold bg-amber-500/20 text-amber-300 border border-amber-400/40 cursor-pointer"
                      >
                        {customT} ×
                      </button>
                    ))}
                </div>

                <div className="flex gap-2 max-w-sm pt-1">
                  <input
                    type="text"
                    value={customTeamTagInput}
                    onChange={(e) =>
                      setCustomTeamTagInput(e.target.value)
                    }
                    placeholder="Своя метка (например: S0R1)..."
                    className={inputCls}
                  />
                  <button
                    type="button"
                    onClick={() => {
                      const val = customTeamTagInput.trim();
                      if (!val) return;
                      const nextTags = tags.includes(val)
                        ? tags
                        : [...tags, val];
                      const nextTeams = [...draftChar.teams];
                      nextTeams[idx] = { ...team, tags: nextTags };
                      setDraftChar({ ...draftChar, teams: nextTeams });
                      setCustomTeamTagInput('');
                    }}
                    className="px-3 py-2 rounded-xl bg-white/10 hover:bg-white/15 text-xs font-bold text-white shrink-0 cursor-pointer"
                  >
                    + Метка
                  </button>
                </div>
              </div>

              <label className="block">
                <span className={labelCls}>
                  Описание синергии и ротации команды
                </span>
                <textarea
                  rows={2}
                  value={team.note || team.description || ''}
                  onChange={(e) => {
                    const next = [...draftChar.teams];
                    next[idx] = {
                      ...team,
                      note: e.target.value,
                      description: e.target.value,
                    };
                    setDraftChar({ ...draftChar, teams: next });
                  }}
                  placeholder="Как работает эта пачка..."
                  className={inputCls}
                />
              </label>
            </div>
          );
        })}
      </div>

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
    </div>
  );
}
