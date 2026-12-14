import { useState } from 'react';
import { Layers } from 'lucide-react';
import { useCharacterCatalog } from '../hooks/useCharacterCatalog';
import { useDocumentMeta } from '../hooks/useDocumentMeta';
import { MemberPortrait } from '../components/characters/MemberPortrait';
import { SegmentedTabs } from '../components/ui/SegmentedTabs';
import { StellarMark } from '../components/ui/StellarMark';
import { ENGLISH_ECHO_SETS, PRYDWEN_TEAMS, type PrydwenRoleCol } from '../data/prydwenMeta';
import { getCharacterById } from '../data/characters';
import { getCharacterMeta, TOWER_TIERS, type TierMode } from '../utils/characterTier';
import { getCachedResonanceChains } from '../utils/pullMatch';
import '../components/characters/encyclopedia.css';
import '../components/characters/meta.css';

const COLUMNS: PrydwenRoleCol[] = ['Main DPS', 'Hybrid / Sub DPS', 'Support / Sustain'];
const SLOTS = ['Main DPS', 'Sub DPS', 'Sustain'];

export const MetaPage = () => {
  useDocumentMeta({
    title: 'Мета и Тир-лист Prydwen — Stellar Wiki',
    description: 'Тир-лист персонажей и команд Wuthering Waves для Башни невзгод и Свистящих пустошей.',
  });
  const characters = useCharacterCatalog();
  const [chains] = useState(getCachedResonanceChains);
  const [view, setView] = useState<'characters' | 'teams'>('characters');
  const [mode, setMode] = useState<TierMode>('toa');
  const [role, setRole] = useState<'all' | PrydwenRoleCol>('all');
  const [tag, setTag] = useState('');
  const columns = role === 'all' ? COLUMNS : [role];
  const roster = characters.map(character => ({ character, ...getCharacterMeta(character) }));
  const tags = [...new Set(roster.flatMap(entry => entry.tags))];
  const filtered = roster.filter(entry => columns.includes(entry.column) && (!tag || entry.tags.includes(tag)));
  const ranks = new Set(filtered.map(entry => entry[mode]));
  const tiers = [...TOWER_TIERS, 'S', 'A', 'B', 'C', null] as const;

  return (
    <div className="encyclopedia space-y-5">
      <section className="glass-panel archive-header amber-edge">
        <header className="meta-heading">
          <div>
            <p className="archive-eyebrow"><StellarMark size={16} /> Prydwen · Патч 3.7</p>
            <h1>Мета и тир-листы</h1>
          </div>
          <div className="meta-switches">
            <SegmentedTabs label="Вид тир-листа" value={view} onChange={setView}
              options={[{ value: 'characters', label: 'Тир-лист героев' }, { value: 'teams', label: 'Командный тир-лист' }]} />
            <SegmentedTabs label="Игровой режим" value={mode} onChange={setMode}
              options={[{ value: 'toa', label: 'Башня невзгод' }, { value: 'wastes', label: 'Свистящие пустоши' }]} />
          </div>
        </header>
        {view === 'characters' && (
          <div className="meta-filters">
            <div className="filter-line" role="group" aria-label="Роли">
              {(['all', ...COLUMNS] as const).map(col => (
                <button key={col} className="filter-pill" aria-pressed={role === col} onClick={() => setRole(col)}>
                  {col === 'all' ? 'Все роли' : col}
                </button>
              ))}
              <span className="ml-auto text-xs text-gray-300" aria-live="polite">Героев · {filtered.length}</span>
            </div>
            <div className="filter-line" role="group" aria-label="Механики">
              <span className="mr-1 text-xs text-gray-300">Механики</span>
              {tags.map(t => (
                <button className="mechanic" key={t} aria-pressed={tag === t} onClick={() => setTag(t === tag ? '' : t)}>{t}</button>
              ))}
            </div>
          </div>
        )}
      </section>
      {view === 'characters' ? (
        <div className="space-y-4">
          {tiers.map(tier => {
            if (!ranks.has(tier)) return null;
            const row = filtered.filter(entry => entry[mode] === tier);
            return (
              <section key={tier ?? 'none'} className="tier-row" data-tier={tier ?? 'none'}>
                <h2>{tier ?? 'Без оценки'}<span>{row.length}</span></h2>
                {columns.map(col => {
                  const entries = row.filter(entry => entry.column === col);
                  return (
                    <div className="tier-column" key={col} data-empty={!entries.length}>
                      <h3>{col}</h3>
                      <div className="tier-members">
                        {entries.map(({ character, tags }) => (
                          <MemberPortrait key={character.id} character={character} chain={chains[character.id]} caption={tags.join(' · ')} />
                        ))}
                      </div>
                      {!entries.length && <span className="text-sm text-gray-400">—</span>}
                    </div>
                  );
                })}
              </section>
            );
          })}
          {!filtered.length && (
            <div className="spec-panel space-y-4 text-center">
              <p>Нет героев с выбранной ролью и механикой</p>
              <button className="ui-primary" onClick={() => { setRole('all'); setTag(''); }}>Сбросить фильтры</button>
            </div>
          )}
        </div>
      ) : (
        <div className="space-y-4">
          {TOWER_TIERS.map(tier => {
            const group = PRYDWEN_TEAMS.filter(team => team[mode] === tier);
            if (!group.length) return null;
            return (
              <section key={tier} className="tier-row tier-row--teams" data-tier={tier}>
                <h2>{tier}<span>{group.length}</span></h2>
                <div className="tier-column">
                  <div className="squad-grid">
                    {group.map(team => (
                      <article key={team.id} className="squad">
                        <div className="flex items-start justify-between gap-3">
                          <div>
                            <h3>{team.name}</h3>
                            <p className="squad-subtitle">{team.archetype}</p>
                          </div>
                          <strong className="team-tier" data-tier={team[mode]}>{team[mode]}</strong>
                        </div>
                        <div className="filter-line">{team.tags.map(t => <span className="mechanic" key={t}>{t}</span>)}</div>
                        <div className="squad-members">
                          {team.members.map((id, idx) => {
                            const character = getCharacterById(id);
                            return character && <MemberPortrait key={id} character={character} chain={chains[id]} caption={SLOTS[idx]} />;
                          })}
                        </div>
                        <p className="squad-note">{team.note}</p>
                      </article>
                    ))}
                  </div>
                </div>
              </section>
            );
          })}
        </div>
      )}
      <section className="spec-panel space-y-4">
        <h2 className="flex items-center gap-2 text-xl font-bold"><Layers size={19} className="text-rim" /> Популярные наборы Эхо</h2>
        <div className="echo-popularity">
          {ENGLISH_ECHO_SETS.map(set => (
            <article key={set.name}>
              <h3>{set.name}<span>{set.usersCount} гер.</span></h3>
              <p>{set.sonata}</p>
              <p>{set.bestFor}</p>
            </article>
          ))}
        </div>
      </section>
    </div>
  );
};
