// Плавающий сайдбар Stellar Wiki без белой обводки, с мягкой глубокой тенью и синхронным сворачиванием
import { useEffect, useRef, useState } from 'react';
import { NavLink, useNavigate, Link } from 'react-router-dom';
import {
  Compass,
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
import { DEFAULT_PLAYER_PROFILE, readProfileArtwork } from '../../utils/profileOverview';
import { SidebarNavigation } from './SidebarNavigation';

interface Props {
  onOpenSearch: () => void;
  collapsed: boolean;
  onToggleCollapse?: () => void;
}

export const Sidebar = ({ onOpenSearch, collapsed }: Props) => {
  const navigate = useNavigate();
  const { user, logout } = useAuth();
  const [profile] = useLocalStorage('ww_profile', DEFAULT_PLAYER_PROFILE);
  const [collected] = useLocalStorage<string[]>('ww_map_collected', []);

  const customData = readProfileArtwork();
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

  const displayName = profile.nickname || user?.nickname || 'Rover';
  const avatarSrc = customData.avatarUrl || `${import.meta.env.BASE_URL}images/Camellya_Card.webp`;

  return (
    <aside
      style={{
        width: collapsed ? '80px' : '256px',
        transition: 'width 300ms cubic-bezier(0.4, 0, 0.2, 1)',
      }}
      className="hidden md:flex flex-col fixed left-4 top-4 bottom-4 rounded-[26px] bg-[#0b0d14]/90 backdrop-blur-2xl shadow-[0_28px_70px_rgba(0,0,0,0.9)] z-40 overflow-hidden"
    >
      <audio
        ref={audioRef}
        src={`${import.meta.env.BASE_URL}login-bgm.mp3`}
        loop
        preload="none"
        onPlay={() => setPlaying(true)}
        onPause={() => setPlaying(false)}
      />

      {/* Мягкое внутреннее золотое свечение сверху вместо белой обводки */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -top-24 left-1/2 -translate-x-1/2 w-48 h-36 rounded-full bg-accent/15 blur-3xl"
      />

      {/* 1. ШАПКА САЙДБАРА */}
      <Link
        to="/home"
        className={`relative z-10 shrink-0 pt-5 pb-4 border-b border-white/[0.04] focus-ring flex items-center transition-all ${
          collapsed ? 'px-3 justify-center' : 'px-5 gap-3.5 justify-start'
        }`}
      >
        <div className="relative w-10 h-10 rounded-2xl bg-gradient-to-br from-[#261f18] to-[#12100e] flex items-center justify-center shrink-0 shadow-[0_0_20px_rgba(202,160,125,0.2)]">
          <svg
            viewBox="0 0 44 44"
            className="absolute inset-0 w-full h-full animate-[spin_26s_linear_infinite] opacity-65 pointer-events-none"
          >
            <circle
              cx="22"
              cy="22"
              r="19"
              fill="none"
              stroke="rgb(var(--accent-light))"
              strokeWidth="1"
              strokeDasharray="6 4"
            />
          </svg>
          <Compass size={19} className="text-accent-light relative z-10" />
        </div>

        {!collapsed && (
          <div className="min-w-0 overflow-hidden">
            <span className="block text-lg font-extrabold text-gradient tracking-tight leading-none truncate">
              Stellar Wiki
            </span>
            <span className="block text-[9px] font-bold tracking-[0.24em] text-gray-400 uppercase mt-1.5 truncate">
              SOLARIS-3 ARCHIVE
            </span>
          </div>
        )}
      </Link>

      {/* 2. КНОПКА ГЛОБАЛЬНОГО ПОИСКА */}
      <button
        onClick={onOpenSearch}
        className={`relative z-10 mx-3.5 mt-3.5 shrink-0 flex items-center rounded-2xl bg-[#131622]/90 hover:bg-[#191d2d] text-gray-300 hover:text-ivory transition-all focus-ring group ${
          collapsed ? 'p-2.5 justify-center' : 'px-3.5 py-2.5 justify-between'
        }`}
        aria-label="Открыть поиск (Ctrl+K)"
        title="Поиск по базе (Ctrl+K)"
      >
        <div className="flex items-center gap-2.5 min-w-0">
          <Search
            size={16}
            className="text-accent-light shrink-0 group-hover:scale-110 transition-transform"
          />
          {!collapsed && (
            <span className="text-xs font-medium text-gray-400 group-hover:text-gray-200 truncate">
              Поиск по базе...
            </span>
          )}
        </div>
        {!collapsed && (
          <kbd className="px-2 py-0.5 text-[10px] font-mono font-semibold bg-black/50 rounded-md text-gray-400 shrink-0">
            Ctrl K
          </kbd>
        )}
      </button>

      {/* 3. НАВИГАЦИЯ */}
      <SidebarNavigation
        collapsed={collapsed}
        isAdmin={user?.role === 'admin'}
        luckSummary={luckSummary}
        mapPercent={mapPercent}
      />

      {/* 4. МИНИ-РАДИО И ТАЙМЕР */}
      {!collapsed ? (
        <div className="relative z-10 mx-3.5 mb-2.5 shrink-0 p-2.5 rounded-2xl bg-[#111420]/90 space-y-2">
          <div className="flex items-center justify-between gap-2">
            <button
              type="button"
              onClick={toggleMusic}
              className="flex items-center gap-2 text-left group min-w-0 flex-1 focus-ring rounded-lg"
            >
              <span
                className={`w-7 h-7 rounded-lg flex items-center justify-center shrink-0 transition-colors ${
                  playing
                    ? 'bg-accent/25 text-accent-light'
                    : 'bg-white/[0.06] text-gray-300 group-hover:text-white'
                }`}
              >
                {playing ? <Pause size={13} /> : <Play size={13} className="translate-x-[0.5px]" />}
              </span>
              <div className="min-w-0 flex-1">
                <span className="text-[11px] font-bold text-ivory truncate block">
                  Solaris-3 Radio
                </span>
                <span className="block text-[9px] text-gray-500 truncate">
                  {playing ? 'Звучит фоновая тема' : 'Нажми для запуска BGM'}
                </span>
              </div>
            </button>

            <button
              type="button"
              onClick={() => setMuted((m) => !m)}
              className="p-1.5 rounded-lg text-gray-400 hover:text-ivory hover:bg-white/10 transition-colors"
            >
              {muted || volume === 0 ? <VolumeX size={13} /> : <Volume2 size={13} />}
            </button>
          </div>

          {playing && (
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
              className="w-full h-1"
            />
          )}

          <div className="flex items-center justify-between text-[10px] text-gray-400 pt-1.5 border-t border-white/[0.05]">
            <span className="flex items-center gap-1">
              <Clock size={11} className="text-accent-light" />
              <span>Сброс сервера:</span>
            </span>
            <span className="font-mono font-bold text-accent-light tabular-nums">{reset.h}ч {reset.m}м</span>
          </div>
        </div>
      ) : (
        <button
          type="button"
          onClick={toggleMusic}
          title={playing ? 'Пауза BGM' : 'Включить BGM Соларис-3'}
          className={`mx-auto mb-2.5 w-10 h-10 shrink-0 rounded-xl flex items-center justify-center transition-colors ${
            playing
              ? 'bg-accent/25 text-accent-light'
              : 'bg-white/[0.04] text-gray-400 hover:text-white'
          }`}
        >
          {playing ? <Pause size={15} /> : <Play size={15} />}
        </button>
      )}

      {/* 5. НИЖНЯЯ КАРТОЧКА ПРОФИЛЯ */}
      <div
        className={`relative z-10 mx-3.5 mb-3.5 shrink-0 rounded-2xl overflow-hidden bg-[#131622] shadow-lg ${
          collapsed ? 'flex justify-center' : ''
        }`}
      >
        {customData.bannerUrl && !collapsed && (
          <img
            src={customData.bannerUrl}
            alt=""
            aria-hidden="true"
            className="absolute inset-0 w-full h-full object-cover opacity-30 pointer-events-none"
          />
        )}
        <div
          aria-hidden="true"
          className="absolute inset-0 bg-gradient-to-r from-[#0b0d14]/90 via-[#0b0d14]/75 to-[#0b0d14]/90 pointer-events-none"
        />

        <div className="relative z-10 flex items-center">
          <NavLink
            to="/profile"
            className={`flex-1 flex items-center p-2.5 hover:bg-white/[0.05] transition-colors focus-ring min-w-0 ${
              collapsed ? 'justify-center' : 'justify-start gap-3'
            }`}
            aria-label="Открыть профиль"
          >
            <div className="relative shrink-0">
              <div className="w-10 h-10 rounded-xl overflow-hidden bg-gradient-to-br from-accent-light to-accent flex items-center justify-center shadow-glow-sm">
                <img
                  src={avatarSrc}
                  alt={displayName}
                  className="w-full h-full object-cover object-top"
                />
              </div>
              <span
                title="В сети"
                className="absolute -bottom-0.5 -right-0.5 w-3 h-3 rounded-full bg-[#a5bd9d] border-2 border-[#0b0d14]"
              />
            </div>

            {!collapsed && (
              <div className="flex-1 min-w-0">
                <span className="block text-sm font-extrabold text-white truncate">
                  {displayName}
                </span>
                <span className="block text-[10px] font-bold tracking-wider uppercase text-accent-light truncate">
                  UL {profile.unionLevel} · РЕЗОНАТОР
                </span>
              </div>
            )}
          </NavLink>

          {!collapsed && (
            <button
              onClick={handleLogout}
              className="p-3 text-gray-400 hover:text-rose-300 hover:bg-rose-500/15 transition-colors focus-ring shrink-0"
              aria-label="Выйти из аккаунта"
              title="Выйти"
            >
              <LogOut size={16} />
            </button>
          )}
        </div>
      </div>
    </aside>
  );
};