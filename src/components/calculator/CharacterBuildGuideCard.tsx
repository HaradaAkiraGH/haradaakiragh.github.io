import { Sparkles, Layers } from 'lucide-react';
import type { Character } from '../../data/types';
import type { EchoCharacterProfile } from '../../utils/echoProfiles';
import { formatMainStatLabel } from '../../utils/echoScore';

interface Props {
  character: Character;
  profile: EchoCharacterProfile;
}

export function CharacterBuildGuideCard({ character, profile }: Props) {
  return (
    <section className="glass-panel p-5 space-y-4">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <span className="inline-flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-[0.16em] text-[#e0b892]">
            <Sparkles size={12} aria-hidden="true" /> Эталон под {character.name}
          </span>
          <p className="text-xs text-gray-300 mt-1">{profile.note}</p>
        </div>

        <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full border border-glass-border bg-bg-secondary text-xs font-semibold text-ivory max-w-full">
          <Layers size={13} className="text-[#e0b892] shrink-0" />
          <span className="leading-snug">{profile.sonataName}</span>
        </span>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5 text-xs">
        <div className="p-3 rounded-xl bg-bg-secondary/90 border border-glass-border">
          <span className="ui-label uppercase block">Cost 4 (Босс)</span>
          <span className="font-semibold text-ivory mt-1 block leading-snug">
            {profile.recommendedCost4.map((s) => formatMainStatLabel(s, character.element)).join(' / ')}
          </span>
          <span className="text-[11px] text-[#e0b892] mt-1 block leading-snug">{profile.cost4WeaponHint}</span>
          <span className="text-[11px] text-gray-400 mt-0.5 block leading-snug">{profile.cost4Echo}</span>
        </div>

        <div className="p-3 rounded-xl bg-bg-secondary/90 border border-glass-border">
          <span className="ui-label uppercase block">Cost 3 (×2)</span>
          <span className="font-semibold text-ivory mt-1 block leading-snug">
            {profile.recommendedCost3.map((s) => formatMainStatLabel(s, character.element)).join(' / ')}
          </span>
          <span className="text-[11px] text-gray-400 mt-1 block leading-snug">{profile.sonataSummary}</span>
        </div>

        <div className="p-3 rounded-xl bg-bg-secondary/90 border border-glass-border">
          <span className="ui-label uppercase block">Cost 1 (×2)</span>
          <span className="font-semibold text-ivory mt-1 block leading-snug">
            {profile.recommendedCost1.map((s) => formatMainStatLabel(s, character.element)).join(' / ')}
          </span>
          <span className="text-[11px] text-gray-400 mt-1 block">Схема Cost 12: 4-3-3-1-1</span>
        </div>
      </div>

      <div className="flex flex-wrap items-center gap-1.5 pt-1">
        <span className="ui-label uppercase mr-1">Приоритет сабстатов:</span>
        {profile.prioritySubstats.map((stat, idx) => (
          <span
            key={stat}
            className={`px-2.5 py-0.5 rounded-full border text-[11px] font-semibold ${
              idx < 2
                ? 'border-[rgb(var(--rim)/40%)] bg-[rgb(var(--rim)/12%)] text-[#f2d2b4]'
                : 'border-glass-border bg-white/[0.04] text-gray-300'
            }`}
          >
            {stat}
          </span>
        ))}
      </div>
    </section>
  );
}
