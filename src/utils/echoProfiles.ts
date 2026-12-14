import type { Character } from '../data/types';
import { ENGLISH_ECHO_SETS } from '../data/prydwenMeta';

export type StatScaleBase = 'atk' | 'hp' | 'def';
export type DamageFocus = 'basic_dmg' | 'heavy_dmg' | 'skill_dmg' | 'lib_dmg' | 'mixed';
export type ErNeed = 'normal' | 'medium' | 'high';

export interface EchoCharacterProfile {
  scaleBase: StatScaleBase;
  dmgFocus: DamageFocus;
  erNeed: ErNeed;
  /** Предпочтительный главный стат Cost 4, если не выбран универсальный крит */
  preferHealOn4?: boolean;
  preferCritRateOn4?: boolean;
  sonataName: string;
  sonataSummary: string;
  cost4Echo: string;
  recommendedCost4: string[];
  recommendedCost3: string[];
  recommendedCost1: string[];
  prioritySubstats: string[];
  note: string;
}

type OverrideSpec = Partial<Pick<EchoCharacterProfile, 'scaleBase' | 'dmgFocus' | 'erNeed' | 'preferHealOn4' | 'preferCritRateOn4' | 'note'>>;

const CHAR_OVERRIDES: Record<string, OverrideSpec> = {
  camellya: { dmgFocus: 'basic_dmg', erNeed: 'normal', note: 'Главный урон — Basic Attack в форме цветка.' },
  cartethyia: { scaleBase: 'hp', dmgFocus: 'basic_dmg', erNeed: 'medium', note: 'Редкий DPS со скейлом от HP% вместо ATK%.' },
  jinhsi: { dmgFocus: 'skill_dmg', erNeed: 'normal', note: 'Пик урона идёт с усиленного Resonance Skill.' },
  changli: { dmgFocus: 'skill_dmg', erNeed: 'medium', note: 'Сочетает Skill, Heavy и Liberation в quickswap.' },
  carlotta: { dmgFocus: 'skill_dmg', erNeed: 'normal', note: 'Крит и Resonance Skill DMG дают максимум урона.' },
  phrolova: { dmgFocus: 'skill_dmg', erNeed: 'normal', note: 'Высокие требования к Crit Rate / Crit DMG и Skill DMG.' },
  zani: { dmgFocus: 'heavy_dmg', erNeed: 'medium', note: 'Основная стойка усиливает Heavy Attack.' },
  phoebe: { dmgFocus: 'heavy_dmg', erNeed: 'medium', note: 'Тяжёлые атаки раскрывают Spectro Frazzle.' },
  lupa: { dmgFocus: 'lib_dmg', erNeed: 'medium', note: 'Burst-окно завязано на Resonance Liberation.' },
  augusta: { dmgFocus: 'heavy_dmg', erNeed: 'medium', note: 'Ставка на Heavy Attack и двойные криты.' },
  aemeath: { dmgFocus: 'lib_dmg', erNeed: 'medium', note: 'Высокий взрывной урон ультимейта и критов.' },
  hiyuki: { dmgFocus: 'basic_dmg', erNeed: 'normal', note: 'Постоянный Glacio-урон с базовых атак.' },
  zhezhi: { dmgFocus: 'basic_dmg', erNeed: 'high', note: 'Важна регулярная ульта (~130% ER) и Basic Attack.' },
  roccia: { dmgFocus: 'heavy_dmg', erNeed: 'medium', note: 'Стяжка и Heavy Attack под Havoc-отряды.' },
  cantarella: { dmgFocus: 'basic_dmg', erNeed: 'medium', note: 'Офф-филд урон, Basic Attack и подхил.' },
  ciaccona: { dmgFocus: 'mixed', erNeed: 'high', note: 'Быстрый цикл для наложения Aero Erosion.' },
  brant: { dmgFocus: 'basic_dmg', erNeed: 'high', note: 'С сетом Tidebreaking Courage критичен высокий ER (до 250%+).' },
  qingxiao: { dmgFocus: 'lib_dmg', erNeed: 'high', note: 'Координированный урон и частая ульта.' },
  shorekeeper: { scaleBase: 'hp', dmgFocus: 'mixed', erNeed: 'high', preferHealOn4: true, note: 'Нужно ~230–250% ER, HP% и Healing Bonus / Crit DMG.' },
  verina: { scaleBase: 'atk', dmgFocus: 'mixed', erNeed: 'high', preferHealOn4: true, note: 'Лечение скейлится от ATK% и требует высокого ER.' },
  baizhi: { scaleBase: 'hp', dmgFocus: 'mixed', erNeed: 'high', preferHealOn4: true, note: 'Лечение скейлится от HP% + нужен запас Energy Regen.' },
  youhu: { scaleBase: 'atk', dmgFocus: 'mixed', erNeed: 'high', preferHealOn4: true, note: 'Гибридный хилер: ценит ATK%, ER и криты.' },
  mornye: { scaleBase: 'def', dmgFocus: 'mixed', erNeed: 'high', preferHealOn4: true, note: 'Защитная поддержка со скейлом от DEF% и ER.' },
  jiyan: { dmgFocus: 'heavy_dmg', erNeed: 'medium', note: 'Вся ульта считается как Heavy Attack DMG.' },
  'xiangli-yao': { dmgFocus: 'lib_dmg', erNeed: 'medium', note: 'Почти весь урон — Resonance Liberation DMG.' },
  calcharo: { dmgFocus: 'lib_dmg', erNeed: 'medium', note: 'Пик урона сосредоточен в окне Liberation.' },
  yinlin: { dmgFocus: 'skill_dmg', erNeed: 'medium', note: 'Офф-филд урон и быстрые циклы Skill + Liberation.' },
  encore: { dmgFocus: 'basic_dmg', erNeed: 'medium', note: 'Атаки в состоянии ярости считаются Basic Attack.' },
  jianxin: { scaleBase: 'atk', dmgFocus: 'heavy_dmg', erNeed: 'high', note: 'Щиты и хил скейлятся от ATK%, нужна энергия под ульту.' },
  taoqi: { scaleBase: 'def', dmgFocus: 'lib_dmg', erNeed: 'high', note: 'Щиты и урон полностью зависят от DEF%.' },
  yuanwu: { scaleBase: 'def', dmgFocus: 'skill_dmg', erNeed: 'normal', note: 'Координированная турель скейлится от DEF%.' },
  sanhua: { dmgFocus: 'skill_dmg', erNeed: 'medium', note: 'Очень быстрая прокачка Concerto: Skill + Liberation.' },
  mortefi: { dmgFocus: 'lib_dmg', erNeed: 'high', note: 'Координированные выстрелы ульты — главный источник урона.' },
  danjin: { dmgFocus: 'heavy_dmg', erNeed: 'normal', note: 'Мощные тяжелые удары при минимальном затрате энергии.' },
  chixia: { dmgFocus: 'skill_dmg', erNeed: 'normal', note: 'Скоростная стрельба через Resonance Skill.' },
  'rover-havoc': { dmgFocus: 'lib_dmg', erNeed: 'normal', note: 'Взрывная форма усиливает ульту и базовые атаки.' },
  'rover-spectro': { dmgFocus: 'skill_dmg', erNeed: 'medium', note: 'Универсальный Frazzle-саппорт/саб-DPS.' },
  'rover-aero': { dmgFocus: 'skill_dmg', erNeed: 'high', note: 'Поддержка Aero-отрядов: нужен хороший Energy Regen.' },
};

