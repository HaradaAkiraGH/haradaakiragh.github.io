import type { CharacterRole } from '../../data/types';
import type { PrydwenTier, PrydwenRoleCol } from '../../data/prydwenMeta';

export const ROLES: CharacterRole[] = [
  'Main DPS',
  'Sub DPS',
  'Support',
  'Healer',
  'Defender',
];

export const PRYDWEN_TIERS: PrydwenTier[] = ['T0', 'T0.5', 'T1', 'T1.5', 'T2', 'T3'];
export const PRYDWEN_COLUMNS: PrydwenRoleCol[] = [
  'Main DPS',
  'Hybrid / Sub DPS',
  'Support / Sustain',
];
export const PRYDWEN_MECHANIC_TAGS = [
  'Bane',
  'Chafe',
  'Frazzle',
  'Erosion',
  'Burst',
  'Coord',
  'Amp',
  'Heal',
  'Shield',
  'AoE',
];
export const TEAM_PRESET_TAGS = [
  'Hypercarry',
  'Quickswap',
  'Dual DPS',
  'F2P',
  'BiS',
  'Bane',
  'Chafe',
  'Frazzle',
  'Erosion',
  'Burst',
  'AoE',
];

export const inputCls =
  'w-full bg-[#090b12]/90 border border-white/15 rounded-xl px-3.5 py-2.5 text-xs sm:text-sm text-ivory focus-ring';
export const labelCls =
  'block text-[11px] font-extrabold uppercase tracking-wider text-gray-400 mb-1.5';
