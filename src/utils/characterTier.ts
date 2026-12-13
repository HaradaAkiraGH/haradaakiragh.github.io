import type { Character } from '../data/types';
import { PRYDWEN_CHAR_META, type PrydwenCharEntry } from '../data/prydwenMeta';

export function getTowerTier(character: Character & { prydwenMeta?: Partial<PrydwenCharEntry> }) {
  const legacy = character.metaRating?.tower;
  return character.prydwenMeta?.toa || PRYDWEN_CHAR_META[character.id]?.toa || (legacy !== '-' ? legacy : null);
}

export const TOWER_TIERS = ['T0', 'T0.5', 'T1', 'T1.5', 'T2', 'T3'] as const;

export function towerRank(character: Character) {
  const tier = getTowerTier(character);
  const rank = TOWER_TIERS.findIndex((value) => value === tier);
  return rank === -1 ? TOWER_TIERS.length : rank;
}
