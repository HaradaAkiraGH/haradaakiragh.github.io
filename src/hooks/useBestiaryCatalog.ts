import type { BestiaryEntry } from '../utils/api';
import { useMemo, useState } from 'react';
import { useNavigate, useParams, useLocation } from 'react-router-dom';
import { getBestiaryCounts } from '../utils/bestiaryCounts';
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

  const counts = useMemo(() => getBestiaryCounts(serverEntries), [serverEntries]);
  const allEntries = counts.mergedEntries;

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
  const materialCount = counts.materialsCount;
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
    pathname, serverEntries, loading, error, reload, shelves, materialCount,
    builtinCount: counts.builtinCount, pendingBuiltinCount: counts.pendingBuiltinCount,
    activeCategory, selectCategory,
    unavailable: Boolean(catId && !activeCategory), total: counts.totalCount, filteredEntries,
    subFilter, setSubFilter, rarityFilter, setRarityFilter, search, setSearch,
  };
}
