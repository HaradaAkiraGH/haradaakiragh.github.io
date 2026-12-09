import { NavLink } from 'react-router-dom';
import { motion } from 'framer-motion';
import {
  Archive, BookOpen, Calculator, Dice5, House, Map, Newspaper, Settings,
  ShieldCheck, Skull, Trophy, Users,
} from 'lucide-react';
import type { LucideIcon } from 'lucide-react';
import { NAV_ITEMS } from '../../utils/constants';
import { CHARACTERS } from '../../data/characters';
import type { LuckSummaryCache } from '../../utils/pullMatch';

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

const SPRING = { type: 'spring' as const, bounce: 0.2, duration: 0.5 };

type NavItem = (typeof NAV_ITEMS)[number];
const navItems: NavItem[] = NAV_ITEMS.some((item) => item.path === '/bestiary') ? NAV_ITEMS : [
  ...NAV_ITEMS.slice(0, 2),
  { id: 'bestiary', label: 'Бестиарий', icon: 'bestiary', path: '/bestiary' },
  ...NAV_ITEMS.slice(2),
];
const groups = [
  { key: 'db', title: 'ЭНЦИКЛОПЕДИЯ' },
  { key: 'tools', title: 'ТЕРМИНАЛЫ' },
  { key: 'system', title: 'СИСТЕМА' },
].map((group) => ({
  ...group,
  items: navItems.filter((item) => (GROUP_MAP[item.id] ?? 'system') === group.key),
}));

interface Props {
  collapsed: boolean;
  isAdmin: boolean;
  luckSummary: LuckSummaryCache | null;
  mapPercent: number;
}

export function SidebarNavigation({ collapsed, isAdmin, luckSummary, mapPercent }: Props) {
  const getBadgeForItem = (id: string): { text: string; highlight?: boolean } | null => {
    switch (id) {
      case 'characters':
        return { text: String(CHARACTERS.length), highlight: true };
      case 'pulls':
        return luckSummary?.luckGrade && luckSummary.luckGrade !== '—'
          ? { text: luckSummary.luckGrade, highlight: true }
          : { text: '50/50' };
      case 'map':
        return { text: `${mapPercent}%` };
      case 'meta':
        return { text: 'T0' };
      case 'calculator':
        return { text: 'ECHO' };
      default:
        return null;
    }
  };

  return (
    <nav aria-label="Основная навигация" className="relative z-10 min-h-0 flex-1 space-y-3 overflow-y-auto overflow-x-hidden overscroll-contain px-3 py-3 no-scrollbar [@media(max-height:920px)]:space-y-2">
      {groups.map((group) => (
        <div key={group.key} className="space-y-1">
          {!collapsed ? (
            <div className="px-3 pb-1 flex items-center gap-2">
              <span className="text-[9px] font-extrabold tracking-[0.22em] text-gray-500 uppercase">
                {group.title}
              </span>
              <span className="flex-1 h-[1px] bg-gradient-to-r from-white/[0.05] to-transparent" />
            </div>
          ) : (
            <div className="mx-3 my-1 h-[1px] bg-white/[0.05]" />
          )}

          {group.items.map((item) => {
            const Icon = ICONS[item.icon] ?? House;
            const badge = getBadgeForItem(item.id);

            return (
              <NavLink
                key={item.id}
                to={item.path}
                title={item.label}
                className={({ isActive }) =>
                  `group relative flex items-center rounded-xl transition-all duration-200 focus-ring ${
                    collapsed ? 'justify-center px-2 py-2 [@media(max-height:920px)]:py-1' : 'justify-between px-3 py-2 [@media(max-height:920px)]:py-1'
                  } ${
                    isActive
                      ? 'text-ivory'
                      : 'text-gray-400 hover:text-ivory hover:bg-white/[0.04]'
                  }`
                }
              >
                {({ isActive }) => (
                  <>
                    {isActive && (
                      <motion.span
                        layoutId="nav-pill"
                        className="absolute inset-0 rounded-xl bg-gradient-to-r from-accent/25 via-accent/10 to-transparent shadow-[0_0_20px_rgba(202,160,125,0.14)]"
                        transition={SPRING}
                      />
                    )}

                    {isActive && (
                      <motion.span
                        layoutId="nav-bar"
                        className="absolute left-1 top-2 bottom-2 w-1 rounded-full bg-gradient-to-b from-ivory to-accent shadow-[0_0_8px_rgba(247,236,230,0.9)]"
                        transition={SPRING}
                      />
                    )}

                    <div className="relative z-10 flex items-center gap-3 min-w-0">
                      <span
                        className={`w-7 h-7 rounded-lg flex items-center justify-center shrink-0 transition-colors ${
                          isActive
                            ? 'bg-accent/25 text-accent-light'
                            : 'bg-white/[0.03] text-gray-400 group-hover:text-ivory group-hover:bg-white/[0.07]'
                        }`}
                      >
                        <Icon size={15} />
                      </span>

                      {!collapsed && (
                        <span className="text-[13px] font-semibold truncate">{item.label}</span>
                      )}
                    </div>

                    {!collapsed && badge && (
                      <span
                        className={`relative z-10 px-1.5 py-0.5 rounded-md text-[10px] font-extrabold tracking-wider tabular-nums shrink-0 ${
                          isActive || badge.highlight
                            ? 'bg-accent/20 text-accent-light'
                            : 'bg-white/[0.05] text-gray-400'
                        }`}
                      >
                        {badge.text}
                      </span>
                    )}
                  </>
                )}
              </NavLink>
            );
          })}
        </div>
      ))}

      {isAdmin && (
        <div className="pt-1">
          <NavLink
            to="/admin"
            title="Админка"
            className={({ isActive }) =>
              `group relative flex items-center rounded-xl transition-all duration-200 focus-ring ${
                collapsed ? 'justify-center px-2 py-2 [@media(max-height:920px)]:py-1' : 'justify-between px-3 py-2 [@media(max-height:920px)]:py-1'
              } ${
                isActive
                  ? 'text-amber-200'
                  : 'text-amber-300/80 hover:text-amber-200 hover:bg-amber-500/10'
              }`
            }
          >
            {({ isActive }) => (
              <>
                {isActive && (
                  <motion.span
                    layoutId="nav-pill"
                    className="absolute inset-0 rounded-xl bg-gradient-to-r from-amber-500/25 via-amber-500/10 to-transparent"
                    transition={SPRING}
                  />
                )}
                <div className="relative z-10 flex items-center gap-3 min-w-0">
                  <span className="w-7 h-7 rounded-lg bg-amber-500/20 text-amber-300 flex items-center justify-center shrink-0">
                    <ShieldCheck size={15} />
                  </span>
                  {!collapsed && (
                    <span className="text-[13px] font-bold truncate">Админка</span>
                  )}
                </div>
                {!collapsed && (
                  <span className="relative z-10 px-1.5 py-0.5 rounded-md bg-amber-500/20 text-[9px] font-black uppercase tracking-wider text-amber-200">
                    ROOT
                  </span>
                )}
              </>
            )}
          </NavLink>
        </div>
      )}
    </nav>
  );
}
