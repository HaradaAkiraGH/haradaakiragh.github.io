import { getTowerTier, TOWER_TIERS, towerRank } from '../utils/characterTier';
import { characterTitle } from '../utils/characterTitle';
import { useMemo, useState } from 'react';
import {
  Search,
  RotateCcw,
  LayoutGrid,
  Grid,
  X,
} from 'lucide-react';
import { useSettings } from '../hooks/useSettings';
import { useCharacterCatalog } from '../hooks/useCharacterCatalog';
import { getCachedResonanceChains } from '../utils/pullMatch';
import { FilterDropdown } from '../components/ui/FilterDropdown';
import { StellarMark } from '../components/ui/StellarMark';
import '../components/characters/encyclopedia.css';
import { CatalogCharacterCard } from '../components/characters/CharacterCard';
import {
  ELEMENTS,
  WEAPON_LABELS,
  WEAPON_ICONS,
} from '../utils/constants';
import type { ElementType, WeaponType, CharacterRole } from '../data/types';
import { useDocumentMeta } from '../hooks/useDocumentMeta';

const ROLE_OPTIONS: CharacterRole[] = [
  'Main DPS',
  'Sub DPS',
  'Support',
  'Healer',
  'Defender',
];

export const CharactersPage = () => {
  useDocumentMeta({
    title: 'Персонажи — Stellar Wiki',
    description: 'Полный каталог резонаторов Wuthering Waves: билды, эхо, ротации и мета-рейтинг.',
  });

  const characters = useCharacterCatalog();
  const [chains] = useState(getCachedResonanceChains);
  const [search, setSearch] = useState('');
  const [filterElement, setFilterElement] = useState<'all' | ElementType>('all');
  const [filterWeapon, setFilterWeapon] = useState<'all' | WeaponType>('all');
  const [filterRarity, setFilterRarity] = useState<'all' | 5 | 4>('all');
  const [filterRole, setFilterRole] = useState('all');
  const [{ showMetaBadge }] = useSettings();
  const [filterTier, setFilterTier] = useState('all');
  const [sortBy, setSortBy] = useState('meta');
  const [compactGrid, setCompactGrid] = useState(false);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    const list = characters.filter((c) => {
      if (filterTier !== 'all' && getTowerTier(c) !== filterTier) return false;
      if (filterElement !== 'all' && c.element !== filterElement) return false;
      if (filterWeapon !== 'all' && c.weapon !== filterWeapon) return false;
      if (filterRarity !== 'all' && c.rarity !== filterRarity) return false;
      if (filterRole !== 'all' && c.role !== filterRole) return false;
      if (
        q &&
        !c.name.toLowerCase().includes(q) &&
        !characterTitle(c.title).toLowerCase().includes(q) &&
        !c.role.toLowerCase().includes(q)
      ) {
        return false;
      }
      return true;
    });

    if (sortBy === 'name') {
      return list.sort((a, b) => a.name.localeCompare(b.name));
    }
    if (sortBy === 'rarity') {
      return list.sort((a, b) => b.rarity - a.rarity || a.name.localeCompare(b.name));
    }
    if (sortBy === 'meta') {
      return list.sort(
        (a, b) =>
          towerRank(a) - towerRank(b) ||
          b.rarity - a.rarity,
      );
    }
    return list;
  }, [characters, search, filterElement, filterWeapon, filterRarity, filterRole, filterTier, sortBy]);

  const hasActiveFilters =
    filterTier !== 'all' ||
    filterElement !== 'all' ||
    filterWeapon !== 'all' ||
    filterRarity !== 'all' ||
    filterRole !== 'all' ||
    search.trim().length > 0;

  const resetFilters = () => {
    setFilterTier('all');
    setFilterElement('all');
    setFilterWeapon('all');
    setFilterRarity('all');
    setFilterRole('all');
    setSearch('');
  };

  const fives = filtered.filter(c => c.rarity === 5).length;

  return (
    <div className="encyclopedia space-y-5">
      <section className="glass-panel archive-header amber-edge relative z-20">
        <header className="catalog-heading">
          <div>
            <p className="archive-eyebrow"><StellarMark size={16} /> Архив резонаторов</p>
            <h1>Персонажи <span>{characters.length}</span></h1>
          </div>
          <div className="catalog-search">
            <Search size={17} aria-hidden="true" />
            <input value={search} onChange={event => setSearch(event.target.value)}
              placeholder="Поиск по имени, титулу или роли" aria-label="Поиск персонажей" />
            {search && <button className="focus-ring" aria-label="Очистить поиск" onClick={() => setSearch('')}><X size={17} /></button>}
          </div>
        </header>
        <div className="catalog-filters">
          <div className="filter-line glyphs" role="group" aria-label="Стихия">
            <button className="filter-pill" aria-pressed={filterElement === 'all'} onClick={() => setFilterElement('all')} aria-label="Все стихии">Все<span>стихии</span></button>
            {(Object.keys(ELEMENTS) as ElementType[]).map(key => (
              <button key={key} className="filter-pill" title={ELEMENTS[key].label} aria-label={ELEMENTS[key].label} aria-pressed={filterElement === key}
                onClick={() => setFilterElement(filterElement === key ? 'all' : key)}>
                <img src={ELEMENTS[key].icon} alt="" /><span>{ELEMENTS[key].label}</span>
              </button>
            ))}
          </div>
          <div className="filter-line" role="group" aria-label="Редкость">
            {(['all', 5, 4] as const).map(value => (
              <button key={value} className="filter-pill" aria-pressed={filterRarity === value} onClick={() => setFilterRarity(value)}>
                {value === 'all' ? 'Любая ★' : `${value} ★`}
              </button>
            ))}
          </div>
          <div className="filter-line glyphs" role="group" aria-label="Оружие">
            <button className="filter-pill" aria-pressed={filterWeapon === 'all'} onClick={() => setFilterWeapon('all')} aria-label="Всё оружие">Всё<span>оружие</span></button>
            {(Object.keys(WEAPON_LABELS) as WeaponType[]).map(key => (
              <button key={key} className="filter-pill" title={WEAPON_LABELS[key]} aria-label={WEAPON_LABELS[key]} aria-pressed={filterWeapon === key}
                onClick={() => setFilterWeapon(filterWeapon === key ? 'all' : key)}>
                <img src={WEAPON_ICONS[key]} alt="" /><span>{WEAPON_LABELS[key]}</span>
              </button>
            ))}
          </div>
          <div className="filter-line">
            <FilterDropdown value={filterRole} ariaLabel="Фильтр по роли" onChange={setFilterRole}
              options={[{ value: 'all', label: 'Все роли' }, ...ROLE_OPTIONS.map(label => ({ value: label, label }))]} />
            <FilterDropdown value={filterTier} ariaLabel="Фильтр по тиру Башни" onChange={setFilterTier}
              options={[{ value: 'all', label: 'Все тиры' }, ...TOWER_TIERS.map(t => ({ value: t, label: t }))]} />
            <FilterDropdown value={sortBy} ariaLabel="Сортировка" onChange={setSortBy} align="end" options={[
              { value: 'default', label: 'По умолчанию' },
              { value: 'meta', label: 'По мете (T0 → T3)' },
              { value: 'rarity', label: 'По редкости' },
              { value: 'name', label: 'По имени' },
            ]} />
          </div>
        </div>
      </section>
      <div className="catalog-toolbar">
        <p aria-live="polite">Найдено <strong>{filtered.length}</strong></p>
        <span>5★ · {fives}</span>
        <span>4★ · {filtered.length - fives}</span>
        <div className="ml-auto flex items-center gap-2">
          {hasActiveFilters && (
            <button className="filter-pill" onClick={resetFilters} aria-label="Сбросить фильтры">
              <RotateCcw size={14} /><span className="hidden sm:inline">Сброс</span>
            </button>
          )}
          <button className="filter-pill" onClick={() => setCompactGrid(!compactGrid)}
            title={compactGrid ? 'Крупные карточки' : 'Компактная сетка'} aria-pressed={compactGrid}>
            {compactGrid ? <LayoutGrid size={16} /> : <Grid size={16} />}
          </button>
        </div>
      </div>
      <div className="character-grid" data-compact={compactGrid}>
        {filtered.map(char => <CatalogCharacterCard key={char.id} showMetaBadge={showMetaBadge !== false} character={char} chain={chains[char.id]} />)}
      </div>
      {!filtered.length && (
        <div className="glass-panel space-y-4 py-12 text-center">
          <p className="text-lg font-bold">Резонаторы не найдены</p>
          <button onClick={resetFilters} className="ui-primary focus-ring">Сбросить все фильтры</button>
        </div>
      )}
    </div>
  );
};
