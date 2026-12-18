import type { ElementType } from '../data/types';
import type { SubstatSlot } from './echoRolls';
import { GENERIC_ELEMENT, mainElement } from './echoElements';

export const ATTACK_TYPES = {
  echo_skill: 'Навык Эхо', basic_dmg: 'Базовая атака', heavy_dmg: 'Тяжёлая атака', skill_dmg: 'Навык Резонанса', lib_dmg: 'Высвобождение Резонанса',
} as const;
export type AttackType = keyof typeof ATTACK_TYPES;
export const SCENARIO_BASE_ATK = 900;

interface DamageEcho { cost: 1 | 3 | 4; mainStat: string; slots?: SubstatSlot[] }

export function echoScenarioStats(items: DamageEcho[], element: ElementType, attackType: AttackType) {
  let atkPct = 0, flatAtk = 0, critRatePct = 5, critDmgPct = 150, elemBonusPct = 0;
  for (const { cost, mainStat, slots } of items) {
    if (mainStat.startsWith('ATK ')) atkPct += parseFloat(mainStat.slice(4)) || 0;
    if (mainStat === 'Crit Rate 22%') critRatePct += 22;
    if (mainStat === 'Crit DMG 44%') critDmgPct += 44;
    if (mainStat === GENERIC_ELEMENT || mainElement(mainStat) === element) elemBonusPct += 30;
    flatAtk += cost === 4 ? 150 : cost === 3 ? 100 : 0;
    for (const sl of slots ?? []) {
      if (sl.statId === 'cr') critRatePct += sl.value;
      if (sl.statId === 'cd') critDmgPct += sl.value;
      if (sl.statId === 'atk_pct') atkPct += sl.value;
      if (sl.statId === 'atk_flat') flatAtk += sl.value;
      if (sl.statId === attackType) elemBonusPct += sl.value;
    }
  }
  return { baseAtk: SCENARIO_BASE_ATK * (1 + atkPct / 100) + flatAtk,
    critRatePct: Math.min(100, critRatePct), critDmgPct, elemBonusPct };
}

export function estimateAttack(input: { baseAtk: number; critRatePct: number; critDmgPct: number; elemBonusPct: number }, skillMultPct: number) {
  // Standardized comparison only, not a reconstruction of enemy DEF/RES or team DPS.
  const nonCrit = input.baseAtk * (skillMultPct / 100) * (1 + input.elemBonusPct / 100) * 0.48;
  const critHit = nonCrit * input.critDmgPct / 100;
  const p = Math.min(1, Math.max(0, input.critRatePct / 100));
  return { nonCrit, critHit, avgDmg: nonCrit * (1 - p) + critHit * p };
}
