import { useEffect, useRef, useState } from 'react';
import { useLocalStorage } from '../../hooks/useLocalStorage';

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

export function useSolarisRadio() {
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

  return { audioRef, playing, setPlaying, muted, volume, toggleMusic, toggleMute, handleVolume };
}
