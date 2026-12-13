import { Sparkles, Shield } from 'lucide-react';
import type { Character } from '../../../data/types';

export function SkillsTab({ character }: { character: Character }) {
  const charAny = character as any;

  // Навыки и цепи S1–S6
  const skillsList: any[] = Array.isArray(charAny.skills) ? charAny.skills : [];
  const constellationsList: any[] = Array.isArray(charAny.constellations)
    ? charAny.constellations
    : [];
  const skillPriorityList: any[] = Array.isArray(charAny.skillPriority)
    ? charAny.skillPriority
    : [];

  return (
    <div className="space-y-6 animate-fade-in">
      {skillPriorityList.length > 0 && (
        <div className="glass-panel p-6 space-y-3">
          <h2 className="text-lg font-black text-white">
            Приоритет прокачки навыков Форте
          </h2>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            {skillPriorityList.map((sp: any, idx: number) => (
              <div
                key={idx}
                className="p-3.5 rounded-2xl bg-[#090a10]/85 border border-white/10 flex items-center justify-between"
              >
                <div>
                  <span className="text-xs font-extrabold text-white block">
                    {sp.name || sp.skill}
                  </span>
                  {sp.level && (
                    <span className="text-[11px] text-gray-400">
                      Рекомендуемый ур.: {sp.level}
                    </span>
                  )}
                </div>
                <span className="text-amber-300 text-xs font-black">
                  {'★'.repeat(Number(sp.priority) || 5)}
                </span>
              </div>
            ))}
          </div>
        </div>
      )}

      <div className="glass-panel p-6 space-y-4">
        <h2 className="text-xl font-black text-white flex items-center gap-2">
          <Sparkles size={20} className="text-accent-light" />
          <span>Активные навыки и Контур Форте</span>
        </h2>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {skillsList.map((sk: any, idx: number) => (
            <div
              key={idx}
              className="p-4 rounded-2xl bg-[#090a10]/90 border border-white/10 space-y-2"
            >
              <div className="flex items-center justify-between gap-2">
                <span className="px-2.5 py-0.5 rounded-lg bg-accent/20 text-accent-light text-[10px] font-black uppercase tracking-wider">
                  {sk.type || 'Skill'}
                </span>
              </div>
              <h3 className="text-base font-black text-white">{sk.name}</h3>
              <p className="text-xs text-gray-300 leading-relaxed">
                {sk.description}
              </p>
            </div>
          ))}
        </div>
      </div>

      <div className="glass-panel p-6 space-y-4">
        <h2 className="text-xl font-black text-white flex items-center gap-2">
          <Shield size={20} className="text-amber-300" />
          <span>Резонансные цепи (Созвездия S1–S6)</span>
        </h2>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-3.5">
          {constellationsList.map((con: any, idx: number) => (
            <div
              key={idx}
              className="p-4 rounded-2xl bg-[#090a10]/90 border border-white/10 flex items-start gap-3.5"
            >
              <span className="px-3 py-1.5 rounded-xl bg-amber-400 text-[#09090b] text-xs font-black shrink-0">
                S{con.level ?? idx + 1}
              </span>
              <div className="space-y-1">
                <h3 className="text-sm font-black text-white">{con.name}</h3>
                <p className="text-xs text-gray-300 leading-relaxed">
                  {con.description}
                </p>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
