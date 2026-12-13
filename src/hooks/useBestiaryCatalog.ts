import type { BestiaryEntry } from '../utils/api';
import { useMemo, useState } from 'react';
import { useNavigate, useParams, useLocation } from 'react-router-dom';
import { getBuiltinMaterialsAsEntries } from '../data/materialsCatalog';
import { useBestiaryEntries } from './useBestiaryEntries';

const categoryIds = new Map([
  ['Материалы', 'materials'],
  ['Оружие', 'weapons'],
  ['Эхо', 'echoes'],
  ['Враги', 'enemies'],
]);

function categoryId(category: string) {
  return categoryIds.get(category) ?? `custom-${category}`;
}

export function useBestiaryCatalog() {
  const { pathname } = useLocation();
  const { catId } = useParams();
  const navigate = useNavigate();
  const { entries: serverEntries, loading, error, reload } = useBestiaryEntries();
  const [subFilter, setSubFilter] = useState<string>('all');
  const [rarityFilter, setRarityFilter] = useState<'all' | 5 | 4 | 3 | 2>('all');
  const [search, setSearch] = useState('');

  const allEntries = useMemo(() => {
    const builtin = getBuiltinMaterialsAsEntries();
    const existingNames = new Set(
      serverEntries.map((e) => `${e.category.toLowerCase()}|${e.name.toLowerCase()}`),
    );
    const merged = [...serverEntries];
    for (const b of builtin) {
      const key = `${b.category.toLowerCase()}|${b.name.toLowerCase()}`;
      if (!existingNames.has(key)) {
        merged.push(b);
      }
    }
    return merged;
  }, [serverEntries]);

  const shelves = useMemo(() => {
    const map = new Map<string, BestiaryEntry[]>();
    for (const item of allEntries) {
      const list = map.get(item.category) ?? [];
      list.push(item);
      map.set(item.category, list);
    }
    const order = categoryIds.keys();
    const keys = [...new Set([...order, ...map.keys()])].filter(
      (k) => loading || map.has(k),
    );
    return keys.map((cat) => {
      const items = map.get(cat) ?? [];
      const fives = items.filter((i) => i.rarity === 5).length;
      const fours = items.filter((i) => i.rarity === 4).length;
      return {
        category: cat,
        count: items.length,
        fives,
        fours,
        samples: items.slice(0, 4),
      };
    });
  }, [allEntries, loading]);

  const activeCategory = shelves.find(({ category }) => categoryId(category) === catId)?.category ?? null;
  const materialCount = shelves.find(({ category }) => category === 'Материалы')?.count ?? 0;
  const selectCategory = (category: string | null) => {
    setSubFilter('all');
    const path = category ? `/bestiary/${encodeURIComponent(categoryId(category))}` : '/bestiary';
    if (path !== pathname) navigate(path);
  };

  const filteredEntries = useMemo(() => {
    const q = search.trim().toLowerCase();
    return allEntries.filter((e) => {
      if (activeCategory && e.category !== activeCategory) return false;
      if (rarityFilter !== 'all' && e.rarity !== rarityFilter) return false;
      if (
        activeCategory === 'Материалы' &&
        subFilter !== 'all' &&
        e.props?.['Подкатегория'] !== subFilter
      ) {
        return false;
      }
      if (!q) return true;
      return (
        e.name.toLowerCase().includes(q) ||
        e.description.toLowerCase().includes(q) ||
        e.tags.toLowerCase().includes(q) ||
        Object.values(e.props ?? {}).some((v) => String(v).toLowerCase().includes(q))
      );
    });
  }, [allEntries, activeCategory, rarityFilter, subFilter, search]);

  return {
    pathname, serverEntries, loading, error, reload, shelves, materialCount, activeCategory, selectCategory,
    unavailable: Boolean(catId && !activeCategory), total: allEntries.length, filteredEntries,
    subFilter, setSubFilter, rarityFilter, setRarityFilter, search, setSearch,
  };
}
