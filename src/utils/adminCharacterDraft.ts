import type { PrydwenTier, PrydwenRoleCol } from '../data/prydwenMeta';

export function slugifyName(input: string): string {
  return input
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '');
}

export const createEmptyCharacter = (): any => ({
  id: 'new-resonator',
  name: 'New Resonator',
  title: 'Астральный Странник',
  rarity: 5,
  element: 'Havoc',
  weapon: 'Sword',
  role: 'Main DPS',
  releaseDate: '2026-10',
  lore: 'Новый резонатор Соларис-3, добавленный через терминал администратора Stellar Wiki.',
  stats: { hp: 12450, atk: 445, def: 1180, energyRegen: 120 },
  targetStats: [
    { name: 'Crit Rate', value: '70–80%', note: 'Приоритет' },
    { name: 'Crit DMG', value: '265–285%', note: 'С учётом базовых 150%' },
    { name: 'ATK', value: '2200–2450+', note: 'На 90 ур.' },
    { name: 'Energy Regen', value: '120–130%', note: 'Для ульты по КД' },
  ],
  skillPriority: [
    { name: 'Forte Circuit', priority: 5, level: '10' },
    { name: 'Resonance Liberation', priority: 5, level: '10' },
    { name: 'Resonance Skill', priority: 4, level: '8–10' },
  ],
  strengths: [
    'Огромный взрывной урон по одиночным и групповым целям',
    'Удобная ротация и высокая мобильность',
  ],
  weaknesses: ['Требует сигнатурное оружие для максимального потенциала'],
  echoSets: [
    {
      name: 'Midnight Veil (5pc)',
      cost4: 'Nightmare: Impermanence Heron',
      costLayout: '4-3-3-1-1',
      cost4Main: 'Crit Rate / Crit DMG',
      cost3Main: 'Havoc DMG% / Havoc DMG%',
      cost1Main: 'ATK% / ATK%',
      substatsPriority: 'Crit Rate = Crit DMG > ATK% > Energy Regen > Basic Attack DMG%',
      description: '+10% Havoc DMG и бонус при смене резонатора',
      substats: ['Crit Rate', 'Crit DMG', 'ATK%', 'Energy Regen'],
    },
  ],
  weapons: [
    {
      name: 'Сигнатурный клинок 5★',
      stat: 'Crit DMG 48.6%',
      percent: 100,
      passive: 'Увеличивает атаку на 12% и бонус основного урона на 48%.',
      isBest: true,
      rank: 1,
      note: 'BiS (Сигнатурное)',
    },
  ],
  teams: [
    {
      name: 'Премиум Гиперкерри',
      priority: 1,
      tags: ['Hypercarry', 'BiS', 'Bane'],
      members: ['camellya', 'roccia', 'shorekeeper'],
      note: 'Максимальный урон под баффами Roccia и Shorekeeper.',
    },
  ],
  materials: [
    { type: 'Ascension', name: 'Topological Confinement', count: '46' },
    { type: 'Forte', name: 'Dreamless Feather', count: '26' },
    { type: 'Ascension', name: 'Nova', count: '60' },
    { type: 'Skill', name: 'Heterized Metallic Drip', count: '67' },
    { type: 'Skill', name: 'FF Whisperin Core', count: '61' },
    { type: 'Forte', name: 'Shell Credits', count: '2 200 000' },
  ],
  skills: [
    {
      type: 'Basic',
      name: 'Базовая серия ударов',
      description: 'Выполняет до 4 последовательных атак стихией резонатора.',
    },
    {
      type: 'Skill',
      name: 'Резонансный навык',
      description: 'Наносит концентрированный урон и накапливает шкалу Форте.',
    },
    {
      type: 'Forte',
      name: 'Контур Форте',
      description: 'При полной шкале активирует усиленную стойку с повышенными множителями.',
    },
    {
      type: 'Liberation',
      name: 'Резонансное освобождение',
      description: 'Обрушивает сокрушительный ультимативный удар по области.',
    },
    {
      type: 'Intro',
      name: 'Интро-навык',
      description: 'Атакует цель при входе на поле боя.',
    },
    {
      type: 'Outro',
      name: 'Аутро-навык',
      description: 'Усиливает следующего входящего на поле резонатора.',
    },
  ],
  constellations: [
    { name: 'Цепь S1', description: 'Повышает шанс крит. удара и устойчивость к прерыванию.' },
    { name: 'Цепь S2', description: 'Увеличивает множитель взрывного урона на 40%.' },
    { name: 'Цепь S3', description: 'Увеличивает уровень ультимейта и навыка.' },
    { name: 'Цепь S4', description: 'Даёт 25% бонус к урону всей команде при активации ульты.' },
    { name: 'Цепь S5', description: 'Повышает уровень базовой атаки и контура Форте.' },
    { name: 'Цепь S6', description: 'Открывает финальную форму с игнорированием 40% защиты врагов.' },
  ],
  metaRating: { tower: 'S', realm: 'S' },
  prydwenMeta: {
    toa: 'T0' as PrydwenTier,
    wastes: 'T0' as PrydwenTier,
    column: 'Main DPS' as PrydwenRoleCol,
    tags: ['Bane', 'AoE'],
  },
});
