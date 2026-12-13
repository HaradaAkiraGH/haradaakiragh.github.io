import type { Character } from '../data/types';
import { PRYDWEN_CHAR_META, type PrydwenCharEntry } from '../data/prydwenMeta';

export function getTowerTier(character: Character & { prydwenMeta?: Partial<PrydwenCharEntry> }) {
  const legacy = character.metaRating?.tower;
  return character.prydwenMeta?.toa || PRYDWEN_CHAR_META[character.id]?.toa || (legacy !== '-' ? legacy : null);
}
