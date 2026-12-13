import { useMemo } from 'react';
import { Link } from 'react-router-dom';
import { Users } from 'lucide-react';
import type { Character } from '../../../data/types';
import { getCharacterById } from '../../../data/characters';
import { ImagePlaceholder } from '../../ui/ImagePlaceholder';
import { PRYDWEN_TAG_COLORS } from '../../../data/prydwenMeta';

export function TeamsTab({ character }: { character: Character }) {
  const charAny = character as any;

  // Команды, отсортированные по приоритету (Задача 7 и 8)
  const sortedTeams: any[] = useMemo(() => {
    const raw: any[] = Array.isArray(charAny.teams) ? [...charAny.teams] : [];
    return raw
      .map((t, idx) => ({
        ...t,
        priority: typeof t.priority === 'number' ? t.priority : idx + 1,
      }))
      .sort((a, b) => a.priority - b.priority);
  }, [charAny.teams]);

  return (
    <div className="space-y-4 animate-fade-in">
      <div className="glass-panel p-6 space-y-4">
        <div>
          <h2 className="text-xl font-black text-white flex items-center gap-2">
            <Users size={20} className="text-accent-light" />
            <span>Лучшие команды и синергия отрядов</span>
          </h2>
          <p className="text-xs text-gray-400 mt-0.5">
            Отряды отсортированы по приоритету эффективности с боевыми метками синергии
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {sortedTeams.map((team: any, idx: number) => {
            const priorityNum = team.priority ?? idx + 1;
            const teamTags: string[] = Array.isArray(team.tags) ? team.tags : [];
            const teamName =
              team.name || `Отряд #${priorityNum} (${character.name})`;
            const members: string[] = Array.isArray(team.members)
              ? team.members
              : [];

            return (
              <div
                key={idx}
                className="p-5 rounded-2xl bg-[#090a10]/90 border border-white/10 flex flex-col justify-between gap-4"
              >
                <div className="flex items-start justify-between gap-3">
                  <div className="space-y-1.5">
                    <div className="flex flex-wrap items-center gap-1.5">
                      <span
                        className={`px-2.5 py-0.5 rounded-lg text-xs font-black ${
                          priorityNum === 1
                            ? 'bg-amber-400 text-[#09090b]'
                            : 'bg-accent/20 text-accent-light border border-accent/40'
                        }`}
                      >
                        Приоритет #{priorityNum}
                      </span>

                      {teamTags.map((tag) => (
                        <span
                          key={tag}
                          className={`px-2 py-0.5 rounded-md text-[10px] font-extrabold uppercase border ${
                            PRYDWEN_TAG_COLORS[tag] ??
                            'bg-white/10 text-gray-200 border-white/15'
                          }`}
                        >
                          {tag}
                        </span>
                      ))}
                    </div>
                    <h3 className="text-base sm:text-lg font-black text-white">
                      {teamName}
                    </h3>
                  </div>
                </div>

                <div className="grid grid-cols-3 gap-2.5">
                  {members.map((memberId: string, mIdx: number) => {
                    const memberChar = getCharacterById(memberId);
                    const slotLabel =
                      mIdx === 0
                        ? 'Main DPS'
                        : mIdx === 1
                        ? 'Sub DPS / Amp'
                        : 'Support / Heal';

                    if (!memberChar) {
                      return (
                        <div
                          key={mIdx}
                          className="p-3 rounded-xl bg-black/50 border border-white/10 text-center"
                        >
                          <span className="text-xs font-bold text-gray-300 block">
                            {memberId}
                          </span>
                          <span className="text-[10px] text-gray-500">{slotLabel}</span>
                        </div>
                      );
                    }

                    return (
                      <Link
                        key={`${memberId}-${mIdx}`}
                        to={`/characters/${memberChar.id}`}
                        className="group p-2.5 rounded-2xl bg-black/55 hover:bg-[#141826] border border-white/[0.07] flex flex-col items-center text-center transition-all"
                      >
                        <ImagePlaceholder
                          id={memberChar.id}
                          initials={memberChar.name.slice(0, 2)}
                          element={memberChar.element}
                          variant="icon"
                          className="w-16 h-16 aspect-square rounded-xl object-cover mb-1.5"
                        />
                        <span className="text-xs font-extrabold text-white group-hover:text-accent-light truncate w-full">
                          {memberChar.name}
                        </span>
                        <span className="text-[10px] text-gray-400">{slotLabel}</span>
                      </Link>
                    );
                  })}
                </div>

                {(team.note || team.description) && (
                  <p className="text-xs text-gray-300 leading-relaxed pt-2 border-t border-white/[0.06]">
                    {team.note || team.description}
                  </p>
                )}
              </div>
            );
          })}

          {sortedTeams.length === 0 && (
            <p className="text-xs text-gray-400 col-span-full">
              Команды ещё не добавлены. Добавь их в Админке во вкладке «4. Команды и Ресурсы».
            </p>
          )}
        </div>
      </div>
    </div>
  );
}
