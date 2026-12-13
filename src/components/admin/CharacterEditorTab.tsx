import { Link } from 'react-router-dom';
import { Save, RotateCcw, Search, ExternalLink } from 'lucide-react';
import { ELEMENTS, WEAPON_LABELS } from '../../utils/constants';
import type { ElementType, WeaponType } from '../../data/types';
import { PRYDWEN_CHAR_META } from '../../data/prydwenMeta';
import { ImagePlaceholder } from '../ui/ImagePlaceholder';
import type { EditorModel } from '../../hooks/admin/useCharacterEditor';
import { GeneralEditor } from './GeneralEditor';
import { StatsEditor } from './StatsEditor';
import { WeaponsEditor } from './WeaponsEditor';
import { EchoSetsEditor } from './EchoSetsEditor';
import { TeamsEditor } from './TeamsEditor';
import { SkillsEditor } from './SkillsEditor';

export function CharacterEditorTab(props: EditorModel & { busy: boolean }) {
  const {
    customCharsList,
    localOverridesMap,
    serverEdits,
    charSearch,
    setCharSearch,
    charElFilter,
    setCharElFilter,
    selectedCharId,
    setSelectedCharId,
    editorSubTab,
    setEditorSubTab,
    draftChar,
    setDraftChar,
    rawJsonText,
    setRawJsonText,
    handleSaveEditedCharacter,
    handleResetCharacter,
    filteredSidebarChars,
    busy,
  } = props;
  const draft = { draftChar, setDraftChar };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-[300px,1fr] gap-6 items-start">
      <div className="glass-panel p-4 space-y-3">
        <div className="relative">
          <Search
            size={15}
            className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400"
          />
          <input
            type="text"
            value={charSearch}
            onChange={(e) => setCharSearch(e.target.value)}
            placeholder="Найти героя..."
            className="w-full pl-9 pr-3 py-2 bg-[#090b12] border border-white/10 rounded-xl text-xs text-ivory focus-ring"
          />
        </div>

        <div className="flex flex-wrap gap-1">
          <button
            type="button"
            onClick={() => setCharElFilter('all')}
            className={`px-2 py-1 rounded-lg text-[10px] font-extrabold cursor-pointer ${
              charElFilter === 'all'
                ? 'bg-accent/25 text-accent-light'
                : 'bg-white/[0.04] text-gray-400'
            }`}
          >
            Все
          </button>
          {(Object.keys(ELEMENTS) as ElementType[]).map((el) => (
            <button
              key={el}
              type="button"
              onClick={() => setCharElFilter(charElFilter === el ? 'all' : el)}
              className={`p-1 rounded-lg cursor-pointer ${
                charElFilter === el ? 'bg-accent/30' : 'bg-white/[0.04]'
              }`}
              title={ELEMENTS[el].label}
            >
              <img src={ELEMENTS[el].icon} alt="" className="w-3.5 h-3.5" />
            </button>
          ))}
        </div>

        <div className="space-y-1 max-h-[620px] overflow-y-auto pr-1">
          {filteredSidebarChars.map((c) => {
            const isSelected = c.id === selectedCharId;
            const isCustom = customCharsList.some((x) => x.id === c.id);
            const isEdited =
              Boolean(localOverridesMap[c.id]) || Boolean(serverEdits[c.id]);
            const pMeta = PRYDWEN_CHAR_META[c.id];

            return (
              <button
                key={c.id}
                type="button"
                onClick={() => setSelectedCharId(c.id)}
                className={`w-full flex items-center gap-2.5 p-2 rounded-xl text-left transition-all cursor-pointer ${
                  isSelected
                    ? 'bg-accent/25 text-white shadow-glow-sm'
                    : 'hover:bg-white/[0.05] text-gray-300'
                }`}
              >
                <ImagePlaceholder
                  id={c.id}
                  initials={c.name.slice(0, 2)}
                  element={c.element}
                  variant="icon"
                  className="w-9 h-9 aspect-square rounded-lg object-cover shrink-0"
                />
                <div className="flex-1 min-w-0">
                  <p className="text-xs font-extrabold truncate">{c.name}</p>
                  <p className="text-[10px] text-gray-400 truncate">
                    {ELEMENTS[c.element].label} · {pMeta?.toa ?? 'T1'}
                  </p>
                </div>
                {isCustom ? (
                  <span className="px-1.5 py-0.5 rounded bg-amber-400 text-[#09090b] text-[9px] font-black shrink-0">
                    NEW
                  </span>
                ) : isEdited ? (
                  <span className="w-2 h-2 rounded-full bg-emerald-400 shrink-0" />
                ) : null}
              </button>
            );
          })}
        </div>
      </div>

      <div className="glass-panel p-6 space-y-6 min-w-0 animate-fade-in">
        <div className="flex flex-wrap items-center justify-between gap-4 pb-4 border-b border-white/[0.08]">
          <div className="flex items-center gap-3.5">
            <ImagePlaceholder
              id={draftChar.id}
              initials={draftChar.name ? draftChar.name.slice(0, 2) : 'RE'}
              element={draftChar.element}
              variant="icon"
              className="w-14 h-14 aspect-square rounded-2xl object-cover"
            />
            <div>
              <div className="flex items-center gap-2">
                <h2 className="text-2xl font-black text-white">{draftChar.name}</h2>
                <span className="px-2 py-0.5 rounded-md bg-white/10 text-xs font-mono text-gray-300">
                  {draftChar.id}
                </span>
                <span className="px-2 py-0.5 rounded-md bg-amber-500/20 text-amber-300 text-xs font-black">
                  {draftChar.prydwenMeta?.toa ?? 'T0'}
                </span>
              </div>
              <p className="text-xs text-accent-light font-semibold mt-0.5">
                {draftChar.title} · {ELEMENTS[draftChar.element as ElementType]?.label} ·{' '}
                {WEAPON_LABELS[draftChar.weapon as WeaponType]}
              </p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <Link
              to={`/characters/${draftChar.id}`}
              className="flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-white/[0.06] hover:bg-white/[0.12] text-xs font-bold text-gray-200"
            >
              <ExternalLink size={14} />
              <span>Открыть карточку</span>
            </Link>

            <button
              type="button"
              onClick={handleResetCharacter}
              disabled={busy}
              className="flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-rose-500/15 hover:bg-rose-500/25 text-xs font-bold text-rose-300 cursor-pointer disabled:opacity-50"
            >
              <RotateCcw size={14} />
              <span>Сбросить</span>
            </button>

            <button
              type="button"
              onClick={handleSaveEditedCharacter}
              disabled={busy}
              className="flex items-center gap-2 px-5 py-2 rounded-xl bg-gradient-to-r from-[#caa07d] to-[#f7ece6] text-[#09090b] text-xs font-black shadow-lg hover:brightness-105 cursor-pointer disabled:opacity-50"
            >
              <Save size={15} />
              <span>{busy ? 'Сохранение...' : 'Сохранить изменения'}</span>
            </button>
          </div>
        </div>

        <div className="flex flex-wrap gap-2">
          {(
            [
              { id: 'general', label: '1. Ракурс 3 Артов, Мета (T0–T3) и Лор' },
              { id: 'gear', label: `2. Оружие (% пользы), Эхо (Cost/Статы) и Lv.90` },
              { id: 'teams', label: `3. Команды (${draftChar.teams?.length ?? 0}), Приоритет и Ресурсы` },
              { id: 'skills', label: `4. Навыки (${draftChar.skills?.length ?? 0}) и Цепи S1–S6` },
              { id: 'json', label: '5. RAW JSON' },
            ] as const
          ).map((st) => (
            <button
              key={st.id}
              type="button"
              onClick={() => {
                if (st.id === 'json') {
                  setRawJsonText(JSON.stringify(draftChar, null, 2));
                }
                setEditorSubTab(st.id);
              }}
              className={`px-3.5 py-2 rounded-xl text-xs font-extrabold transition-all cursor-pointer ${
                editorSubTab === st.id
                  ? 'bg-accent/25 text-accent-light border border-accent/50'
                  : 'bg-white/[0.04] text-gray-400 hover:text-white'
              }`}
            >
              {st.label}
            </button>
          ))}
        </div>

        {editorSubTab === 'general' && <GeneralEditor {...props} />}
        {editorSubTab === 'gear' && (
          <div className="space-y-7 animate-fade-in">
            <StatsEditor {...draft} />
            <WeaponsEditor {...draft} />
            <EchoSetsEditor {...draft} />
          </div>
        )}
        {editorSubTab === 'teams' && (
          <TeamsEditor
            {...draft}
            customTeamTagInput={props.customTeamTagInput}
            setCustomTeamTagInput={props.setCustomTeamTagInput}
            moveTeamPriority={props.moveTeamPriority}
          />
        )}
        {editorSubTab === 'skills' && <SkillsEditor {...draft} />}
        {editorSubTab === 'json' && (
          <div className="space-y-3 animate-fade-in">
            <p className="text-xs text-gray-400">
              Прямое редактирование JSON-структуры персонажа «{draftChar.name}»:
            </p>
            <textarea
              rows={22}
              value={rawJsonText}
              onChange={(e) => setRawJsonText(e.target.value)}
              className="w-full bg-[#07080d] border border-white/15 rounded-2xl p-4 text-xs font-mono text-ivory leading-relaxed focus-ring"
            />
          </div>
        )}
      </div>
    </div>
  );
}
