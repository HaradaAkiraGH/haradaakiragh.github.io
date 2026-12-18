import { Filter, Search, X } from 'lucide-react';
import type { useBestiaryCatalog } from '../../hooks/useBestiaryCatalog';

const MATERIAL_SUBCATEGORIES = [
  'all',
  'Вознесение (Боссы)',
  'Диковинки мира',
  'Еженедельные боссы',
  'Оружие и Форте',
  'Дроп с врагов',
  'Опыт и Валюта',
] as const;

type Props = Pick<ReturnType<typeof useBestiaryCatalog>,
  'activeCategory' | 'selectCategory' | 'total' | 'search' | 'setSearch' | 'shelves' | 'subFilter' | 'setSubFilter' | 'rarityFilter' | 'setRarityFilter' | 'materialCount' | 'filteredEntries'>;

export function BestiaryFilters({ activeCategory, selectCategory, total, search, setSearch, shelves, subFilter, setSubFilter, rarityFilter, setRarityFilter, materialCount, filteredEntries }: Props) {
  return (
    <div className="glass-panel p-4 space-y-3">
        <div className="flex flex-wrap items-center gap-3">
          <div className="relative flex-1 min-w-0 basis-60">
            <Search
              className="absolute left-3.5 top-1/2 -translate-y-1/2 text-gray-400"
              size={16}
            />
            <input
              type="search" aria-label="Поиск по бестиарию"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Поиск по материалам, оружию, боссам или имени персонажа..."
              className="pl-10 pr-9 py-2.5 bg-[#090a10] border border-white/12 rounded-xl text-sm text-ivory placeholder-gray-500 focus-ring w-full"
            />
            {search && (
              <button
                type="button"
                aria-label="Очистить поиск по бестиарию" onClick={() => setSearch('')}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 hover:text-white"
              >
                <X size={15} />
              </button>
            )}
          </div>

          <div className="flex flex-wrap items-center gap-1.5">
            <button
              type="button"
              aria-pressed={activeCategory === null} onClick={() => selectCategory(null)}
              className={`px-3.5 py-2 rounded-full text-xs font-bold border transition-colors focus-ring ${
                activeCategory === null
                  ? 'bg-ivory text-bg border-transparent'
                  : 'bg-white/[0.04] border-glass-border text-gray-300 hover:text-ivory'
              }`}
            >
              Все полки · {total}
            </button>

            {shelves.map((sh) => (
              <button
                key={sh.category}
                type="button"
                aria-pressed={activeCategory === sh.category} onClick={() => selectCategory(sh.category)}
                className={`px-3.5 py-2 rounded-full text-xs font-bold border transition-colors focus-ring ${
                  activeCategory === sh.category
                    ? 'bg-ivory text-bg border-transparent'
                    : 'bg-white/[0.04] border-glass-border text-gray-300 hover:text-ivory'
                }`}
              >
                {sh.category} · {sh.count}
              </button>
            ))}
          </div>
        </div>

        {(activeCategory !== null || search.trim().length > 0) && (
          <div className="flex flex-wrap items-center justify-between gap-3 pt-3 border-t border-white/10">
            {activeCategory === 'Материалы' ? (
              <div className="flex flex-wrap items-center gap-1.5">
                {MATERIAL_SUBCATEGORIES.map((sub) => (
                  <button
                    key={sub}
                    type="button"
                    aria-pressed={subFilter === sub} onClick={() => setSubFilter(sub)}
                    className={`px-3 py-1.5 rounded-full text-xs font-semibold border transition-colors focus-ring ${
                      subFilter === sub
                        ? 'bg-white/[0.12] border-[rgb(var(--rim)/50%)] text-ivory'
                        : 'bg-white/[0.03] border-glass-border text-gray-400 hover:text-ivory'
                    }`}
                  >
                    {sub === 'all' ? `Все типы материалов (${materialCount})` : sub}
                  </button>
                ))}
              </div>
            ) : (
              <div className="text-xs text-gray-400 flex items-center gap-1.5">
                <Filter size={13} className="text-accent-light" />
                <span>Найдено предметов: {filteredEntries.length}</span>
              </div>
            )}

            <div className="flex items-center gap-1.5">
              {(['all', 5, 4, 3, 2] as const).map((r) => (
                <button
                  key={String(r)}
                  type="button"
                  aria-pressed={rarityFilter === r} onClick={() => setRarityFilter(r)}
                  className={`px-2.5 py-1 rounded-full text-xs font-bold border transition-colors focus-ring ${
                    rarityFilter === r
                      ? 'bg-ivory text-bg border-transparent'
                      : 'bg-white/[0.03] border-glass-border text-gray-400 hover:text-ivory'
                  }`}
                >
                  {r === 'all' ? 'Все ★' : `${r}★`}
                </button>
              ))}
            </div>
          </div>
        )}
      </div>
  );
}
