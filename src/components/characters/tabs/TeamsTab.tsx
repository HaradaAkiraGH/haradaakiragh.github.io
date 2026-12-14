import { useState } from 'react';
import { Users } from 'lucide-react';
import type { Character, TeamComposition } from '../../../data/types';
import { getCharacterById } from '../../../data/characters';
import { getCachedResonanceChains } from '../../../utils/pullMatch';
import { MemberPortrait } from '../MemberPortrait';

type Team = TeamComposition & {
  priority?: number;
  name?: string;
  tags?: string[];
  note?: string;
  description?: string;
};

const slots = ['Main DPS', 'Sub DPS / Amp', 'Support / Heal'];

export function TeamsTab({ character }: { character: Character }) {
  const [chains] = useState(getCachedResonanceChains);
  const teams = (Array.isArray(character.teams) ? character.teams : [])
    .map((team: Team, idx) => ({ ...team, priority: team.priority ?? idx + 1 }))
    .sort((a, b) => a.priority - b.priority);

  return (
    <section className="spec-panel animate-fade-in space-y-4">
      <h2 className="flex items-center gap-2 font-bold">
        <Users size={20} /> Команды и синергия <span className="text-sm text-gray-300">{teams.length}</span>
      </h2>
      {!teams.length && <p className="text-sm text-gray-300">Для {character.name} пока нет рекомендованных команд.</p>}
      <div className="squad-grid">
        {teams.map((team, idx) => {
          const note = team.note || team.description || team.synergy;
          return (
            <article key={idx} className="squad">
              <div className="filter-line">
                <span className="squad-subtitle">Приоритет №{team.priority}</span>
                {team.tags?.map(tag => <span key={tag} className="mechanic">{tag}</span>)}
              </div>
              <h3>{team.name || team.role || `Отряд ${character.name}`}</h3>
              <div className="squad-members">
                {team.members?.map((id, index) => {
                  const member = getCharacterById(id);
                  return member
                    ? <MemberPortrait key={index} character={member} chain={chains[id]} caption={slots[index]} />
                    : <span className="text-xs text-gray-300" key={index}>{id} · {slots[index]}</span>;
                })}
              </div>
              {note && <p className="squad-note">{note}</p>}
            </article>
          );
        })}
      </div>
    </section>
  );
}
