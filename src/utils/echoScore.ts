/* ---------- Справочник сабстатов Эхо и их реальных роллов в Wuthering Waves ---------- */
interface SubstatDef {
  id: string;
  label: string;
  min: number;
  max: number;
  step: number;
  defaultVal: number;
  unit: string;
}

export const SUBSTATS: SubstatDef[] = [
  { id: 'cr', label: 'Crit Rate', min: 6.3, max: 10.5, step: 0.3, defaultVal: 8.4, unit: '%' },
  { id: 'cd', label: 'Crit DMG', min: 12.6, max: 21.0, step: 0.6, defaultVal: 16.8, unit: '%' },
  { id: 'atk_pct', label: 'ATK %', min: 6.4, max: 11.6, step: 0.4, defaultVal: 8.6, unit: '%' },
  { id: 'er', label: 'Energy Regen', min: 6.8, max: 12.4, step: 0.4, defaultVal: 9.2, unit: '%' },
  { id: 'skill_dmg', label: 'Resonance Skill DMG', min: 6.4, max: 11.6, step: 0.4, defaultVal: 8.6, unit: '%' },
  { id: 'lib_dmg', label: 'Resonance Liberation DMG', min: 6.4, max: 11.6, step: 0.4, defaultVal: 8.6, unit: '%' },
  { id: 'heavy_dmg', label: 'Heavy Attack DMG', min: 6.4, max: 11.6, step: 0.4, defaultVal: 8.6, unit: '%' },
  { id: 'basic_dmg', label: 'Basic Attack DMG', min: 6.4, max: 11.6, step: 0.4, defaultVal: 8.6, unit: '%' },
  { id: 'hp_pct', label: 'HP %', min: 6.4, max: 11.6, step: 0.4, defaultVal: 8.6, unit: '%' },
  { id: 'def_pct', label: 'DEF %', min: 8.1, max: 14.7, step: 0.5, defaultVal: 10.9, unit: '%' },
  { id: 'atk_flat', label: 'Flat ATK', min: 30, max: 60, step: 10, defaultVal: 40, unit: '' },
];

export interface SubstatSlot {
  statId: string;
  value: number;
}

export interface SavedEchoItem {
  id: string;
  charId: string;
  cost: 4 | 3 | 1;
  mainStat: string;
  score: number;
  cv: number;
  grade: string;
}

export const MAIN_STATS_BY_COST: Record<4 | 3 | 1, readonly string[]> = {
  4: [
    'Crit DMG 44%',
    'Crit Rate 22%',
    'ATK 33%',
    'HP 33%',
    'DEF 41.8%',
    'Healing Bonus 26.4%',
  ],
  3: [
    'Element DMG 30%',
    'Energy Regen 32%',
    'ATK 30%',
    'HP 30%',
    'DEF 38%',
  ],
  1: [
    'ATK 18%',
    'HP 22.8%',
    'DEF 22.8%',
  ],
};

export function pickMainStatForCost(cost: 4 | 3 | 1, current: string, role?: string): string {
  const options = MAIN_STATS_BY_COST[cost];
  if (options.includes(current)) return current;
  if (role === 'Healer') {
    if (cost === 4) return 'Healing Bonus 26.4%';
    if (cost === 3) return 'Energy Regen 32%';
    return 'HP 22.8%';
  }
  if (role === 'Defender') {
    if (cost === 3) return 'DEF 38%';
    if (cost === 1) return 'DEF 22.8%';
  }
  return options[0];
}

export const DEFAULT_SLOTS: SubstatSlot[] = [
  { statId: 'cr', value: 8.7 },
  { statId: 'cd', value: 17.4 },
  { statId: 'atk_pct', value: 8.6 },
  { statId: 'er', value: 9.2 },
  { statId: 'lib_dmg', value: 8.6 },
];

