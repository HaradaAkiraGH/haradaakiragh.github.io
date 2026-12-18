import { Clock, Pause, Play, Volume2, VolumeX } from 'lucide-react';
import { dailyResetParts, useNow } from '../../utils/countdown';
import { useSolarisRadio } from './useSolarisRadio';

export function SidebarRadio({ collapsed }: { collapsed: boolean }) {
  const { audioRef, playing, setPlaying, muted, volume, toggleMusic, toggleMute, handleVolume } = useSolarisRadio();
  const effectivePct = Math.round((muted ? 0 : volume) * 100);
  const reset = dailyResetParts(useNow(30000));
  return (
    <div className="sidebar-radio" data-radio-controls="true" data-playing={playing && !muted && volume > 0}>
      <audio
        ref={audioRef}
        src={`${import.meta.env.BASE_URL}login-bgm.mp3`}
        loop
        preload="auto"
        onPlay={() => setPlaying(true)}
        onPause={() => setPlaying(false)}
      />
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
            aria-valuetext={`${effectivePct}%`}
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
  );
}
