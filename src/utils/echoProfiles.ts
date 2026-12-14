import type { Character } from '../data/types';
import { ENGLISH_ECHO_SETS } from '../data/prydwenMeta';
import {
  CHAR_ECHO_SPECS,
  type DamageFocus,
  type ErNeed,
  type StatScaleBase,
} from '../data/echoProfilesData';

export type { DamageFocus, ErNeed, StatScaleBase };

export interface EchoCharacterProfile {
  scaleBase: StatScaleBase;
  dmgFocus: DamageFocus;
  erNeed: ErNeed;
  /** Режим поддержки/хила (учёт ER и %HP/%DEF/%ATK выше критов) */
  preferHealOn4: boolean;
  sonataName: string;
  sonataSummary: string;
  cost4Echo: string;
  recommendedCost4: string[];
  recommendedCost3: string[];
  acceptableCost3: string[];
  recommendedCost1: string[];
  prioritySubstats: string[];
  note: string;
}

const DMG_LABEL_RU: Record<DamageFocus, string> = {
  basic_dmg: 'Урон базовых атак',
  heavy_dmg: 'Урон тяжёлых атак',
  skill_dmg: 'Урон навыка (Skill)',
  lib_dmg: 'Урон Высвобождения',
  mixed: 'Урон навыков',
};

const SCALE_LABEL: Record<StatScaleBase, string> = {
  atk: 'ATK%',
  hp: 'HP%',
  def: 'DEF%',
};

const ELEMENT_GENITIVE_RU: Record<string, string> = {
  Glacio: 'Глацио',
  Fusion: 'Фьюжн',
  Electro: 'Электро',
  Aero: 'Аэро',
  Spectro: 'Спектро',
  Havoc: 'Хаос',
};

const MAIN_STAT_RU: Record<string, string> = {
  'Crit DMG 44%': 'Крит. урон 44%',
  'Crit Rate 22%': 'Крит. шанс 22%',
  'ATK 33%': 'Сила атаки 33%',
  'HP 33%': 'HP 33%',
  'DEF 41.8%': 'Защита 41.8%',
  'Healing Bonus 26.4%': 'Бонус лечения 26.4%',
  'Energy Regen 32%': 'Восст. энергии 32%',
  'ATK 30%': 'Сила атаки 30%',
  'HP 30%': 'HP 30%',
  'DEF 38%': 'Защита 38%',
  'ATK 18%': 'Сила атаки 18%',
  'HP 22.8%': 'HP 22.8%',
  'DEF 18%': 'Защита 18%',
};

export function formatElementDmgRu(element: string): string {
  return `Бонус ${ELEMENT_GENITIVE_RU[element] ?? element} 30%`;
}

export function formatMainStatLabel(mainStat: string, element?: string): string {
  if (mainStat === 'Element DMG 30%') {
    return element ? formatElementDmgRu(element) : 'Бонус стихии 30%';
  }
  if (mainStat === 'DEF 22.8%') return MAIN_STAT_RU['DEF 18%'];
  return MAIN_STAT_RU[mainStat] ?? mainStat;
}