const DMG_LABEL: Record<DamageFocus, string> = {
  basic_dmg: 'Basic Attack DMG',
  heavy_dmg: 'Heavy Attack DMG',
  skill_dmg: 'Resonance Skill DMG',
  lib_dmg: 'Resonance Liberation DMG',
  mixed: 'Урон навыков',
};

const SCALE_LABEL: Record<StatScaleBase, string> = {
  atk: 'ATK%',
  hp: 'HP%',
  def: 'DEF%',
};

function findSonataForCharacter(char: Character): { name: string; summary: string; cost4: string } {
  const fromChar = char.echoSets?.[0];
  const normalizedName = char.name.toLowerCase();
  const prydwenSet = ENGLISH_ECHO_SETS.find((s) =>
    s.bestFor.toLowerCase().includes(normalizedName),
  );

  if (fromChar) {
    return {
      name: prydwenSet?.name ? `${fromChar.name} (${prydwenSet.name})` : fromChar.name,
      summary: prydwenSet?.sonata ?? 'Схема 4-3-3-1-1 под стихию и роль героя',
      cost4: fromChar.cost4,
    };
  }
  if (prydwenSet) {
    return { name: prydwenSet.name, summary: prydwenSet.sonata, cost4: 'Cost 4 этого сета' };
  }
  if (char.role === 'Healer') {
    return {
      name: 'Rejuvenating Glow',
      summary: '2pc Healing +10% · 5pc Бафф ATK +15% команде',
      cost4: 'Fallacy of No Return / Bell-Borne',
    };
  }
  if (char.role === 'Sub DPS' || char.role === 'Support') {
    return {
      name: 'Moonlit Clouds',
      summary: '2pc ER +10% · 5pc Бафф ATK +22.5% следующему герою',
      cost4: 'Impermanence Heron',
    };
  }
  return {
    name: `${char.element} Sonata (5pc)`,
    summary: `2pc ${char.element} DMG +10% · 5pc усиление стихии`,
    cost4: 'Сигнатурный босс Cost 4',
  };
}

