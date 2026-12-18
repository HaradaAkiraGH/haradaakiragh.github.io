import { echoScenarioStats, estimateAttack, type AttackType } from './echoDamageScenario';
import { getEchoCharacterProfile } from './echoProfiles';
import type { Character } from '../data/types';
import {
  SUBSTATS,
  SUBSTAT_MAP,
  evaluateEcho,
  type EchoEvaluation,
  type SlotBreakdown,
  type SubstatSlot,
  type WeaponStatChoice,
} from './echoScore';

export interface EchoSnapshot {
  id?: string;
  sourceCharId?: string;
  cost: 4 | 3 | 1;
  setName?: string;
  mainStat: string;
  slots: SubstatSlot[];
}

export interface EchoStatDelta {
  statId: string;
  label: string;
  unit: string;
  pastVal: number;
  nextVal: number;
  diff: number;
  relevance: SlotBreakdown['relevance'];
}

export interface EchoComparison {
  pastEval: EchoEvaluation;
  nextEval: EchoEvaluation;
  scoreDiff: number;
  cvDiff: number;
  effectiveDiff: number;
  damageScenario: { percent: number; attack: AttackType } | null;
  winner: 'next' | 'past' | 'tie';
  statDeltas: EchoStatDelta[];
}

function round1(val: number): number {
  return Math.round(val * 10) / 10;
}

export function serializeSnapshotKey(snap: EchoSnapshot): string {
  const subs = snap.slots.map((s) => `${s.statId}:${s.value}`).join('|');
  return `${snap.cost}|${snap.mainStat}|${subs}`;
}

export function compareEchoes(
  past: EchoSnapshot,
  next: EchoSnapshot,
  char: Character,
  weaponChoice: WeaponStatChoice = 'auto',
): EchoComparison {
  const pastEval = evaluateEcho(past.slots, char, past.cost, past.mainStat, weaponChoice);
  const nextEval = evaluateEcho(next.slots, char, next.cost, next.mainStat, weaponChoice);

  const scoreDiff = round1(nextEval.score - pastEval.score);
  const cvDiff = round1(nextEval.cv - pastEval.cv);
  const winner: EchoComparison['winner'] =
    scoreDiff > 0.05 ? 'next' : scoreDiff < -0.05 ? 'past' : 'tie';

  const pastMap = new Map(pastEval.slots.map((s) => [s.statId, s]));
  const nextMap = new Map(nextEval.slots.map((s) => [s.statId, s]));
  const statDeltas: EchoStatDelta[] = [];

  for (const def of SUBSTATS) {
    const pSlot = pastMap.get(def.id);
    const nSlot = nextMap.get(def.id);
    if (!pSlot && !nSlot) continue;

    const pastVal = round1(pSlot?.value ?? 0);
    const nextVal = round1(nSlot?.value ?? 0);
    const diff = round1(nextVal - pastVal);
    if (Math.abs(diff) < 0.05) continue;

    statDeltas.push({
      statId: def.id,
      label: SUBSTAT_MAP.get(def.id)?.label ?? def.label,
      unit: def.unit,
      pastVal,
      nextVal,
      diff,
      relevance: nSlot?.relevance ?? pSlot?.relevance ?? 'filler',
    });
  }

  // Сначала ключевые статы с заметной разницей, затем полезные и прочие
  const relRank: Record<SlotBreakdown['relevance'], number> = { key: 3, useful: 2, filler: 1 };
  statDeltas.sort((a, b) => relRank[b.relevance] - relRank[a.relevance] || Math.abs(b.diff) - Math.abs(a.diff));

  const profile = getEchoCharacterProfile(char, weaponChoice);
  const attack = profile.dmgFocus === 'mixed' ? 'basic_dmg' : profile.dmgFocus;
  const damage = (echo: EchoSnapshot) => estimateAttack(echoScenarioStats([echo], char.element, attack), 100).avgDmg;
  const damageScenario = profile.scaleBase === 'atk' && !profile.preferHealOn4
    ? { percent: round1(100 * (damage(next) / damage(past) - 1)), attack } : null;
  const effectiveDiff = round1(nextEval.rawSubScore - pastEval.rawSubScore);
  return { pastEval, nextEval, scoreDiff, cvDiff, effectiveDiff, damageScenario, winner, statDeltas };
}
