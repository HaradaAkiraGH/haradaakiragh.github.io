import { Link, NavLink, useNavigate } from 'react-router-dom';
import {
  LogOut,
  PanelLeftClose,
  PanelLeftOpen,
  Search,
} from 'lucide-react';
import { MAP_MARKERS } from '../../data/map';
import { useAuth } from '../../hooks/useAuth';
import { useLocalStorage } from '../../hooks/useLocalStorage';
import { SidebarRadio } from './SidebarRadio';
import { getCachedLuckSummary } from '../../utils/pullMatch';
import { DEFAULT_PLAYER_PROFILE, profileIdentity, readCustomization } from '../../utils/profileOverview';
import { StellarMark } from '../ui/StellarMark';
import { SidebarNavigation } from './SidebarNavigation';

interface Props {
  onOpenSearch: () => void;
  collapsed: boolean;
  onToggleCollapse: () => void;
}

export const Sidebar = ({ onOpenSearch, collapsed, onToggleCollapse }: Props) => {
  const navigate = useNavigate();
  const { user, logout } = useAuth();
  const [profile] = useLocalStorage('ww_profile', DEFAULT_PLAYER_PROFILE);
  const [collected] = useLocalStorage<string[]>('ww_map_collected', []);

  const customData = readCustomization();
  const luckSummary = getCachedLuckSummary();
  const mapPercent = Math.round((collected.length / Math.max(1, MAP_MARKERS.length)) * 100);

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  const { displayName } = profileIdentity(profile, user?.nickname);
  const avatarSrc = customData.avatarUrl;

  return (
    <aside
      data-collapsed={collapsed}
      className="glass-shell sidebar fixed bottom-6 left-6 top-6 z-40 hidden flex-col overflow-hidden md:flex"
    >
      <div className="sidebar-brand">
        <Link
          to="/home"
          aria-label="Stellar Wiki — Главная"
          title={collapsed ? 'Stellar Wiki — Главная' : undefined}
          className="sidebar-logo focus-ring flex items-center rounded-lg text-ivory"
        >
          <StellarMark size={34} orbit />
          <span className="sidebar-brand-title whitespace-nowrap font-display text-[16px] font-semibold tracking-[-.03em]">
            Stellar Wiki
          </span>
        </Link>
        <button
          type="button"
          className="sidebar-action sidebar-collapse-btn focus-ring"
          aria-label={collapsed ? 'Развернуть меню' : 'Свернуть меню'}
          title={collapsed ? 'Развернуть меню' : 'Свернуть меню'}
          onClick={onToggleCollapse}
        >
          {collapsed ? <PanelLeftOpen size={17} /> : <PanelLeftClose size={17} />}
        </button>
      </div>

      <button
        type="button"
        onClick={onOpenSearch}
        className="sidebar-search focus-ring"
        aria-label="Открыть поиск (Ctrl+K)"
        title={collapsed ? 'Поиск по базе (Ctrl+K)' : undefined}
      >
        <Search size={17} className="shrink-0" aria-hidden="true" />
        <span className="sidebar-fade-text flex flex-1 items-center gap-2 overflow-hidden">
          <span className="flex-1 truncate text-left whitespace-nowrap">Поиск по базе</span>
          <kbd className="shrink-0">Ctrl K</kbd>
        </span>
      </button>

      <SidebarNavigation
        collapsed={collapsed}
        isAdmin={user?.role === 'admin'}
        luckSummary={luckSummary}
        mapPercent={mapPercent}
      />

      <div className="sidebar-footer">
        <SidebarRadio collapsed={collapsed} />

        <div className="sidebar-profile-row relative flex items-center overflow-hidden rounded-xl">
          {customData.bannerUrl && (
            <img
              src={customData.bannerUrl}
              alt=""
              className={`pointer-events-none absolute inset-0 h-full w-full object-cover transition-opacity duration-200 ${
                collapsed ? 'opacity-0' : 'opacity-20'
              }`}
            />
          )}
          <NavLink
            to="/profile"
            aria-label={`${displayName} — Открыть профиль`}
            title={collapsed ? `${displayName} · Открыть профиль` : undefined}
            className="sidebar-profile-link focus-ring relative flex min-w-0 flex-1 items-center rounded-xl hover:bg-glass"
          >
            <div className="relative shrink-0">
              <div className="grid size-9 place-items-center overflow-hidden rounded-full bg-white/10 font-semibold text-ivory">
                {avatarSrc ? <img src={avatarSrc} alt="" className="size-full object-cover object-top" /> : displayName[0]}
              </div>
              <span title="В сети" className="absolute bottom-0 right-0 size-2.5 rounded-full border-2 border-bg-secondary bg-[#91d8ac]" />
            </div>
            <div className="sidebar-fade-text min-w-0 flex-1">
              <span className="block truncate text-[13px] font-semibold text-ivory whitespace-nowrap">{displayName}</span>
              <span className="block truncate text-[11px] text-gray-400 whitespace-nowrap">UL {profile.unionLevel || '—'} · Резонатор</span>
            </div>
          </NavLink>
          <button
            type="button"
            onClick={handleLogout}
            tabIndex={collapsed ? -1 : 0}
            className="sidebar-action sidebar-fade-ctrl focus-ring relative shrink-0"
            aria-label="Выйти из аккаунта"
            title="Выйти"
          >
            <LogOut size={16} />
          </button>
        </div>
      </div>
    </aside>
  );
};
