import { NavLink } from 'react-router-dom';
import {
  Archive, BookOpen, Calculator, Dice5, House, Map, Newspaper, Settings,
  ShieldCheck, Skull, Trophy, Users,
} from 'lucide-react';
import type { LucideIcon } from 'lucide-react';
import { NAV_ITEMS } from '../../utils/constants';
import { CHARACTERS } from '../../data/characters';
import type { LuckSummaryCache } from '../../utils/pullMatch';
import { useRailHint } from './useRailHint';
import { ActivePill } from '../ui/ActivePill';

const ICONS: Record<string, LucideIcon> = {
  home: House,
  users: Users,
  bestiary: Skull,
  archive: Archive,
  dice: Dice5,
  map: Map,
  trophy: Trophy,
  calculator: Calculator,
  news: Newspaper,
  guides: BookOpen,
  settings: Settings,
  admin: ShieldCheck,
};

const GROUP_MAP: Record<string, 'db' | 'tools' | 'system'> = {
  home: 'db',
  characters: 'db',
  bestiary: 'db',
  meta: 'db',
  pulls: 'tools',
  map: 'tools',
  calculator: 'tools',
  guides: 'system',
  news: 'system',
  settings: 'system',
};

const admin = { id: 'admin', path: '/admin', label: 'Админка', icon: 'admin' };

const groups = [
  { key: 'db', title: 'ЭНЦИКЛОПЕДИЯ' },
  { key: 'tools', title: 'ТЕРМИНАЛЫ' },
  { key: 'system', title: 'СИСТЕМА' },
].map((group) => ({
  ...group,
  items: NAV_ITEMS.filter((item) => (GROUP_MAP[item.id] ?? 'system') === group.key),
}));

interface Props {
  collapsed: boolean;
  isAdmin: boolean;
  luckSummary: LuckSummaryCache | null;
  mapPercent: number;
}

export function SidebarNavigation({ collapsed, isAdmin, luckSummary, mapPercent }: Props) {
  const { handlers, hintElement } = useRailHint(collapsed);
  const badges: Record<string, string> = {
    characters: String(CHARACTERS.length),
    pulls: luckSummary?.luckGrade && luckSummary.luckGrade !== '—' ? luckSummary.luckGrade : '50/50',
    map: `${mapPercent}%`,
    admin: 'ROOT',
  };

  // Раздельные layoutId для раскрытого и свёрнутого состояния убирают «прыжок» пилюли при смене ширины меню
  const pillId = collapsed ? 'sidebar-collapsed' : 'sidebar-expanded';

  return (
    <nav {...handlers} aria-label="Основная навигация" className="sidebar-nav min-h-0 flex-1 overflow-y-auto overscroll-contain">
      {groups.map((group) => {
        const items = isAdmin && group.key === 'system' ? [...group.items, admin] : group.items;
        return (
          <div key={group.key} className="sidebar-group">
            <p className="sidebar-label" aria-hidden={collapsed}>{group.title}</p>
            {items.map((item) => {
              const Icon = ICONS[item.icon] ?? House;
              return (
                <NavLink
                  key={item.id}
                  to={item.path}
                  data-rail-label={item.label}
                  aria-label={collapsed ? item.label : undefined}
                  className="sidebar-link focus-ring"
                >
                  {({ isActive }) => (
                    <>
                      {isActive && <ActivePill id={pillId} />}
                      <Icon size={18} strokeWidth={1.75} className="shrink-0" aria-hidden="true" />
                      <span className="sidebar-fade-text flex min-w-0 flex-1 items-center gap-2 overflow-hidden">
                        <span className="flex-1 truncate whitespace-nowrap">{item.label}</span>
                        {badges[item.id] && (
                          <span className="sidebar-badge shrink-0">{badges[item.id]}</span>
                        )}
                      </span>
                    </>
                  )}
                </NavLink>
              );
            })}
          </div>
        );
      })}
      {hintElement}
    </nav>
  );
}
