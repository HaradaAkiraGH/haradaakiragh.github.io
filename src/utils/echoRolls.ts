import { ECHO_ELEMENTS, elementMain } from './echoElements';
import type { EchoCharacterProfile } from './echoProfiles';

/* ---------- Справочник 13 сабстатов Эхо с точными игровыми роллами WuWa ---------- */
export interface SubstatDef {
  id: string;
  label: string;
  shortLabel: string;
  rolls: readonly number[];
  defaultIdx: number;
  unit: string;
}

export const SUBSTATS: readonly SubstatDef[] = [
  { id: 'cr', label: 'Крит. шанс', shortLabel: 'Крит. шанс', rolls: [6.3, 6.9, 7.5, 8.1, 8.7, 9.3, 9.9, 10.5], defaultIdx: 4, unit: '%' },
  { id: 'cd', label: 'Крит. урон', shortLabel: 'Крит. урон', rolls: [12.6, 13.8, 15.0, 16.2, 17.4, 18.6, 19.8, 21.0], defaultIdx: 4, unit: '%' },
  { id: 'atk_pct', label: 'Сила атаки %', shortLabel: 'АТК%', rolls: [6.4, 7.1, 7.9, 8.6, 9.4, 10.1, 10.9, 11.6], defaultIdx: 3, unit: '%' },
  { id: 'er', label: 'Восст. энергии', shortLabel: 'ER%', rolls: [6.8, 7.6, 8.4, 9.2, 10.0, 10.8, 11.6, 12.4], defaultIdx: 3, unit: '%' },
  { id: 'basic_dmg', label: 'Бонус базовой атаки', shortLabel: 'Баз.%', rolls: [6.4, 7.1, 7.9, 8.6, 9.4, 10.1, 10.9, 11.6], defaultIdx: 3, unit: '%' },
  { id: 'heavy_dmg', label: 'Бонус тяжёлой атаки', shortLabel: 'Тяж.%', rolls: [6.4, 7.1, 7.9, 8.6, 9.4, 10.1, 10.9, 11.6], defaultIdx: 3, unit: '%' },
  { id: 'skill_dmg', label: 'Бонус навыка Резонанса', shortLabel: 'Навык%', rolls: [6.4, 7.1, 7.9, 8.6, 9.4, 10.1, 10.9, 11.6], defaultIdx: 3, unit: '%' },
  { id: 'lib_dmg', label: 'Бонус Высвобождения Резонанса', shortLabel: 'Ульта%', rolls: [6.4, 7.1, 7.9, 8.6, 9.4, 10.1, 10.9, 11.6], defaultIdx: 3, unit: '%' },
  { id: 'hp_pct', label: 'HP %', shortLabel: 'HP%', rolls: [6.4, 7.1, 7.9, 8.6, 9.4, 10.1, 10.9, 11.6], defaultIdx: 3, unit: '%' },
  { id: 'def_pct', label: 'Защита %', shortLabel: 'DEF%', rolls: [8.1, 9.0, 10.0, 10.9, 11.8, 12.8, 13.8, 14.7], defaultIdx: 3, unit: '%' },
  { id: 'atk_flat', label: 'Плоская АТК', shortLabel: 'АТК', rolls: [30, 40, 50, 60], defaultIdx: 1, unit: '' },
  { id: 'hp_flat', label: 'Плоское HP', shortLabel: 'HP', rolls: [320, 360, 390, 430, 470, 510, 540, 580], defaultIdx: 3, unit: '' },
  { id: 'def_flat', label: 'Плоская защита', shortLabel: 'DEF', rolls: [40, 50, 60, 70], defaultIdx: 1, unit: '' },
];

export const SUBSTAT_MAP = new Map(SUBSTATS.map((s) => [s.id, s]));

export function snapRollValue(statId: string, raw: number): number {
  const def = SUBSTAT_MAP.get(statId);
  if (!def) return raw;
  let best = def.rolls[0];
  let bestDiff = Math.abs(raw - best);
  for (const r of def.rolls) {
    const diff = Math.abs(raw - r);
    if (diff < bestDiff) {
      bestDiff = diff;
      best = r;
    }
  }
  return best;
}

export function getRollIndex(statId: string, value: number): number {
  const def = SUBSTAT_MAP.get(statId);
  if (!def) return 0;
  const snapped = snapRollValue(statId, value);
  const idx = def.rolls.indexOf(snapped);
  return idx === -1 ? def.defaultIdx : idx;
}

export interface SubstatSlot {
  statId: string;
  value: number;
}

export interface SavedEchoItem {
  id: string;
  charId: string;
  cost: 4 | 3 | 1;
  setName?: string;
  mainStat: string;
  slots?: SubstatSlot[];
  score: number;
  cv: number;
  grade: string;
}

export const MAIN_STATS_BY_COST: Record<4 | 3 | 1, readonly string[]> = {
  4: ['Crit DMG 44%', 'Crit Rate 22%', 'ATK 33%', 'HP 33%', 'DEF 41.8%', 'Healing Bonus 26.4%'],
  3: [...ECHO_ELEMENTS.map(elementMain), 'Energy Regen 32%', 'ATK 30%', 'HP 30%', 'DEF 38%'],
  1: ['ATK 18%', 'HP 22.8%', 'DEF 18%'],
};

export const COST_FIXED_STAT: Record<4 | 3 | 1, string> = {
  4: '+150 Силы атаки',
  3: '+100 Силы атаки',
  1: '+2280 HP',
};

export function pickMainStatForCost(cost: 4 | 3 | 1, current: string, profile?: EchoCharacterProfile): string {
  const options = MAIN_STATS_BY_COST[cost];
  if (options.includes(current)) return current;
  if (profile) {
    const rec = cost === 4 ? profile.recommendedCost4[0] : cost === 3 ? profile.recommendedCost3[0] : profile.recommendedCost1[0];
    if (rec && (options.includes(rec) || (cost === 3 && rec === 'Element DMG 30%'))) return rec;
  }
  return options[0];
}

export const DEFAULT_SLOTS: SubstatSlot[] = [
  { statId: 'cr', value: 8.7 },
  { statId: 'cd', value: 17.4 },
  { statId: 'atk_pct', value: 8.6 },
  { statId: 'basic_dmg', value: 8.6 },
  { statId: 'er', value: 9.2 },
];