/* Веса статов в зависимости от роли персонажа */
function getWeightsForRole(role: string): Record<string, number> {
  if (role === 'Healer') {
    return {
      er: 1.8,
      hp_pct: 1.6,
      atk_pct: 1.1,
      def_pct: 0.7,
      cr: 0.6,
      cd: 0.3,
      lib_dmg: 0.5,
      skill_dmg: 0.5,
      heavy_dmg: 0.3,
      basic_dmg: 0.3,
      atk_flat: 0.3,
    };
  }
  if (role === 'Defender') {
    return {
      def_pct: 1.7,
      hp_pct: 1.5,
      er: 1.5,
      cr: 1.0,
      cd: 0.6,
      atk_pct: 0.8,
      skill_dmg: 0.7,
      lib_dmg: 0.7,
      heavy_dmg: 0.5,
      basic_dmg: 0.4,
      atk_flat: 0.2,
    };
  }
  if (role === 'Support' || role === 'Sub DPS') {
    return {
      cr: 2.0,
      cd: 1.0,
      er: 1.35,
      atk_pct: 1.15,
      skill_dmg: 0.95,
      lib_dmg: 1.0,
      heavy_dmg: 0.75,
      basic_dmg: 0.75,
      atk_flat: 0.35,
      hp_pct: 0.2,
      def_pct: 0.2,
    };
  }
  // Main DPS
  return {
    cr: 2.0,
    cd: 1.0,
    atk_pct: 1.25,
    er: 0.95,
    skill_dmg: 0.95,
    lib_dmg: 0.95,
    heavy_dmg: 0.9,
    basic_dmg: 0.9,
    atk_flat: 0.4,
    hp_pct: 0.15,
    def_pct: 0.15,
  };
}

function getGradeMeta(score: number) {
  if (score >= 48) {
    return {
      grade: 'SSS',
      title: 'Божественный шедевр Соларис-3',
      color: 'text-amber-300 border-amber-400/60 bg-amber-500/20 shadow-[0_0_25px_rgba(251,191,36,0.35)]',
    };
  }
  if (score >= 40) {
    return {
      grade: 'SS',
      title: 'Эндгейм-совершенство',
      color: 'text-rose-300 border-rose-400/50 bg-rose-500/20',
    };
  }
  if (score >= 32) {
    return {
      grade: 'S',
      title: 'Отличное боевое Эхо',
      color: 'text-purple-300 border-purple-400/50 bg-purple-500/20',
    };
  }
  if (score >= 24) {
    return {
      grade: 'A',
      title: 'Хорошая рабочая база',
      color: 'text-cyan-300 border-cyan-400/50 bg-cyan-500/15',
    };
  }
  if (score >= 16) {
    return {
      grade: 'B',
      title: 'Временный вариант',
      color: 'text-emerald-300 border-emerald-400/40 bg-emerald-500/10',
    };
  }
  return {
    grade: 'C',
    title: 'На перековку (корм)',
    color: 'text-gray-400 border-white/15 bg-white/5',
  };
}

export function scoreEcho(slots: SubstatSlot[], role: string) {
  const weights = getWeightsForRole(role);
  let totalScore = 0;
  let critValue = 0;

  for (const sl of slots) {
    const def = SUBSTATS.find((s) => s.id === sl.statId);
    if (!def) continue;
    const w = weights[sl.statId] ?? 0.2;

    if (sl.statId === 'cr') critValue += sl.value * 2;
    if (sl.statId === 'cd') critValue += sl.value;

    // Нормализуем вклад стата относительно максимального ролла (до ~12 очков за идеальный крит-ролл)
    const ratio = Math.min(1.2, Math.max(0, sl.value / def.max));
    totalScore += ratio * 10 * w;
  }

  const roundedScore = Math.round(totalScore * 10) / 10;
  const roundedCv = Math.round(critValue * 10) / 10;
  const meta = getGradeMeta(roundedScore);

  return {
    score: roundedScore,
    cv: roundedCv,
    ...meta,
  };
}
