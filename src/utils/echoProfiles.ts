import { mainElement, GENERIC_ELEMENT } from './echoElements';
import type { Character } from '../data/types';
import { ENGLISH_ECHO_SETS } from '../data/prydwenMeta';
import {
  CHAR_ECHO_SPECS,
  type DamageFocus,
  type ErNeed,
  type StatScaleBase,
  type WeaponStatChoice,
  type WeaponStatType,
} from '../data/echoProfilesData';

export type { DamageFocus, ErNeed, StatScaleBase, WeaponStatChoice, WeaponStatType };

export interface EchoCharacterProfile {
  scaleBase: StatScaleBase;
  dmgFocus: DamageFocus;
  erNeed: ErNeed;
  /** Режим поддержки/хила (учёт ER и %HP/%DEF/%ATK выше критов) */
  preferHealOn4: boolean;
  /** Сигнатурный стат оружия героя по умолчанию */
  sigStat: WeaponStatType;
  /** Активный стат оружия (учитывая выбор игрока или авто) */
  activeWeaponStat: WeaponStatType;
  weaponChoice: WeaponStatChoice;
  sonataName: string;
  sonataSummary: string;
  cost4Echo: string;
  recommendedCost4: string[];
  acceptableCost4: string[];
  recommendedCost3: string[];
  acceptableCost3: string[];
  recommendedCost1: string[];
  prioritySubstats: string[];
  cost4WeaponHint: string;
  note: string;
}

const DMG_LABEL_RU: Record<DamageFocus, string> = {
  basic_dmg: 'Урон базовых атак',
  heavy_dmg: 'Урон тяжёлых атак',
  skill_dmg: 'Урон навыка (Skill)',
  lib_dmg: 'Урон Высвобождения',
  mixed: 'Урон навыков',
  echo_skill: 'Урон навыка Эхо',
};

const SCALE_LABEL: Record<StatScaleBase, string> = {
  atk: 'ATK%',
  hp: 'HP%',
  def: 'DEF%',
};

export const WEAPON_STAT_SHORT: Record<WeaponStatType, string> = {
  cr: 'Крит. шанс',
  cd: 'Крит. урон',
  other: 'АТК / HP / ER',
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
  const explicit = mainElement(mainStat);
  if (explicit) return formatElementDmgRu(explicit);
  if (mainStat === 'Element DMG 30%') {
    return element ? formatElementDmgRu(element) : 'Бонус стихии 30%';
  }
  if (mainStat === 'DEF 22.8%') return MAIN_STAT_RU['DEF 18%'];
  return MAIN_STAT_RU[mainStat] ?? mainStat;
}

