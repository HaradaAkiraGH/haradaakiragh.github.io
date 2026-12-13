import { Modal } from '../ui/Modal';
import { useAuth } from '../../hooks/useAuth';
// Мобильный таб-бар: 4 вкладки + «Ещё» со шторкой.
// Высота и шторка учитывают safe-area (notch / home-индикатор).
import { useEffect, useState } from 'react';
import { NavLink, useLocation } from 'react-router-dom';
import { motion } from 'framer-motion';
import {
  House, Users, Map, Trophy, User, MoreHorizontal,
  Search, ShieldCheck, type LucideIcon, Newspaper, BookOpen, Settings as SettingsIcon, X, Calculator, Dice5, Skull,
} from 'lucide-react';
import { MOBILE_NAV_ITEMS, MORE_ITEMS } from '../../utils/constants';

const ICONS: Record<string, LucideIcon> = {
  home: House, users: Users, map: Map, trophy: Trophy, user: User, more: MoreHorizontal,
  news: Newspaper, guides: BookOpen, settings: SettingsIcon, calculator: Calculator,
  dice: Dice5, bestiary: Skull, admin: ShieldCheck,
};

const ADMIN_ITEM = { id: 'admin', label: 'Админка', icon: 'admin', path: '/admin' };

export const MobileNav = ({ onOpenSearch }: { onOpenSearch: () => void }) => {
  const { pathname } = useLocation();
  const { user } = useAuth();
  const items = user?.role === 'admin' ? [...MORE_ITEMS, ADMIN_ITEM] : MORE_ITEMS;
  const [sheetOpen, setSheetOpen] = useState(false);
  useEffect(() => {
    const media = matchMedia('(min-width: 768px)');
    const onResize = () => { if (media.matches) setSheetOpen(false); };
    media.addEventListener('change', onResize);
    return () => media.removeEventListener('change', onResize);
  }, []);
  return (
    <>
      <nav aria-label="Мобильная навигация" className="md:hidden fixed bottom-0 left-0 right-0 h-[calc(4rem+env(safe-area-inset-bottom,0px))] pb-[env(safe-area-inset-bottom,0px)] bg-bg-secondary/90 backdrop-blur-xl border-t border-glass-border z-50 flex items-stretch justify-around px-1">
        {MOBILE_NAV_ITEMS.map((item) => {
          const Icon = ICONS[item.icon] ?? House;
          const isMore = item.id === 'more';
          if (isMore) {
            const active = items.some(({ path }) => pathname === path || pathname.startsWith(path + '/'));
            return (
              <button
                key={item.id}
                onClick={() => setSheetOpen(true)}
                className={`relative flex flex-col items-center justify-center gap-1 w-full rounded-lg transition-colors focus-ring ${
                  active ? 'text-accent-light' : 'text-gray-400'
                }`}
                aria-haspopup="dialog"
                aria-expanded={sheetOpen}
                aria-label="Ещё разделы"
              >
                <Icon size={21} />
                <span className="text-[11px] font-semibold leading-none">{item.label}</span>
                {active && (
                  <motion.span layoutId="mobile-dot" className="absolute bottom-1 w-1 h-1 rounded-full bg-accent-light" />
                )}
              </button>
            );
          }
          return (
            <NavLink
              key={item.id}
              to={item.path}
              className={({ isActive }) =>
                `relative flex flex-col items-center justify-center gap-1 w-full rounded-lg transition-colors focus-ring ${
                  isActive ? 'text-accent-light' : 'text-gray-400'
                }`
              }
              aria-label={item.label}
            >
              {({ isActive }) => (
                <>
                  <Icon size={21} />
                  <span className="text-[11px] font-semibold leading-none">{item.label}</span>
                  {isActive && (
                    <motion.span layoutId="mobile-dot" className="absolute bottom-1 w-1 h-1 rounded-full bg-accent-light" />
                  )}
                </>
              )}
            </NavLink>
          );
        })}
      </nav>
      {/* Шторка «Ещё» */}
      {sheetOpen && (
        <Modal label="Ещё разделы" className="md:hidden z-[60] bg-black/70 backdrop-blur-sm" onClose={() => setSheetOpen(false)}>
          <div
            className="absolute bottom-0 left-0 right-0 max-h-full overflow-y-auto rounded-t-3xl bg-bg-secondary/95 backdrop-blur-2xl border-t border-glass-border p-4 pb-[calc(2rem+env(safe-area-inset-bottom,0px))] animate-slide-up"
          >
            <div className="flex items-center justify-between mb-3">
              <h3 className="font-semibold text-ivory">Ещё разделы</h3>
              <button onClick={() => setSheetOpen(false)} className="size-11 grid place-items-center rounded-lg text-gray-400 hover:text-ivory focus-ring" aria-label="Закрыть">
                <X size={18} />
              </button>
            </div>
            <div className="space-y-1">
              <button type="button" onClick={() => { setSheetOpen(false); onOpenSearch(); }}
                className="flex w-full items-center gap-3 rounded-xl px-4 py-3 text-gray-300 hover:bg-glass-hover focus-ring">
                <Search size={20} /> Поиск по базе
              </button>
              {items.map((item) => {
                const Icon = ICONS[item.icon] ?? House;
                return (
                  <NavLink
                    key={item.id}
                    to={item.path}
                    onClick={() => setSheetOpen(false)}
                    className={({ isActive }) =>
                      `flex items-center gap-3 px-4 py-3.5 rounded-xl transition-colors focus-ring ${
                        isActive ? 'bg-accent/15 text-ivory border border-accent/30' : 'text-gray-300 hover:bg-glass-hover'
                      }`
                    }
                  >
                    <Icon size={20} />
                    <span className="font-medium">{item.label}</span>
                  </NavLink>
                );
              })}
            </div>
          </div>
        </Modal>
      )}
    </>
  );
};