export function getEchoCharacterProfile(char: Character): EchoCharacterProfile {
  const spec = CHAR_ECHO_SPECS[char.id];
  const scaleBase: StatScaleBase = spec?.scaleBase ?? (char.role === 'Defender' ? 'def' : 'atk');
  const dmgFocus: DamageFocus = spec?.dmgFocus ?? (char.role === 'Main DPS' ? 'mixed' : 'skill_dmg');
  const erNeed: ErNeed =
    spec?.erNeed ?? (char.role === 'Healer' || char.role === 'Support' ? 'high' : char.role === 'Sub DPS' ? 'medium' : 'normal');
  const preferHealOn4 = spec?.preferHealOn4 ?? char.role === 'Healer';

  const scaleLabel = SCALE_LABEL[scaleBase];
  const scaleMain3 = scaleBase === 'def' ? 'DEF 38%' : scaleBase === 'hp' ? 'HP 30%' : 'ATK 30%';
  const scaleMain1 = scaleBase === 'atk' ? 'ATK 18%' : scaleBase === 'hp' ? 'HP 22.8%' : 'DEF 18%';

  const recommendedCost4 = preferHealOn4
    ? ['Healing Bonus 26.4%', ...(scaleBase === 'hp' ? ['HP 33%'] : scaleBase === 'def' ? ['DEF 41.8%'] : ['ATK 33%'])]
    : ['Crit Rate 22%', 'Crit DMG 44%'];

  // Для DPS и Sub DPS стихийный урон на Cost 3 — единственный безусловный BiS (кроме сборок вроде Brant 250% ER или HP-ДД);
  // scaleMain3 и ER 32% идут как альтернативы ("Ок")
  let recommendedCost3: string[];
  let acceptableCost3: string[];

  if (preferHealOn4) {
    recommendedCost3 = ['Energy Regen 32%'];
    acceptableCost3 = [scaleMain3, 'Element DMG 30%'];
  } else if (spec?.preferErOn3) {
    recommendedCost3 = ['Element DMG 30%', 'Energy Regen 32%'];
    acceptableCost3 = [scaleMain3];
  } else if (scaleBase === 'hp' && dmgFocus === 'heavy_dmg') {
    // Например, Jingran — реально носит HP% / Fusion на Cost 3
    recommendedCost3 = ['Element DMG 30%', scaleMain3];
    acceptableCost3 = ['Energy Regen 32%'];
  } else {
    recommendedCost3 = ['Element DMG 30%'];
    acceptableCost3 = erNeed === 'high' ? ['Energy Regen 32%', scaleMain3] : [scaleMain3];
    if (erNeed === 'medium') acceptableCost3.push('Energy Regen 32%');
  }

  const recommendedCost1 = [scaleMain1];

  const prioritySubstats = preferHealOn4
    ? ['Восст. энергии (ER)', scaleLabel, ...(scaleBase === 'hp' ? ['Крит. урон'] : []), 'Плоский ' + scaleBase.toUpperCase()]
    : [
        'Крит. шанс',
        'Крит. урон',
        ...(dmgFocus !== 'mixed' ? [DMG_LABEL_RU[dmgFocus]] : ['Skill / Liberation']),
        scaleLabel,
        ...(erNeed !== 'normal' ? ['Восст. энергии (ER)'] : []),
      ];

  const fromChar = char.echoSets?.[0];
  const fallbackSet = ENGLISH_ECHO_SETS.find((s) => s.bestFor.toLowerCase().includes(char.name.toLowerCase()));
  const sonataName = spec?.sonataName ?? fromChar?.name ?? fallbackSet?.name ?? `${char.element} Sonata (5pc)`;
  const sonataSummary =
    spec?.sonataSummary ?? fallbackSet?.sonata ?? 'Схема 4-3-3-1-1 под стихию и роль героя';
  const cost4Echo = spec?.cost4Echo ?? fromChar?.cost4 ?? 'Сигнатурный босс Cost 4';

  const note =
    spec?.note ??
    (preferHealOn4
      ? `Ключевой приоритет — набрать Energy Regen и ${scaleLabel} для поддержки отряда.`
      : `Ориентир ${char.role}: баланс критов (1:2) и ${scaleLabel}.`);

  return {
    scaleBase,
    dmgFocus,
    erNeed,
    preferHealOn4,
    sonataName,
    sonataSummary,
    cost4Echo,
    recommendedCost4,
    recommendedCost3,
    acceptableCost3,
    recommendedCost1,
    prioritySubstats,
    note,
  };
}

export type MainStatVerdict = {
  tier: 'optimal' | 'acceptable' | 'mismatch';
  factor: number;
  label: string;
  hint: string;
};

export function evaluateMainStat(
  profile: EchoCharacterProfile,
  cost: 4 | 3 | 1,
  mainStat: string,
  role: string,
  element?: string,
): MainStatVerdict {
  const recommended =
    cost === 4 ? profile.recommendedCost4 : cost === 3 ? profile.recommendedCost3 : profile.recommendedCost1;
  const normalizedMain = cost === 1 && mainStat === 'DEF 22.8%' ? 'DEF 18%' : mainStat;

  if (recommended.includes(normalizedMain)) {
    return { tier: 'optimal', factor: 1, label: 'BiS мейн-стат', hint: 'Полностью подходит герою' };
  }

  if (cost === 4) {
    if (profile.preferHealOn4 && (mainStat === 'Crit DMG 44%' || mainStat === 'Crit Rate 22%')) {
      return { tier: 'acceptable', factor: 0.92, label: 'Рабочий вариант', hint: 'Хорош для гибридной или критовой сборки' };
    }
    if (!profile.preferHealOn4 && role !== 'Healer' && mainStat === `${SCALE_LABEL[profile.scaleBase].replace('%', '')} ${profile.scaleBase === 'def' ? '41.8%' : '33%'}`) {
      return { tier: 'acceptable', factor: 0.88, label: 'Компромисс', hint: 'Проигрывает Crit Rate / Crit DMG на Cost 4' };
    }
  }

  if (cost === 3 && profile.acceptableCost3.includes(mainStat)) {
    if (mainStat === 'Energy Regen 32%') {
      return { tier: 'acceptable', factor: 0.94, label: 'Рабочий вариант', hint: 'Удобно для ульты при нехватке ER' };
    }
    if (mainStat === 'Element DMG 30%') {
      return { tier: 'acceptable', factor: 0.94, label: 'Рабочий вариант', hint: 'При достаточном ER даёт больше урона' };
    }
    return { tier: 'acceptable', factor: 0.94, label: 'Рабочий вариант', hint: 'Рабочая альтернатива стихийному бонусу' };
  }

  const recDisplay = recommended.map((s) => formatMainStatLabel(s, element));

  return {
    tier: 'mismatch',
    factor: 0.62,
    label: 'Мимо сборки',
    hint: `Рекомендуется: ${recDisplay.join(' / ')}`,
  };
}
