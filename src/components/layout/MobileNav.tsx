// Мобильный таб-бар: 4 вкладки + «Ещё» со шторкой.
// Высота и шторка учитывают safe-area (notch / home-индикатор).
import { useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import { ActivePill } from '../ui/ActivePill';
import { NavLink, useLocation } from 'react-router-dom';
import {
  House, Users, Map, Trophy, User, MoreHorizontal,
  Search, ShieldCheck, type LucideIcon, Newspaper, BookOpen, Settings as SettingsIcon, X, Calculator, Dice5, Skull,
} from 'lucide-react';
import { Modal, ModalPanel } from '../ui/Modal';
import { useAuth } from '../../hooks/useAuth';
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
      <motion.nav layoutRoot aria-label="Мобильная навигация" data-open={sheetOpen} className="mobile-tabs fixed inset-x-0 bottom-0 z-50 md:hidden">
        {MOBILE_NAV_ITEMS.map((item) => {
          const Icon = ICONS[item.icon] ?? House;
          const content = (
            <>
              <Icon size={19} strokeWidth={1.8} aria-hidden="true" />
              <span>{item.label}</span>
            </>
          );
          if (item.id === 'more') {
            const active = items.some(({ path }) => pathname === path || pathname.startsWith(path + '/'));
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => setSheetOpen(true)}
                className="mobile-tab focus-ring"
                aria-current={active ? 'page' : undefined}
                aria-haspopup="dialog"
                aria-expanded={sheetOpen}
                aria-label="Ещё разделы"
              >
                {(active || sheetOpen) && <ActivePill id="mobile" />}
                {content}
              </button>
            );
          }
          return (
            <NavLink key={item.id} to={item.path} className="mobile-tab focus-ring">
              {({ isActive }) => <>{isActive && !sheetOpen && <ActivePill id="mobile" />}{content}</>}
            </NavLink>
          );
        })}
      </motion.nav>
      {/* Шторка «Ещё» */}
      {sheetOpen && (
        <Modal label="Ещё разделы" className="md:hidden z-[60] bg-black/60 backdrop-blur-sm" onClose={() => setSheetOpen(false)}>
          <ModalPanel
            className="stellar-more-sheet absolute bottom-0 inset-x-0 max-h-full overflow-y-auto rounded-t-panel bg-bg-secondary border-t border-glass-border px-5 pt-4 pb-[calc(1.5rem+env(safe-area-inset-bottom,0px))]"
          >
            <span aria-hidden="true" className="stellar-sheet-grip" />
            <div className="flex items-center justify-between mb-3">
              <h3 className="text-lg font-bold text-ivory">Ещё разделы</h3>
              <button onClick={() => setSheetOpen(false)} className="size-10 grid place-items-center rounded-full bg-glass text-gray-200 hover:text-ivory focus-ring" aria-label="Закрыть">
                <X size={18} />
              </button>
            </div>
            <div className="grid grid-cols-2 gap-2.5 text-sm">
              <button type="button" onClick={() => { setSheetOpen(false); onOpenSearch(); }}
                className="col-span-2 flex w-full items-center gap-3 rounded-full border border-glass-border px-4 py-3 text-gray-200 hover:bg-glass-hover focus-ring">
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
                      `flex min-w-0 items-center gap-2.5 px-3 py-4 rounded-2xl transition-colors focus-ring ${
                        isActive ? 'bg-ivory text-bg' : 'bg-glass text-ivory hover:bg-glass-hover'
                      }`
                    }
                  >
                    <Icon size={17} className="shrink-0" />
                    <span className="font-medium">{item.label}</span>
                  </NavLink>
                );
              })}
            </div>
          </ModalPanel>
        </Modal>
      )}
    </>
  );
};