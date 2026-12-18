// Полный каталог из 163 материалов Wuthering Waves (по базе wuwatracker.com/ru/items, патч 3.7):
// 26 боссов вознесения + 12 еженедельных боссов + 35 диковинок и руды +
// 28 материалов оружия/Форте (7 серий × 4 тира) + 40 ядер/колец/масок врагов (10 серий × 4 тира) +
// 22 предмета опыта, тюнеров и валюты = 163 материала.
import type { BestiaryEntry } from '../utils/api';
import { BOSS_DROPS, WEEKLY_DROPS, WORLD_SPECIALTIES, FORGERY_SERIES, ENEMY_SERIES, EXP_AND_CURRENCY } from './materialsCatalogData';

export interface BuiltinMaterial {
  id: number;
  category: 'Материалы';
  subcategory:
    | 'Вознесение (Боссы)'
    | 'Диковинки мира'
    | 'Еженедельные боссы'
    | 'Оружие и Форте'
    | 'Дроп с врагов'
    | 'Опыт и Валюта';
  name: string;
  rarity: 1 | 2 | 3 | 4 | 5;
  description: string;
  image: string;
  props: Record<string, string>;
  tags: string;
}

const matSvg = (bg1: string, bg2: string, accent: string, symbol: string, label = '') =>
  `data:image/svg+xml;utf8,` +
  encodeURIComponent(`
<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 160 160">
  <defs>
    <radialGradient id="g" cx="50%" cy="42%" r="62%">
      <stop offset="0%" stop-color="${bg1}" stop-opacity="0.98"/>
      <stop offset="68%" stop-color="${bg2}" stop-opacity="0.9"/>
      <stop offset="100%" stop-color="#090a10" stop-opacity="1"/>
    </radialGradient>
  </defs>
  <rect width="160" height="160" rx="22" fill="url(#g)"/>
  <circle cx="80" cy="76" r="52" fill="none" stroke="${accent}" stroke-opacity="0.45" stroke-width="2" stroke-dasharray="10 6"/>
  <text x="80" y="92" font-size="56" text-anchor="middle" fill="#ffffff" style="filter: drop-shadow(0 4px 10px rgba(0,0,0,0.85));">${symbol}</text>
  ${
    label
      ? `<text x="80" y="142" font-family="sans-serif" font-weight="800" font-size="15" text-anchor="middle" fill="${accent}" letter-spacing="1">${label}</text>`
      : ''
  }
</svg>`);

const RARITY_PALETTE: Record<number, [string, string, string]> = {
  5: ['#854d0e', '#271705', '#facc15'],
  4: ['#581c87', '#1e1035', '#c084fc'],
  3: ['#0369a1', '#0f172a', '#38bdf8'],
  2: ['#15803d', '#052e16', '#4ade80'],
  1: ['#374151', '#111827', '#9ca3af'],
};

const iconFor = (rarity: number, symbol: string, badge = '') => {
  const [b1, b2, acc] = RARITY_PALETTE[rarity] ?? RARITY_PALETTE[4];
  return matSvg(b1, b2, acc, symbol, badge);
};

