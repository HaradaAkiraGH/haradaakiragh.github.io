import { useState } from 'react';
import { Layers, Sparkles, Users, Gem } from 'lucide-react';
import type { Character } from '../../data/types';
import { BuildTab } from './tabs/BuildTab';
import { TeamsTab } from './tabs/TeamsTab';
import { SkillsTab } from './tabs/SkillsTab';
import { MaterialsLoreTab } from './tabs/MaterialsLoreTab';

export const CharacterTabs = ({ character }: { character: Character }) => {
  const [activeTab, setActiveTab] = useState<
    'build' | 'skills' | 'teams' | 'materials'
  >('build');

  // Ползунок уровня персонажа: от 10 до 90 с шагом 10
  const [previewLevel, setPreviewLevel] = useState<number>(90);

  return (
    <div className="space-y-6">
      {/* Переключатель разделов гайда */}
      <div className="glass-panel p-2 flex flex-wrap gap-2">
        {(
          [
            { id: 'build', label: 'Билд: Эхо, Оружие и Статы', icon: Layers },
            { id: 'teams', label: `Команды и Синергия (${Array.isArray(character.teams) ? character.teams.length : 0})`, icon: Users },
            { id: 'skills', label: 'Навыки и Цепи S1–S6', icon: Sparkles },
            { id: 'materials', label: 'Вознесение и Лор', icon: Gem },
          ] as const
        ).map((tab) => {
          const Icon = tab.icon;
          const active = activeTab === tab.id;
          return (
            <button
              key={tab.id}
              type="button"
              onClick={() => setActiveTab(tab.id)}
              className={`flex items-center gap-2 px-4 py-2.5 rounded-xl text-xs sm:text-sm font-extrabold transition-all cursor-pointer ${
                active
                  ? 'bg-gradient-to-r from-[#caa07d] to-[#f7ece6] text-[#09090b] shadow-lg'
                  : 'bg-white/[0.04] hover:bg-white/[0.09] text-gray-300 hover:text-white'
              }`}
            >
              <Icon size={16} />
              <span>{tab.label}</span>
            </button>
          );
        })}
      </div>

      {activeTab === 'build' && (
        <BuildTab character={character} previewLevel={previewLevel} setPreviewLevel={setPreviewLevel} />
      )}
      {activeTab === 'teams' && <TeamsTab character={character} />}
      {activeTab === 'skills' && <SkillsTab character={character} />}
      {activeTab === 'materials' && <MaterialsLoreTab character={character} />}
    </div>
  );
};

export default CharacterTabs;
