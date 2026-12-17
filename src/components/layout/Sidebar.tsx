import { useEffect, useRef, useState } from 'react';
import { Link, NavLink, useNavigate } from 'react-router-dom';
import {
  Clock,
  LogOut,
  PanelLeftClose,
  PanelLeftOpen,
  Pause,
  Play,
  Search,
  Volume2,
  VolumeX,
} from 'lucide-react';
import { MAP_MARKERS } from '../../data/map';
import { useAuth } from '../../hooks/useAuth';
import { useLocalStorage } from '../../hooks/useLocalStorage';
import { dailyResetParts, useNow } from '../../utils/countdown';
import { getCachedLuckSummary } from '../../utils/pullMatch';
import { DEFAULT_PLAYER_PROFILE, profileIdentity, readCustomization } from '../../utils/profileOverview';
import { StellarMark } from '../ui/StellarMark';
import { SidebarNavigation } from './SidebarNavigation';

interface Props {
  onOpenSearch: () => void;
  collapsed: boolean;
  onToggleCollapse: () => void;
}

const DEFAULT_VOLUME = 0.15;
const UNLOCK_EVENTS: ReadonlyArray<keyof WindowEventMap> = [
  'pointerdown',
  'keydown',
  'touchstart',
  'mousedown',
  'wheel',
];

