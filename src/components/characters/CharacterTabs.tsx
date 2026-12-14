import { useState } from 'react';
import { Layers, Sparkles, Users, Gem } from 'lucide-react';
import type { Character } from '../../data/types';
import { SegmentedTabs } from '../ui/SegmentedTabs';
import { BuildTab } from './tabs/BuildTab';
import { TeamsTab } from './tabs/TeamsTab';
import { SkillsTab } from './tabs/SkillsTab';
import { MaterialsLoreTab } from './tabs/MaterialsLoreTab';

export const CharacterTabs = ({ character }: { character: Character }) => {
  const [activeTab, setActiveTab] = useState<'build' | 'skills' | 'teams' | 'materials'>('build');
  const [previewLevel, setPreviewLevel] = useState(90);

  return (
    <div className="guide-tabs space-y-4">
      <SegmentedTabs label="Разделы персонажа" value={activeTab} onChange={setActiveTab}
        options={[
          { value: 'build', label: <><Layers size={16} />Билд и статы</> },
          { value: 'teams', label: <><Users size={16} />Команды и синергия</> },
          { value: 'skills', label: <><Sparkles size={16} />Навыки и цепи</> },
          { value: 'materials', label: <><Gem size={16} />Вознесение и лор</> },
        ]} />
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
