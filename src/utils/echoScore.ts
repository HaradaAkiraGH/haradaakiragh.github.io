import type { Character } from '../data/types';
import {
  evaluateMainStat,
  formatMainStatLabel,
  getEchoCharacterProfile,
  type EchoCharacterProfile,
  type MainStatVerdict,
  type WeaponStatChoice,
} from './echoProfiles';

export { formatMainStatLabel, type WeaponStatChoice };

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
  mainStat: string;
  slots?: SubstatSlot[];
  score: number;
  cv: number;
  grade: string;
}

export const MAIN_STATS_BY_COST: Record<4 | 3 | 1, readonly string[]> = {
  4: ['Crit DMG 44%', 'Crit Rate 22%', 'ATK 33%', 'HP 33%', 'DEF 41.8%', 'Healing Bonus 26.4%'],
  3: ['Element DMG 30%', 'Energy Regen 32%', 'ATK 30%', 'HP 30%', 'DEF 38%'],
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
    if (rec && options.includes(rec)) return rec;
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

export function buildWeightsForCharacter(profile: EchoCharacterProfile): Record<string, number> {
  const baseScaled = (id: 'atk' | 'hp' | 'def') => (profile.scaleBase === id ? 1.25 : 0.14);
  const flatScaled = (id: 'atk' | 'hp' | 'def') => (profile.scaleBase === id ? 0.55 : 0.08);
  const erWeight = profile.erNeed === 'high' ? 1.55 : profile.erNeed === 'medium' ? 1.15 : 0.85;

  const isSupportHeal = profile.preferHealOn4;

  const focusBonus = (key: DamageFocusKey) => {
    if (profile.dmgFocus === key) return 1.2;
    if (profile.dmgFocus === 'mixed' && !isSupportHeal) return 0.65;
    return isSupportHeal ? 0.12 : 0.25;
  };

  if (isSupportHeal) {
    return {
      er: 1.9,
      hp_pct: profile.scaleBase === 'hp' ? 1.65 : 0.45,
      atk_pct: profile.scaleBase === 'atk' ? 1.55 : 0.25,
      def_pct: profile.scaleBase === 'def' ? 1.65 : 0.2,
      cd: profile.scaleBase === 'hp' || profile.scaleBase === 'def' ? 1.05 : 0.45,
      cr: 0.7,
      hp_flat: profile.scaleBase === 'hp' ? 0.65 : 0.15,
      atk_flat: profile.scaleBase === 'atk' ? 0.65 : 0.12,
      def_flat: profile.scaleBase === 'def' ? 0.65 : 0.1,
      basic_dmg: 0.15,
      heavy_dmg: 0.15,
      skill_dmg: 0.2,
      lib_dmg: profile.dmgFocus === 'lib_dmg' ? 0.65 : 0.25,
    };
  }

  // Сдвиг баланса критов в сабстатах под стат оружия (КШ-пушка сильнее ценит КУ, КУ-пушка — КШ)
  const crWeight = profile.activeWeaponStat === 'cr' ? 1.65 : profile.activeWeaponStat === 'cd' ? 1.95 : 1.9;
  const cdWeight = profile.activeWeaponStat === 'cr' ? 1.45 : 1.15;

  return {
    cr: crWeight,
    cd: cdWeight,
    atk_pct: baseScaled('atk'),
    hp_pct: baseScaled('hp'),
    def_pct: baseScaled('def'),
    er: erWeight,
    basic_dmg: focusBonus('basic_dmg'),
    heavy_dmg: focusBonus('heavy_dmg'),
    skill_dmg: focusBonus('skill_dmg'),
    lib_dmg: focusBonus('lib_dmg'),
    atk_flat: flatScaled('atk'),
    hp_flat: flatScaled('hp'),
    def_flat: flatScaled('def'),
  };
}

type DamageFocusKey = 'basic_dmg' | 'heavy_dmg' | 'skill_dmg' | 'lib_dmg';

export interface GradeMeta {
  grade: 'SSS' | 'SS' | 'S' | 'A' | 'B' | 'C';
  minScore: number;
  title: string;
  color: string;
}

export const GRADE_TIERS: readonly GradeMeta[] = [
  { grade: 'SSS', minScore: 48, title: 'Божественный шедевр Соларис-3', color: 'text-amber-200 border-amber-400/55 bg-amber-500/15' },
  { grade: 'SS', minScore: 41, title: 'Эндгейм-совершенство', color: 'text-rose-200 border-rose-400/45 bg-rose-500/15' },
  { grade: 'S', minScore: 34, title: 'Отличное боевое Эхо', color: 'text-purple-200 border-purple-400/45 bg-purple-500/15' },
  { grade: 'A', minScore: 26, title: 'Хорошая рабочая база', color: 'text-cyan-200 border-cyan-400/40 bg-cyan-500/12' },
  { grade: 'B', minScore: 18, title: 'Временный вариант', color: 'text-emerald-200 border-emerald-400/35 bg-emerald-500/10' },
  { grade: 'C', minScore: 0, title: 'На перековку (корм)', color: 'text-gray-300 border-glass-border bg-white/[0.04]' },
];

export function getGradeMeta(score: number): GradeMeta {
  return GRADE_TIERS.find((g) => score >= g.minScore) ?? GRADE_TIERS[GRADE_TIERS.length - 1];
}

export interface SlotBreakdown {
  statId: string;
  value: number;
  rollTier: 'min' | 'mid' | 'high' | 'max';
  rollLabel: string;
  rollPercent: number;
  relevance: 'key' | 'useful' | 'filler';
  contribution: number;
}

export interface EchoEvaluation {
  score: number;
  rawSubScore: number;
  cv: number;
  grade: GradeMeta['grade'];
  title: string;
  color: string;
  mainVerdict: MainStatVerdict;
  slots: SlotBreakdown[];
  nextGradeLabel: string | null;
  pointsToNext: number;
}

export function evaluateEcho(
  slots: SubstatSlot[],
  char: Character,
  cost: 4 | 3 | 1,
  mainStat: string,
  weaponChoice: WeaponStatChoice = 'auto',
): EchoEvaluation {
  const profile = getEchoCharacterProfile(char, weaponChoice);
  const weights = buildWeightsForCharacter(profile);
  const top5Sum = Object.values(weights)
    .sort((a, b) => b - a)
    .slice(0, 5)
    .reduce((acc, v) => acc + v, 0) || 1;
  const mainVerdict = evaluateMainStat(profile, cost, mainStat, char.role, char.element);

  let weightedSum = 0;
  let critValue = 0;

  const breakdown: SlotBreakdown[] = slots.map((sl) => {
    const def = SUBSTAT_MAP.get(sl.statId) ?? SUBSTATS[0];
    const snapped = snapRollValue(def.id, sl.value);
    const rollIdx = Math.max(0, def.rolls.indexOf(snapped));
    const rollPercent = def.rolls.length > 1 ? Math.round((rollIdx / (def.rolls.length - 1)) * 100) : 100;
    const rollTier: SlotBreakdown['rollTier'] =
      rollIdx === def.rolls.length - 1 ? 'max' : rollPercent >= 65 ? 'high' : rollPercent >= 30 ? 'mid' : 'min';
    const rollLabel = rollTier === 'max' ? 'Макс ролл' : rollTier === 'high' ? 'Высокий' : rollTier === 'mid' ? 'Средний' : 'Низкий';

    if (def.id === 'cr') critValue += snapped * 2;
    if (def.id === 'cd') critValue += snapped;

    const w = weights[def.id] ?? 0.15;
    const maxRoll = def.rolls[def.rolls.length - 1];
    const ratio = Math.min(1, Math.max(0, snapped / maxRoll));
    weightedSum += w * ratio;

    const relevance: SlotBreakdown['relevance'] = w >= 1.1 ? 'key' : w >= 0.55 ? 'useful' : 'filler';
    const contrib = Math.round(((w * ratio) / top5Sum) * 60 * mainVerdict.factor * 10) / 10;

    return { statId: def.id, value: snapped, rollTier, rollLabel, rollPercent, relevance, contribution: contrib };
  });

  const rawSubScore = Math.round((weightedSum / top5Sum) * 60 * 10) / 10;
  const finalScore = Math.round(rawSubScore * mainVerdict.factor * 10) / 10;
  const roundedCv = Math.round(critValue * 10) / 10;
  const meta = getGradeMeta(finalScore);

  const curIdx = GRADE_TIERS.findIndex((g) => g.grade === meta.grade);
  const higherTier = curIdx > 0 ? GRADE_TIERS[curIdx - 1] : null;
  const pointsToNext = higherTier ? Math.max(0.1, Math.round((higherTier.minScore - finalScore) * 10) / 10) : 0;

  return {
    score: finalScore,
    rawSubScore,
    cv: roundedCv,
    grade: meta.grade,
    title: meta.title,
    color: meta.color,
    mainVerdict,
    slots: breakdown,
    nextGradeLabel: higherTier?.grade ?? null,
    pointsToNext,
  };
}

export function makePresetSlots(
  char: Character,
  tier: 'ideal' | 'good' | 'mid',
  weaponChoice: WeaponStatChoice = 'auto',
): SubstatSlot[] {
  const profile = getEchoCharacterProfile(char, weaponChoice);
  const weights = buildWeightsForCharacter(profile);
  const topIds = Object.entries(weights)
    .sort(([, a], [, b]) => b - a)
    .map(([id]) => id);

  const chosen =
    tier === 'mid'
      ? [topIds[0], topIds[2], topIds[3], 'hp_flat', 'def_flat']
      : topIds.slice(0, 5);

  return chosen.map((id, i) => {
    const def = SUBSTAT_MAP.get(id) ?? SUBSTATS[0];
    const maxIdx = def.rolls.length - 1;
    const rollIdx =
      tier === 'ideal' ? maxIdx : tier === 'good' ? Math.max(1, maxIdx - (i % 2 === 0 ? 1 : 2)) : Math.max(0, Math.floor(maxIdx / 2) - 1);
    return { statId: def.id, value: def.rolls[rollIdx] };
  });
}

export interface DamagePrefill {
  baseAtk: number;
  critRatePct: number;
  critDmgPct: number;
  elemBonusPct: number;
  sourceLabel: string;
}

export interface LoadoutSummary {
  totalCost: number;
  overCost: boolean;
  totalScore: number;
  avgScore: number;
  avgGrade: GradeMeta;
  totalCv: number;
  weakestId: string | null;
  damagePrefill: DamagePrefill;
}

export function summarizeLoadout(items: SavedEchoItem[], char: Character): LoadoutSummary {
  const totalCost = items.reduce((s, x) => s + x.cost, 0);
  const totalScore = Math.round(items.reduce((s, x) => s + x.score, 0) * 10) / 10;
  const avgScore = items.length ? Math.round((totalScore / items.length) * 10) / 10 : 0;
  const totalCv = Math.round(items.reduce((s, x) => s + x.cv, 0) * 10) / 10;
  const weakest = items.length > 1 ? [...items].sort((a, b) => a.score - b.score)[0]?.id ?? null : null;

  let cr = 5;
  let cd = 150;
  let atkPct = 12;
  let flatAtk = 0;
  let elemPct = 10; // бафф 2pc Sonata по умолчанию

  for (const item of items) {
    if (item.mainStat.includes('Crit Rate')) cr += 22;
    if (item.mainStat.includes('Crit DMG')) cd += 44;
    if (item.mainStat.includes('Element DMG')) elemPct += 30;
    if (item.mainStat.includes('ATK 33%')) atkPct += 33;
    else if (item.mainStat.includes('ATK 30%')) atkPct += 30;
    else if (item.mainStat.includes('ATK 18%')) atkPct += 18;
    if (item.cost === 3) flatAtk += 100;
    else if (item.cost === 4) flatAtk += 150;
    // Cost 1 даёт фиксированные +2280 HP, а не Flat ATK

    for (const sl of item.slots ?? []) {
      if (sl.statId === 'cr') cr += sl.value;
      else if (sl.statId === 'cd') cd += sl.value;
      else if (sl.statId === 'atk_pct') atkPct += sl.value;
      else if (sl.statId === 'atk_flat') flatAtk += sl.value;
      else if (sl.statId.endsWith('_dmg')) elemPct += sl.value * 0.5;
    }
  }

  return {
    totalCost,
    overCost: totalCost > 12,
    totalScore,
    avgScore,
    avgGrade: getGradeMeta(avgScore),
    totalCv,
    weakestId: weakest,
    damagePrefill: {
      baseAtk: Math.min(4500, Math.max(800, Math.round((900 * (1 + atkPct / 100) + flatAtk) / 25) * 25)),
      critRatePct: Math.min(100, Math.max(5, Math.round(cr))),
      critDmgPct: Math.min(380, Math.max(150, Math.round(cd / 2) * 2)),
      elemBonusPct: Math.min(200, Math.max(0, Math.round(elemPct / 2) * 2)),
      sourceLabel: items.length > 0 ? `${char.name} · комплект ${items.length}/5 Эхо` : char.name,
    },
  };
}