export function getEchoCharacterProfile(
  char: Character,
  weaponChoice: WeaponStatChoice = 'auto',
): EchoCharacterProfile {
  const spec = CHAR_ECHO_SPECS[char.id];
  const scaleBase: StatScaleBase = spec?.scaleBase ?? (char.role === 'Defender' ? 'def' : 'atk');
  const dmgFocus: DamageFocus = spec?.dmgFocus ?? (char.role === 'Main DPS' ? 'mixed' : 'skill_dmg');
  const erNeed: ErNeed =
    spec?.erNeed ?? (char.role === 'Healer' || char.role === 'Support' ? 'high' : char.role === 'Sub DPS' ? 'medium' : 'normal');
  const preferHealOn4 = spec?.preferHealOn4 ?? char.role === 'Healer';

  const sigStat: WeaponStatType = spec?.sigStat ?? 'other';
  const activeWeaponStat: WeaponStatType = weaponChoice === 'auto' ? sigStat : weaponChoice;

  const scaleLabel = SCALE_LABEL[scaleBase];
  const scaleMain4 = scaleBase === 'def' ? 'DEF 41.8%' : scaleBase === 'hp' ? 'HP 33%' : 'ATK 33%';
  const scaleMain3 = scaleBase === 'def' ? 'DEF 38%' : scaleBase === 'hp' ? 'HP 30%' : 'ATK 30%';
  const scaleMain1 = scaleBase === 'atk' ? 'ATK 18%' : scaleBase === 'hp' ? 'HP 22.8%' : 'DEF 18%';

  let recommendedCost4: string[];
  let acceptableCost4: string[];
  let cost4WeaponHint: string;

  if (preferHealOn4) {
    recommendedCost4 = ['Healing Bonus 26.4%', scaleMain4];
    acceptableCost4 = activeWeaponStat === 'cr' ? ['Crit DMG 44%', 'Crit Rate 22%'] : ['Crit Rate 22%', 'Crit DMG 44%'];
    cost4WeaponHint = 'Для поддержки в приоритете Бонус лечения или % базового скейла';
  } else if (char.id === 'cartethyia' && activeWeaponStat === 'other') {
    // Cartethyia со своей HP% сигной играет 4-4-1-1-1 — нужны оба крита в двух Cost 4
    recommendedCost4 = ['Crit Rate 22%', 'Crit DMG 44%'];
    acceptableCost4 = [scaleMain4];
    cost4WeaponHint = 'В схеме 4-4-1-1-1 с HP%-сигной ставят пару CR + CD на двух Cost 4';
  } else if (activeWeaponStat === 'cr') {
    recommendedCost4 = ['Crit DMG 44%'];
    acceptableCost4 = ['Crit Rate 22%'];
    cost4WeaponHint = 'При оружии на КШ оптимум на Cost 4 — Крит. урон 44%';
  } else if (activeWeaponStat === 'cd') {
    recommendedCost4 = ['Crit Rate 22%'];
    acceptableCost4 = ['Crit DMG 44%'];
    cost4WeaponHint = 'При оружии на КУ оптимум на Cost 4 — Крит. шанс 22%';
  } else {
    recommendedCost4 = ['Crit Rate 22%'];
    acceptableCost4 = ['Crit DMG 44%'];
    cost4WeaponHint = 'Без крита в оружии надёжнее Крит. шанс 22% (КУ 44% — если КШ добран сабами)';
  }

  let recommendedCost3: string[];
  let acceptableCost3: string[];

  if (preferHealOn4) {
    recommendedCost3 = ['Energy Regen 32%'];
    acceptableCost3 = [scaleMain3, 'Element DMG 30%'];
  } else if (spec?.preferErOn3) {
    recommendedCost3 = ['Element DMG 30%', 'Energy Regen 32%'];
    acceptableCost3 = [scaleMain3];
  } else if (scaleBase === 'hp' && dmgFocus === 'heavy_dmg') {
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
        ...(activeWeaponStat === 'cr' ? ['Крит. урон', 'Крит. шанс'] : ['Крит. шанс', 'Крит. урон']),
        ...(dmgFocus === 'echo_skill' ? [] : dmgFocus === 'mixed' ? ['Навык / Высвобождение'] : [DMG_LABEL_RU[dmgFocus]]),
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
    sigStat,
    activeWeaponStat,
    weaponChoice,
    sonataName,
    sonataSummary,
    cost4Echo,
    recommendedCost4,
    acceptableCost4,
    recommendedCost3,
    acceptableCost3,
    recommendedCost1,
    prioritySubstats,
    cost4WeaponHint,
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
  const explicitElement = mainElement(mainStat);
  if (explicitElement && explicitElement !== element) {
    return { tier: 'mismatch', factor: 0.62, label: 'Другая стихия', hint: 'Бонус не усиливает урон стихии выбранного резонатора.' };
  }
  if (explicitElement) mainStat = GENERIC_ELEMENT;
  const normalizedMain = cost === 1 && mainStat === 'DEF 22.8%' ? 'DEF 18%' : mainStat;

  if (recommended.includes(normalizedMain)) {
    return {
      tier: 'optimal',
      factor: 1,
      label: 'BiS мейн-стат',
      hint: cost === 4 ? profile.cost4WeaponHint : 'Полностью подходит герою',
    };
  }

  if (cost === 4) {
    if (profile.acceptableCost4.includes(mainStat)) {
      if (profile.preferHealOn4) {
        return { tier: 'acceptable', factor: 0.92, label: 'Рабочий вариант', hint: 'Хорош для гибридной или критовой сборки' };
      }
      if (profile.activeWeaponStat === 'cr' && mainStat === 'Crit Rate 22%') {
        return {
          tier: 'acceptable',
          factor: 0.92,
          label: 'Рабочий вариант',
          hint: 'При оружии на Крит. шанс лучше Крит. урон 44%, иначе возможен перекап крит-шанса',
        };
      }
      if (profile.activeWeaponStat === 'cd' && mainStat === 'Crit DMG 44%') {
        return {
          tier: 'acceptable',
          factor: 0.91,
          label: 'Рабочий вариант',
          hint: 'Уступает Крит. шансу 22% при оружии на КУ (если КШ не добран сетом и сабстатами)',
        };
      }
      if (profile.activeWeaponStat === 'other' && mainStat === 'Crit DMG 44%') {
        return {
          tier: 'acceptable',
          factor: 0.94,
          label: 'Рабочий вариант',
          hint: 'Отличен при высоком КШ с сета/сабстатов; без крит-оружия надёжнее КШ 22%',
        };
      }
      return { tier: 'acceptable', factor: 0.92, label: 'Рабочий вариант', hint: profile.cost4WeaponHint };
    }

    const scaleMain4 = `${SCALE_LABEL[profile.scaleBase].replace('%', '')} ${profile.scaleBase === 'def' ? '41.8%' : '33%'}`;
    if (!profile.preferHealOn4 && role !== 'Healer' && mainStat === scaleMain4) {
      return { tier: 'acceptable', factor: 0.85, label: 'Компромисс', hint: 'Проигрывает критам на Cost 4' };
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
