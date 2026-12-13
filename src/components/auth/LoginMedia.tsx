import { useEffect, useRef, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Play, Pause, Volume2, Volume1, VolumeX } from 'lucide-react';

// Пути к медиафайлам в папке public/
const VIDEO_SRC = `${import.meta.env.BASE_URL}login-bg.mp4`;
const AUDIO_SRC = `${import.meta.env.BASE_URL}login-bgm.mp3`;

// Стартовая громкость (15%)
const DEFAULT_VOLUME = 0.15;
const VOL_STORAGE_KEY = 'ww_login_volume_v3';
const MUTE_STORAGE_KEY = 'ww_login_muted_v3';

// Декоративные парящие частицы
const PARTICLES = [
  { id: 1, left: '12%', top: '75%', size: 3, duration: 7, delay: 0 },
  { id: 2, left: '24%', top: '82%', size: 4, duration: 9, delay: 1.2 },
  { id: 3, left: '38%', top: '70%', size: 2, duration: 6, delay: 2.5 },
  { id: 4, left: '62%', top: '85%', size: 3, duration: 8, delay: 0.8 },
  { id: 5, left: '78%', top: '72%', size: 4, duration: 10, delay: 1.7 },
  { id: 6, left: '88%', top: '80%', size: 2, duration: 7.5, delay: 3.1 },
];

