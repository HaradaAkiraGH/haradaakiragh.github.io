import type { Character } from '../data/types';
import { getCharacterMeta } from './characterTier';
import { getCharacterArtUrls } from './adminStorage';

export function createEditorDraft(found: Character) {
  const cloned = JSON.parse(JSON.stringify(found)) as any;
  const artBundle = getCharacterArtUrls(found.id);
  const meta = getCharacterMeta(found);
  cloned.prydwenMeta = {
    ...cloned.prydwenMeta,
    toa: meta.toa ?? 'T0.5',
    wastes: meta.wastes ?? 'T0.5',
    column: meta.column,
    tags: [...meta.tags],
  };
  if (!cloned.stats) {
    cloned.stats = {
      hp: cloned.rarity === 5 ? 12450 : 10800,
      atk: cloned.rarity === 5 ? 435 : 375,
      def: cloned.rarity === 5 ? 1180 : 1040,
      energyRegen: 120,
    };
  }
  if (!Array.isArray(cloned.targetStats) || cloned.targetStats.length === 0) {
    cloned.targetStats = [
      { name: 'Crit Rate', value: '70–80%', note: 'Приоритет' },
      { name: 'Crit DMG', value: '260–285%', note: 'С учётом базовых 150%' },
      { name: 'ATK', value: '2150–2450+', note: 'На 90 ур.' },
      { name: 'Energy Regen', value: '120–130%', note: 'Ульта по КД' },
    ];
  }
  return { cloned, artBundle };
}
