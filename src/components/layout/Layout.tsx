// Общий каркас сайта: плавная синхронизация сворачивания сайдбара + автоподгрузка новых героев из админки
import { useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import { enter, useMotionDisabled } from '../../utils/motion';
import { Outlet, useLocation } from 'react-router-dom';
import './navigation.css';
import { Sidebar } from './Sidebar';
import { MobileNav } from './MobileNav';
import { SearchModal } from './SearchModal';
import { BackgroundFX } from './BackgroundFX';
import { useLocalStorage } from '../../hooks/useLocalStorage';
import { loadBestiary } from '../../hooks/useBestiaryEntries';
import { initAdminRuntimeSync } from '../../utils/adminStorage';

export const Layout = () => {
  const disabled = useMotionDisabled();
  const { pathname } = useLocation();
  const isHome = pathname === '/home';
  const wide =
    isHome ||
    pathname.startsWith('/characters') ||
    pathname === '/meta' ||
    pathname.startsWith('/bestiary') ||
    pathname.startsWith('/admin');
  const [isSearchOpen, setIsSearchOpen] = useState(false);
  const [collapsed, setCollapsed] = useLocalStorage<boolean>('ww_sidebar_collapsed', false);
  const [, setSyncTick] = useState(0);

  useEffect(() => {
    window.scrollTo(0, 0);
  }, [pathname]);

  useEffect(() => {
    void loadBestiary().catch(() => undefined);
    initAdminRuntimeSync().then(() => setSyncTick((t) => t + 1));
  }, []);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        setIsSearchOpen(true);
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, []);

  return (
    <div className="stellar-ui min-h-screen relative flex min-w-0">
      <BackgroundFX />

      <Sidebar
        onOpenSearch={() => setIsSearchOpen(true)}
        collapsed={collapsed}
        onToggleCollapse={() => setCollapsed((prev) => !prev)}
      />

      <main
        style={{
          transition: 'padding-left 280ms var(--ease-out)',
        }}
        className={`relative z-10 min-w-0 flex-1 overflow-x-clip pb-[calc(5rem+env(safe-area-inset-bottom,0px))] md:pb-0 min-h-screen ${
          collapsed ? 'md:pl-[104px]' : 'md:pl-[268px]'
        }`}
      >
        <motion.div
          key={pathname}
          initial={disabled ? false : { opacity: 0.35, y: 6 }}
          animate={{ opacity: 1, y: 0 }}
          transition={enter}
          className={`route-content mx-auto min-w-0 p-4 ${wide ? 'max-w-[1540px] md:p-6' : 'max-w-7xl md:p-8'}`}
        >
          <Outlet />
        </motion.div>
      </main>

      <MobileNav onOpenSearch={() => setIsSearchOpen(true)} />
      {isSearchOpen && <SearchModal onClose={() => setIsSearchOpen(false)} />}
    </div>
  );
};