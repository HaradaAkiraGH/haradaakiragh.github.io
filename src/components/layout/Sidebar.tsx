import { useEffect, useRef, useState } from 'react';
import { NavLink, useNavigate, Link } from 'react-router-dom';
import {
  PanelLeftClose,
  PanelLeftOpen,
  Search,
  LogOut,
  Play,
  Pause,
  Volume2,
  VolumeX,
  Clock,
} from 'lucide-react';
import { MAP_MARKERS } from '../../data/map';
import { useLocalStorage } from '../../hooks/useLocalStorage';
import { useAuth } from '../../hooks/useAuth';
import { getCachedLuckSummary } from '../../utils/pullMatch';
import { dailyResetParts, useNow } from '../../utils/countdown';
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
  const reset = dailyResetParts(useNow(30000));

  const audioRef = useRef<HTMLAudioElement | null>(null);
  const [playing, setPlaying] = useState(false);
  const [muted, setMuted] = useState(false);
  const [volume, setVolume] = useState<number>(() => {
    const saved = localStorage.getItem('ww_sidebar_vol');
    return saved !== null ? Number(saved) : 0.15;
  });

  useEffect(() => {
    const el = audioRef.current;
    if (!el) return;
    el.volume = muted ? 0 : volume;
    el.muted = muted;
    localStorage.setItem('ww_sidebar_vol', String(volume));
  }, [volume, muted]);

  const toggleMusic = () => {
    const el = audioRef.current;
    if (!el) return;
    if (!el.paused) {
      el.pause();
    } else {
      el.volume = muted ? 0 : volume;
      el.play().catch(() => {});
    }
  };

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
      <audio
        ref={audioRef}
        src={`${import.meta.env.BASE_URL}login-bgm.mp3`}
        loop
        preload="none"
        onPlay={() => setPlaying(true)}
        onPause={() => setPlaying(false)}
      />

      <div className="sidebar-brand">
        <Link to="/home" aria-label="Stellar Wiki — Главная" className="focus-ring flex items-center gap-2 rounded-lg text-ivory">
          <StellarMark size={34} orbit />
          {!collapsed && <span className="whitespace-nowrap font-display text-[16px] font-semibold tracking-[-.03em]">Stellar Wiki</span>}
        </Link>
        <button
          type="button"
          className="sidebar-action focus-ring"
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
        title="Поиск по базе (Ctrl+K)"
      >
        <Search size={16} aria-hidden="true" />
        {!collapsed && (
          <>
            <span className="flex-1 text-left">Поиск по базе</span>
            <kbd>Ctrl K</kbd>
          </>
        )}
      </button>

      <SidebarNavigation
        collapsed={collapsed}
        isAdmin={user?.role === 'admin'}
        luckSummary={luckSummary}
        mapPercent={mapPercent}
      />

      <div className="sidebar-footer">
        <div className="sidebar-radio">
          <div className="flex items-center justify-between gap-1">
            <button
              type="button"
              onClick={toggleMusic}
              title={playing ? 'Пауза BGM' : 'Включить BGM Соларис-3'}
              className="focus-ring flex flex-1 items-center justify-center gap-2 rounded-full text-ivory"
            >
              <span className="radio-play">
                {playing ? <Pause size={13} fill="currentColor" /> : <Play size={13} fill="currentColor" />}
              </span>
              {!collapsed && <span className="flex-1 text-left text-xs font-semibold">Solaris-3 Radio</span>}
            </button>
            {!collapsed && (
              <button
                type="button"
                aria-label={muted ? 'Включить звук радио' : 'Отключить звук радио'}
                onClick={() => setMuted((m) => !m)}
                className="sidebar-action focus-ring"
              >
                {muted || volume === 0 ? <VolumeX size={16} /> : <Volume2 size={16} />}
              </button>
            )}
          </div>

          {playing && !collapsed && (
            <input
              type="range"
              min={0}
              max={0.6}
              step={0.01}
              value={muted ? 0 : volume}
              onChange={(e) => {
                setVolume(parseFloat(e.target.value));
                if (muted) setMuted(false);
              }}
              aria-label="Громкость радио"
              className="mt-1 block w-full"
            />
          )}
          {!collapsed && (
            <div className="mt-2 flex items-center gap-1.5 border-t border-glass-border pt-2 text-[11px] text-gray-300">
              <Clock size={12} />
              Сброс сервера
              <span className="ml-auto font-medium tabular-nums text-ivory">{reset.h}ч {reset.m}м</span>
            </div>
          )}
        </div>

        <div className="relative flex items-center overflow-hidden rounded-xl">
          {customData.bannerUrl && !collapsed && (
            <img src={customData.bannerUrl} alt="" className="absolute inset-0 h-full w-full object-cover opacity-20" />
          )}
          <NavLink to="/profile" aria-label="Открыть профиль" className="focus-ring relative flex min-w-0 flex-1 items-center justify-center gap-2.5 rounded-xl p-1.5 hover:bg-glass">
            <div className="relative shrink-0">
              <div className="grid size-9 place-items-center overflow-hidden rounded-full bg-white/10 font-semibold text-ivory">
                {avatarSrc ? <img src={avatarSrc} alt="" className="size-full object-cover object-top" /> : displayName[0]}
              </div>
              <span title="В сети" className="absolute bottom-0 right-0 size-2.5 rounded-full border-2 border-bg-secondary bg-[#91d8ac]" />
            </div>
            {!collapsed && (
              <div className="min-w-0 flex-1">
                <span className="block truncate text-[13px] font-semibold text-ivory">{displayName}</span>
                <span className="block truncate text-[11px] text-gray-400">UL {profile.unionLevel || '—'} · Резонатор</span>
              </div>
            )}
          </NavLink>
          {!collapsed && (
            <button onClick={handleLogout} className="sidebar-action focus-ring relative" aria-label="Выйти из аккаунта" title="Выйти">
              <LogOut size={16} />
            </button>
          )}
        </div>
      </div>
    </aside>
  );
};