function readSavedVolume(): number {
  const raw = localStorage.getItem('ww_sidebar_vol');
  if (raw === null) return DEFAULT_VOLUME;
  const parsed = Number(raw);
  if (!Number.isFinite(parsed)) return DEFAULT_VOLUME;
  return Math.min(1, Math.max(0, parsed));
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
  const [bgmEnabled, setBgmEnabled] = useLocalStorage<boolean>('ww_bgm_enabled', true);
  const [muted, setMuted] = useLocalStorage<boolean>('ww_bgm_muted', false);
  const [volume, setVolume] = useState<number>(readSavedVolume);

  const volumeRef = useRef(volume);
  const mutedRef = useRef(muted);

  useEffect(() => {
    volumeRef.current = volume;
    mutedRef.current = muted;
    const el = audioRef.current;
    if (!el) return;
    const silent = muted || volume <= 0;
    el.muted = silent;
    el.volume = silent ? 0 : volume;
    localStorage.setItem('ww_sidebar_vol', String(volume));
  }, [volume, muted]);

  // Автозапуск фоновой музыки при старте и по первому жесту (не перехватывая клики по самому плееру).
  useEffect(() => {
    const el = audioRef.current;
    if (!el) return;

    if (!bgmEnabled) {
      el.pause();
      return;
    }

    let cancelled = false;
    const cleanupUnlock = () => {
      for (const evt of UNLOCK_EVENTS) {
        window.removeEventListener(evt, onUnlock, true);
      }
    };

    const attemptPlay = () => {
      if (cancelled) return;
      const silent = mutedRef.current || volumeRef.current <= 0;
      el.muted = silent;
      el.volume = silent ? 0 : volumeRef.current;
      const promise = el.play();
      if (promise) {
        promise
          .then(() => {
            if (!cancelled) cleanupUnlock();
          })
          .catch(() => {
            // Ждём первого жеста пользователя в окне, если браузер ограничил автоплей
          });
      }
    };

    function onUnlock(e: Event) {
      if (e.target instanceof Element && e.target.closest('[data-radio-controls]')) return;
      attemptPlay();
    }

    for (const evt of UNLOCK_EVENTS) {
      window.addEventListener(evt, onUnlock, { capture: true, passive: true });
    }
    attemptPlay();

    return () => {
      cancelled = true;
      cleanupUnlock();
    };
  }, [bgmEnabled]);

  const toggleMusic = () => {
    const el = audioRef.current;
    if (!el) return;
    if (!el.paused) {
      setBgmEnabled(false);
      el.pause();
      setPlaying(false);
    } else {
      setBgmEnabled(true);
      const nextVol = volume > 0 ? volume : DEFAULT_VOLUME;
      if (muted || volume <= 0) {
        setMuted(false);
        setVolume(nextVol);
      }
      el.muted = false;
      el.volume = nextVol;
      el.play().catch(() => {});
    }
  };

  const toggleMute = () => {
    const el = audioRef.current;
    const currentlySilent = muted || volume <= 0;
    if (currentlySilent) {
      const restored = volume > 0 ? volume : DEFAULT_VOLUME;
      setMuted(false);
      setVolume(restored);
      if (el) {
        el.muted = false;
        el.volume = restored;
        if (el.paused && bgmEnabled) el.play().catch(() => {});
      }
    } else {
      setMuted(true);
      if (el) {
        el.muted = true;
        el.volume = 0;
      }
    }
  };

  const handleVolume = (next: number) => {
    const clamped = Math.min(1, Math.max(0, next));
    const el = audioRef.current;
    setVolume(clamped);
    if (clamped <= 0) {
      setMuted(true);
      if (el) {
        el.muted = true;
        el.volume = 0;
      }
    } else {
      setMuted(false);
      if (el) {
        el.muted = false;
        el.volume = clamped;
        if (el.paused && bgmEnabled) el.play().catch(() => {});
      }
    }
  };

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  const { displayName } = profileIdentity(profile, user?.nickname);
  const avatarSrc = customData.avatarUrl;
  const effectivePct = Math.round((muted ? 0 : volume) * 100);

  return (
    <aside
      data-collapsed={collapsed}
      className="glass-shell sidebar fixed bottom-6 left-6 top-6 z-40 hidden flex-col overflow-hidden md:flex"
    >
      <audio
        ref={audioRef}
        src={`${import.meta.env.BASE_URL}login-bgm.mp3`}
        loop
        preload="auto"
        onPlay={() => setPlaying(true)}
        onPause={() => setPlaying(false)}
      />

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
        <div className="sidebar-radio" data-radio-controls="true">
          <div className="flex items-center justify-between gap-1">
            <button
              type="button"
              onClick={toggleMusic}
              title={playing ? 'Пауза Solaris-3 Radio' : 'Включить Solaris-3 Radio'}
              aria-label={playing ? 'Пауза Solaris-3 Radio' : 'Включить Solaris-3 Radio'}
              className="sidebar-radio-toggle focus-ring flex min-w-0 flex-1 items-center rounded-full text-ivory"
            >
              <span className="radio-play shrink-0">
                {playing ? <Pause size={13} fill="currentColor" /> : <Play size={13} fill="currentColor" />}
              </span>
              <span className="sidebar-fade-text flex-1 text-left text-xs font-semibold whitespace-nowrap">
                Solaris-3 Radio
              </span>
            </button>
            <button
              type="button"
              aria-label={muted || volume <= 0 ? 'Включить звук радио' : 'Отключить звук радио'}
              title={muted || volume <= 0 ? 'Включить звук' : 'Отключить звук'}
              onClick={toggleMute}
              tabIndex={collapsed ? -1 : 0}
              className="sidebar-action sidebar-fade-ctrl focus-ring shrink-0"
            >
              {muted || volume <= 0 ? <VolumeX size={16} /> : <Volume2 size={16} />}
            </button>
          </div>

          <div className="sidebar-radio-extras">
            <div className="mt-2 flex items-center gap-2">
              <input
                type="range"
                min={0}
                max={1}
                step={0.01}
                value={muted ? 0 : volume}
                onChange={(e) => handleVolume(parseFloat(e.target.value))}
                aria-label="Громкость радио"
                tabIndex={collapsed ? -1 : 0}
                className="min-w-0 flex-1"
              />
              <span className="w-9 shrink-0 text-right font-mono text-[10px] font-semibold tabular-nums text-gray-300">
                {effectivePct}%
              </span>
            </div>
            <div className="mt-2 flex items-center gap-1.5 border-t border-glass-border pt-2 text-[11px] text-gray-300 whitespace-nowrap">
              <Clock size={12} className="shrink-0" />
              <span>Сброс сервера</span>
              <span className="ml-auto font-mono font-medium tabular-nums text-ivory">
                {reset.h}ч {reset.m}м
              </span>
            </div>
          </div>
        </div>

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
