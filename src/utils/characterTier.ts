import type { Character, Tier } from '../data/types';
import { PRYDWEN_CHAR_META, type PrydwenRoleCol, type PrydwenTier } from '../data/prydwenMeta';

export const TOWER_TIERS: readonly PrydwenTier[] = ['T0', 'T0.5', 'T1', 'T1.5', 'T2', 'T3'];
export type TierMode = 'toa' | 'wastes';

function isRank(value: unknown): value is PrydwenTier {
  return TOWER_TIERS.some(tier => tier === value);
}

// Оценки старой шкалы не конвертируем в T0–T3 и не записываем в справочник Prydwen.
function resolveRank(override: unknown, base: PrydwenTier | undefined, legacy?: Tier) {
  if (isRank(override)) return override;
  if (isRank(base)) return base;
  return legacy && legacy !== '-' ? legacy : null;
}

export function getCharacterMeta(character: Character) {
  const saved = character.prydwenMeta;
  const base = PRYDWEN_CHAR_META[character.id];
  const legacy = character.metaRating;
  const fallbackColumn: PrydwenRoleCol = character.role === 'Main DPS' ? 'Main DPS'
    : character.role === 'Sub DPS' ? 'Hybrid / Sub DPS' : 'Support / Sustain';
  return {
    toa: resolveRank(saved?.toa, base?.toa, legacy?.tower),
    wastes: resolveRank(saved?.wastes, base?.wastes, legacy?.realm),
    column: saved?.column ?? base?.column ?? fallbackColumn,
    tags: Array.isArray(saved?.tags) ? saved.tags : base?.tags ?? [],
  };
}

export function getTowerTier(character: Character) {
  return getCharacterMeta(character).toa;
}

export function towerRank(character: Character) {
  const tier = getTowerTier(character);
  if (!tier) return TOWER_TIERS.length + 1;
  return isRank(tier) ? TOWER_TIERS.indexOf(tier) : TOWER_TIERS.length;
}