export function getEchoCharacterProfile(char: Character): EchoCharacterProfile {
  const custom = CHAR_OVERRIDES[char.id] ?? {};
  const scaleBase: StatScaleBase = custom.scaleBase ?? (char.role === 'Defender' ? 'def' : 'atk');
  const dmgFocus: DamageFocus = custom.dmgFocus ?? (char.role === 'Main DPS' ? 'mixed' : 'skill_dmg');
  const erNeed: ErNeed = custom.erNeed ?? (char.role === 'Healer' || char.role === 'Support' ? 'high' : char.role === 'Sub DPS' ? 'medium' : 'normal');
  const preferHealOn4 = custom.preferHealOn4 ?? char.role === 'Healer';

  const scaleLabel = SCALE_LABEL[scaleBase];
  const scaleMain3 = scaleBase === 'atk' ? 'ATK 30%' : scaleBase === 'hp' ? 'HP 30%' : 'DEF 38%';
  const scaleMain1 = scaleBase === 'atk' ? 'ATK 18%' : scaleBase === 'hp' ? 'HP 22.8%' : 'DEF 22.8%';

  const recommendedCost4 = preferHealOn4
    ? ['Healing Bonus 26.4%', ...(scaleBase === 'hp' ? ['HP 33%', 'Crit DMG 44%'] : [scaleBase === 'def' ? 'DEF 41.8%' : 'ATK 33%'])]
    : ['Crit Rate 22%', 'Crit DMG 44%'];

  const recommendedCost3 = char.role === 'Healer' || (char.role === 'Support' && erNeed === 'high')
    ? ['Energy Regen 32%', scaleMain3]
    : erNeed === 'high'
    ? ['Element DMG 30%', 'Energy Regen 32%']
    : ['Element DMG 30%', scaleMain3];

  const recommendedCost1 = [scaleMain1];

  const prioritySubstats = char.role === 'Healer'
    ? ['Energy Regen', scaleLabel, ...(scaleBase === 'hp' ? ['Crit DMG'] : []), 'Flat ' + scaleBase.toUpperCase()]
    : [
        'Crit Rate',
        'Crit DMG',
        ...(erNeed === 'high' ? ['Energy Regen'] : []),
        ...(dmgFocus !== 'mixed' ? [DMG_LABEL[dmgFocus]] : ['Skill / Liberation DMG']),
        scaleLabel,
        ...(erNeed !== 'high' ? ['Energy Regen'] : []),
      ];

  const sonata = findSonataForCharacter(char);
  const defaultNote =
    char.role === 'Healer'
      ? `Ключевой приоритет — набрать Energy Regen и ${scaleLabel} для стабильного лечения.`
      : `Классический ориентир ${char.role}: баланс критов (1:2) и ${scaleLabel}.`;

  return {
    scaleBase,
    dmgFocus,
    erNeed,
    preferHealOn4,
    sonataName: sonata.name,
    sonataSummary: sonata.summary,
    cost4Echo: sonata.cost4,
    recommendedCost4,
    recommendedCost3,
    recommendedCost1,
    prioritySubstats,
    note: custom.note ?? defaultNote,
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
): MainStatVerdict {
  const recommended =
    cost === 4 ? profile.recommendedCost4 : cost === 3 ? profile.recommendedCost3 : profile.recommendedCost1;

  if (recommended.includes(mainStat)) {
    return { tier: 'optimal', factor: 1, label: 'BiS мейн-стат', hint: 'Полностью подходит герою' };
  }

  // На Cost 4 Crit Rate / Crit DMG допустимы и на саппортах вроде Shorekeeper, а ATK/HP% — рабочий компромисс
  if (cost === 4) {
    if (profile.preferHealOn4 && (mainStat === 'Crit DMG 44%' || mainStat === 'HP 33%' || mainStat === 'ATK 33%' || mainStat === 'DEF 41.8%')) {
      return { tier: 'acceptable', factor: 0.92, label: 'Рабочий вариант', hint: 'Уступает Healing Bonus, но жизнеспособен' };
    }
    if (!profile.preferHealOn4 && role !== 'Healer' && mainStat === `${SCALE_LABEL[profile.scaleBase].replace('%', '')} ${profile.scaleBase === 'def' ? '41.8%' : '33%'}`) {
      return { tier: 'acceptable', factor: 0.88, label: 'Компромисс', hint: 'Проигрывает Crit Rate / Crit DMG на Cost 4' };
    }
  }

  if (cost === 3) {
    if (mainStat === 'Element DMG 30%' && profile.erNeed === 'high') {
      return { tier: 'acceptable', factor: 0.94, label: 'Рабочий вариант', hint: 'При нехватке энергии лучше ER 32%' };
    }
    if (mainStat === 'Energy Regen 32%' && profile.erNeed === 'medium') {
      return { tier: 'acceptable', factor: 0.92, label: 'Компромисс', hint: 'Удобно для ротации, но меньше урона' };
    }
    if (
      (profile.scaleBase === 'atk' && mainStat === 'ATK 30%') ||
      (profile.scaleBase === 'hp' && mainStat === 'HP 30%') ||
      (profile.scaleBase === 'def' && mainStat === 'DEF 38%')
    ) {
      return { tier: 'acceptable', factor: 0.91, label: 'Компромисс', hint: 'Можно использовать при сильных сабстатах' };
    }
  }

  return {
    tier: 'mismatch',
    factor: 0.62,
    label: 'Мимо сборки',
    hint: `Рекомендуется: ${recommended.join(' / ')}`,
  };
}