export function LoginMedia() {
  // Состояние аудиоплеера
  const audioRef = useRef<HTMLAudioElement | null>(null);
  const [playing, setPlaying] = useState(false);
  const [volume, setVolume] = useState<number>(() => {
    const saved = localStorage.getItem(VOL_STORAGE_KEY);
    return saved !== null ? Number(saved) : DEFAULT_VOLUME;
  });
  const [muted, setMuted] = useState<boolean>(() => {
    return localStorage.getItem(MUTE_STORAGE_KEY) === 'true';
  });
  const [volumeHover, setVolumeHover] = useState(false);

  // Сохранение и синхронизация громкости
  useEffect(() => {
    const audio = audioRef.current;
    if (!audio) return;
    audio.volume = muted ? 0 : volume;
    audio.muted = muted;
    localStorage.setItem(VOL_STORAGE_KEY, String(volume));
    localStorage.setItem(MUTE_STORAGE_KEY, String(muted));
  }, [volume, muted]);

  // Многоступенчатый автозапуск музыки (Web Audio API + muted-старт + перехват движения мыши)
  useEffect(() => {
    const audio = audioRef.current;
    if (!audio) return;

    const targetVol = muted ? 0 : volume;
    audio.volume = targetVol;

    const events = [
      'mouseover',
      'mousemove',
      'pointermove',
      'pointerenter',
      'focus',
      'keydown',
      'wheel',
      'pointerdown',
      'touchstart',
    ];

    const removeUnlockListeners = () => {
      events.forEach((ev) => window.removeEventListener(ev, unlockAudio));
    };

    function unlockAudio() {
      const el = audioRef.current;
      if (!el) return;
      el.muted = muted;
      el.volume = muted ? 0 : volume;
      el.play()
        .then(() => {
          setPlaying(true);
          removeUnlockListeners();
        })
        .catch(() => {});
    }

    const startImmediately = async () => {
      try {
        const AudioCtx = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
        if (AudioCtx) {
          const ctx = new AudioCtx();
          if (ctx.state === 'suspended') {
            ctx.resume().catch(() => {});
          }
        }
        audio.muted = muted;
        audio.volume = targetVol;
        await audio.play();
        setPlaying(true);
        removeUnlockListeners();
      } catch {
        // Если браузер заблокировал прямой звук — запускаем поток без звука и снимаем mute при первом движении
        try {
          audio.muted = true;
          await audio.play();
          setTimeout(() => {
            if (!audioRef.current) return;
            audioRef.current.muted = muted;
            audioRef.current.volume = targetVol;
            setPlaying(!audioRef.current.paused);
          }, 60);
        } catch {
          // Слушатели событий подхватят при малейшем наведении курсора на окно
        }
      }
    };

    startImmediately();
    events.forEach((ev) => window.addEventListener(ev, unlockAudio, { passive: true }));

    return () => removeUnlockListeners();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const togglePlay = (e: React.MouseEvent) => {
    e.stopPropagation();
    const audio = audioRef.current;
    if (!audio) return;
    if (!audio.paused) {
      audio.pause();
    } else {
      audio.muted = muted;
      audio.volume = muted ? 0 : volume;
      audio.play().catch(() => {});
    }
  };

  const toggleMute = (e: React.MouseEvent) => {
    e.stopPropagation();
    const audio = audioRef.current;
    if (muted) {
      setMuted(false);
      if (volume === 0) setVolume(DEFAULT_VOLUME);
      if (audio && audio.paused) {
        audio.play().catch(() => {});
      }
    } else {
      setMuted(true);
    }
  };

  const handleVolumeChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const val = parseFloat(e.target.value);
    setVolume(val);
    if (val === 0) {
      setMuted(true);
    } else if (muted) {
      setMuted(false);
    }
    const audio = audioRef.current;
    if (audio && audio.paused && val > 0) {
      audio.play().catch(() => {});
    }
  };

  const effectiveVolume = muted ? 0 : volume;
  const VolumeIcon = effectiveVolume === 0 ? VolumeX : effectiveVolume < 0.5 ? Volume1 : Volume2;

  return (
    <>
      {/* Фоновое аудио */}
      <audio
        ref={audioRef}
        src={AUDIO_SRC}
        autoPlay
        loop
        preload="auto"
        onPlay={() => setPlaying(true)}
        onPause={() => setPlaying(false)}
      />

      {/* Видеофон */}
      <motion.video
        initial={{ opacity: 0, scale: 1.05 }}
        animate={{ opacity: 1, scale: 1 }}
        transition={{ duration: 1.4, ease: 'easeOut' }}
        src={VIDEO_SRC}
        autoPlay
        loop
        muted
        playsInline
        className="fixed inset-0 w-full h-full object-cover z-0 pointer-events-none"
      />

      {/* Многослойное затемнение и виньетка */}
      <div
        aria-hidden="true"
        className="fixed inset-0 z-[1] pointer-events-none bg-gradient-to-b from-[#07080c]/60 via-[#07080c]/20 to-[#07080c]/75"
      />
      <div
        aria-hidden="true"
        className="fixed inset-0 z-[1] pointer-events-none bg-[radial-gradient(circle_at_center,transparent_20%,rgba(5,6,10,0.7)_100%)]"
      />

      {/* Парящие частицы */}
      <div aria-hidden="true" className="fixed inset-0 z-[2] pointer-events-none overflow-hidden">
        {PARTICLES.map((p) => (
          <motion.span
            key={p.id}
            style={{
              left: p.left,
              top: p.top,
              width: p.size,
              height: p.size,
            }}
            animate={{
              y: [0, -110, -220],
              x: [0, 15, -10],
              opacity: [0, 0.75, 0],
              scale: [0.6, 1.2, 0.5],
            }}
            transition={{
              duration: p.duration,
              repeat: Infinity,
              delay: p.delay,
              ease: 'easeInOut',
            }}
            className="absolute rounded-full bg-accent-light/80 shadow-[0_0_12px_rgba(247,236,230,0.8)]"
          />
        ))}
      </div>

      {/* Верхняя полоса: только название сайта */}
      <motion.header
        initial={{ opacity: 0, y: -16 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.6, ease: 'easeOut' }}
        className="fixed top-6 left-6 md:left-10 z-30 flex items-center"
      >
        <span className="text-lg font-extrabold tracking-wider text-ivory/90 drop-shadow">
          STELLAR WIKI
        </span>
      </motion.header>

      {/* Компактный плеер с вертикальным ползунком громкости вниз */}
      <motion.div
        initial={{ opacity: 0, y: -16 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.6, delay: 0.15, ease: 'easeOut' }}
        className="fixed top-6 right-6 md:right-10 z-40 flex items-center gap-1 p-1 rounded-full bg-[#0b0d14]/60 backdrop-blur-2xl border border-white/15 shadow-[0_8px_30px_rgba(0,0,0,0.6)]"
      >
        <motion.button
          whileHover={{ scale: 1.08 }}
          whileTap={{ scale: 0.92 }}
          onClick={togglePlay}
          aria-label={playing ? 'Пауза' : 'Воспроизвести'}
          title={playing ? 'Пауза' : 'Включить музыку'}
          className="relative w-7 h-7 rounded-full flex items-center justify-center text-ivory/90 hover:text-white hover:bg-white/10 transition-colors focus-ring"
        >
          {playing && (
            <motion.span
              animate={{ scale: [1, 1.35, 1], opacity: [0.4, 0, 0.4] }}
              transition={{ duration: 2, repeat: Infinity, ease: 'easeInOut' }}
              className="absolute inset-0 rounded-full bg-accent-light/30 pointer-events-none"
            />
          )}
          {playing ? <Pause size={13} /> : <Play size={13} className="translate-x-[0.5px]" />}
        </motion.button>

        <div
          onMouseEnter={() => setVolumeHover(true)}
          onMouseLeave={() => setVolumeHover(false)}
          className="relative flex items-center justify-center"
        >
          <motion.button
            whileHover={{ scale: 1.08 }}
            whileTap={{ scale: 0.92 }}
            onClick={toggleMute}
            aria-label={effectiveVolume === 0 ? 'Включить звук' : 'Отключить звук'}
            title={effectiveVolume === 0 ? 'Включить звук' : 'Отключить звук'}
            className={`w-7 h-7 rounded-full flex items-center justify-center transition-colors focus-ring ${
              effectiveVolume === 0
                ? 'text-red-300/90 hover:text-red-200 hover:bg-red-500/15'
                : 'text-ivory/90 hover:text-white hover:bg-white/10'
            }`}
          >
            <VolumeIcon size={14} />
          </motion.button>

          <AnimatePresence>
            {volumeHover && (
              <motion.div
                initial={{ opacity: 0, y: -6, scale: 0.92 }}
                animate={{ opacity: 1, y: 0, scale: 1 }}
                exit={{ opacity: 0, y: -6, scale: 0.92 }}
                transition={{ duration: 0.18, ease: 'easeOut' }}
                className="absolute top-full left-1/2 -translate-x-1/2 pt-2 z-50"
              >
                <div className="w-9 py-3 rounded-2xl bg-[#0b0d14]/85 backdrop-blur-2xl border border-white/15 shadow-[0_12px_32px_rgba(0,0,0,0.75)] flex flex-col items-center gap-2">
                  <div className="relative w-6 h-24 flex items-center justify-center">
                    <div className="w-1.5 h-full rounded-full bg-white/15 overflow-hidden relative pointer-events-none">
                      <div
                        style={{ height: `${effectiveVolume * 100}%` }}
                        className="absolute bottom-0 inset-x-0 rounded-full bg-gradient-to-t from-[#caa07d] to-[#f7ece6]"
                      />
                    </div>
                    <div
                      style={{ bottom: `calc(${effectiveVolume * 100}% - 5px)` }}
                      className="absolute w-2.5 h-2.5 rounded-full bg-[#f7ece6] shadow-[0_0_8px_rgba(247,236,230,0.9)] pointer-events-none"
                    />
                    <input
                      type="range"
                      min={0}
                      max={1}
                      step={0.01}
                      value={effectiveVolume}
                      onChange={handleVolumeChange}
                      aria-label="Громкость музыки"
                      className="absolute w-24 h-6 -rotate-90 opacity-0 cursor-pointer z-10"
                    />
                  </div>

                  <span className="text-[10px] font-bold text-ivory/85 tabular-nums">
                    {Math.round(effectiveVolume * 100)}%
                  </span>
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </motion.div>
    </>
  );
}