export const BUILTIN_MATERIALS: BuiltinMaterial[] = (() => {
  const list: BuiltinMaterial[] = [];
  let idCounter = 9001;

  // 1. Боссы вознесения (26)
  for (const [name, source, chars, sym] of BOSS_DROPS) {
    list.push({
      id: idCounter++,
      category: 'Материалы',
      subcategory: 'Вознесение (Боссы)',
      name,
      rarity: 4,
      description: `Материал вознесения резонаторов Соларис-3. Добывается за победу над мировым боссом (${source}).`,
      image: iconFor(4, sym, 'BOSS'),
      props: {
        Тип: 'Вознесение персонажа',
        Источник: source,
        Персонажи: chars,
      },
      tags: `босс, вознесение, ${name.toLowerCase()}, ${chars.toLowerCase()}`,
    });
  }

  // 2. Еженедельные боссы (12)
  for (const [name, source, chars] of WEEKLY_DROPS) {
    list.push({
      id: idCounter++,
      category: 'Материалы',
      subcategory: 'Еженедельные боссы',
      name,
      rarity: 4,
      description: `Трофей еженедельного испытания (${source}) для прокачки верхних узлов Форте и навыков 7–10 ур.`,
      image: iconFor(4, '👑', 'WEEKLY'),
      props: {
        Тип: 'Прокачка Форте (Еженедельный босс)',
        Источник: source,
        Персонажи: chars,
      },
      tags: `еженедельный босс, форте, ${name.toLowerCase()}, ${chars.toLowerCase()}`,
    });
  }

  // 3. Диковинки мира (35)
  for (const [name, region, chars, sym] of WORLD_SPECIALTIES) {
    list.push({
      id: idCounter++,
      category: 'Материалы',
      subcategory: 'Диковинки мира',
      name,
      rarity: 2,
      description: `Региональная диковинка (${region}), необходимая для вознесения резонаторов, алхимии и крафта.`,
      image: iconFor(2, sym, 'WORLD'),
      props: {
        Тип: 'Диковинка вознесения / Ресурс',
        Регион: region,
        Персонажи: chars,
      },
      tags: `цветок, диковинка, руда, ${name.toLowerCase()}, ${chars.toLowerCase()}`,
    });
  }

  // 4. Оружие и Форте (28)
  const rarities: Array<2 | 3 | 4 | 5> = [2, 3, 4, 5];
  const tierLabels = ['T1', 'T2', 'T3', 'T4'];
  for (const series of FORGERY_SERIES) {
    series.items.forEach((itemName, idx) => {
      const r = rarities[idx];
      list.push({
        id: idCounter++,
        category: 'Материалы',
        subcategory: 'Оружие и Форте',
        name: itemName,
        rarity: r,
        description: `Материал ранга ${tierLabels[idx]} (${r}★) из данжа ${series.dungeon} для вознесения оружия и прокачки навыков категории ${series.weapon}.`,
        image: iconFor(r, '⚗️', tierLabels[idx]),
        props: {
          Оружие: series.weapon,
          Данж: series.dungeon,
          Ранг: `${tierLabels[idx]} (${r}★)`,
        },
        tags: `оружие, форте, данж, ${series.weapon.toLowerCase()}, ${itemName.toLowerCase()}`,
      });
    });
  }

  // 5. Дроп с врагов (40)
  for (const series of ENEMY_SERIES) {
    series.items.forEach((itemName, idx) => {
      const r = rarities[idx];
      list.push({
        id: idCounter++,
        category: 'Материалы',
        subcategory: 'Дроп с врагов',
        name: itemName,
        rarity: r,
        description: `Трофей ранга ${tierLabels[idx]} (${r}★), выпадающий с противников группы «${series.enemy}» или создаваемый в Синтезаторе.`,
        image: iconFor(r, '✦', tierLabels[idx]),
        props: {
          Источник: series.enemy,
          Ранг: `${tierLabels[idx]} (${r}★)`,
          Применение: 'Вознесение героев, оружия и Форте',
        },
        tags: `враги, ядро, дроп, ${series.enemy.toLowerCase()}, ${itemName.toLowerCase()}`,
      });
    });
  }

  // 6. Опыт и валюта (22)
  for (const [name, rarity, desc, sym] of EXP_AND_CURRENCY) {
    list.push({
      id: idCounter++,
      category: 'Материалы',
      subcategory: 'Опыт и Валюта',
      name,
      rarity,
      description: desc,
      image: iconFor(rarity, sym, 'ITEM'),
      props: {
        Тип: 'Ресурс развития и снабжения',
        Редкость: `${rarity}★`,
      },
      tags: `опыт, валюта, тюнер, ${name.toLowerCase()}`,
    });
  }

  return list;
})();

export const getBuiltinMaterialsAsEntries = (): BestiaryEntry[] =>
  BUILTIN_MATERIALS.map((m) => ({
    id: m.id,
    category: m.category,
    name: m.name,
    rarity: m.rarity,
    description: m.description,
    image: m.image,
    props: {
      Подкатегория: m.subcategory,
      ...m.props,
    },
    tags: `${m.subcategory.toLowerCase()}, ${m.tags}`,
    createdAt: '2026-10-20T00:00:00.000Z',
    updatedAt: '2026-10-20T00:00:00.000Z',
  }));