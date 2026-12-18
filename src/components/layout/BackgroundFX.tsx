import { useEffect, useRef } from 'react';
import { MOTION_CHANGE, useSettings } from '../../hooks/useSettings';
import { WALLPAPERS, WALLPAPER_CHANGE, wallpaperId, type WallpaperId } from '../../utils/wallpaper';
import { paintSky, readPalette, TAU } from './observatory';
import { createResonance, paintStreams } from './resonance';
import '../ui/glassSurfaces.css';
import './observatory.css';

const FPS = 60;
const LOOP_MS = 96_000;
const MAX_PIXELS = 2_500_000;

function mountObservatory(root: HTMLElement, reduceMotion: boolean, initialMode: WallpaperId) {
  const [sky, flows] = Array.from(root.querySelectorAll('canvas'));
  const base = sky.getContext('2d');
  const lights = flows.getContext('2d');
  if (!base || !lights) return;

  const media = window.matchMedia('(prefers-reduced-motion: reduce)');
  let still = reduceMotion;
  let mode = initialMode;
  let elapsed = 0;
  let previous: number | null = null;
  let frame = 0;
  let lastBuild = '';
  let sampleStart = 0;
  let sampleFrames = 0;
  const shell = root.closest<HTMLElement>('.stellar-ui');
  let draw: ReturnType<typeof createResonance> | undefined;
  const render = () => draw?.(TAU * elapsed / LOOP_MS);

  function tick(now: number) {
    frame = requestAnimationFrame(tick);
    if (previous === null) previous = now;
    const delta = now - previous;
    if (delta + 0.25 < 1000 / FPS) return;
    // Остаток сохраняет частоту на 90/120/144 Гц без дрейфа 96-секундного цикла.
    const steps = Math.floor((delta + 0.25) * FPS / 1000);
    const advanced = steps * 1000 / FPS;
    previous += advanced;
    elapsed = (elapsed + advanced) % LOOP_MS;
    // На слабом GPU сохраняем движение неба, но не пересчитываем размытие под непрозрачным сайдбаром.
    if (shell && !shell.dataset.skyBudget) {
      if (!sampleStart) sampleStart = now;
      sampleFrames++;
      if (now - sampleStart >= 1800) {
        if ((now - sampleStart) / sampleFrames > 22) shell.dataset.skyBudget = 'lean';
        sampleFrames = 0;
        sampleStart = 0;
      }
    }
    render();
  }

  function syncMotion() {
    cancelAnimationFrame(frame);
    previous = null;
    sampleStart = sampleFrames = 0;
    const moving = !!draw && !still && !media.matches && !document.hidden;
    root.dataset.moving = String(moving);
    if (moving) frame = requestAnimationFrame(tick);
  }

  function rebuild() {
    const w = root.clientWidth;
    const h = root.clientHeight;
    if (!w || !h || document.hidden) return;
    const colors = readPalette();
    const scale = Math.min(window.devicePixelRatio || 1, 1.5, Math.sqrt(MAX_PIXELS / (w * h)));
    const fingerprint = [w, h, scale, colors.light, colors.ivory, colors.rim, mode].join('|');
    // Открытие модального окна меняет style у html, но не нуждается в расчёте нового неба.
    if (lastBuild === fingerprint) return;
    lastBuild = fingerprint;
    root.dataset.wallpaper = mode;
    const look = WALLPAPERS[mode];
    for (const context of [base!, lights!]) {
      // Движущиеся огоньки мягкие: их слой не нуждается в суперсэмплинге.
      const ratio = context === base ? scale : Math.min(scale, 0.8);
      context.canvas.width = Math.max(1, Math.round(w * ratio));
      context.canvas.height = Math.max(1, Math.round(h * ratio));
      context.setTransform(context.canvas.width / w, 0, 0, context.canvas.height / h, 0, 0);
    }
    const sun = paintSky(base!, w, h, colors, look);
    paintStreams(base!, w, h, colors, look);
    base!.save();
    base!.scale(w, h);
    const edge = base!.createRadialGradient(0.5, 0.44, 0.29, 0.5, 0.44, 0.77);
    edge.addColorStop(0, 'transparent'); edge.addColorStop(1, 'rgb(4 5 9 / 35%)');
    base!.fillStyle = edge;
    base!.fillRect(0, 0, 1, 1);
    base!.restore();
    draw = createResonance(lights!, w, h, colors, sun, look);
    render();
    syncMotion();
  }

  const onMotion = (e: Event) => { still = !!(e as CustomEvent<boolean>).detail; syncMotion(); };
  const onWallpaper = (e: Event) => { mode = wallpaperId((e as CustomEvent).detail); rebuild(); };
  const onVisibility = () => { if (!document.hidden) rebuild(); syncMotion(); };

  const size = new ResizeObserver(rebuild);
  size.observe(root);
  const palette = new MutationObserver(rebuild);
  palette.observe(document.documentElement, { attributes: true, attributeFilter: ['style'] });
  document.addEventListener('visibilitychange', onVisibility);
  media.addEventListener('change', syncMotion);
  window.addEventListener(MOTION_CHANGE, onMotion);
  window.addEventListener(WALLPAPER_CHANGE, onWallpaper);
  return () => {
    cancelAnimationFrame(frame);
    if (shell) delete shell.dataset.skyBudget;
    size.disconnect();
    palette.disconnect();
    document.removeEventListener('visibilitychange', onVisibility);
    media.removeEventListener('change', syncMotion);
    window.removeEventListener(MOTION_CHANGE, onMotion);
    window.removeEventListener(WALLPAPER_CHANGE, onWallpaper);
  };
}

export const BackgroundFX = () => {
  const root = useRef<HTMLDivElement>(null);
  const [{ reduceMotion, wallpaper }] = useSettings();
  useEffect(() => {
    if (root.current) return mountObservatory(root.current, reduceMotion, wallpaperId(wallpaper));
  }, [reduceMotion, wallpaper]);
  return (
    <div ref={root} aria-hidden="true" className="observatory fixed inset-0 pointer-events-none select-none z-0 overflow-hidden bg-bg">
      <canvas className="absolute inset-0 size-full" />
      <canvas className="absolute inset-0 size-full" />
    </div>
  );
};
export default BackgroundFX;
