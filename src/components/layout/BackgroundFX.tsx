import { useEffect, useRef } from 'react';
import { MOTION_CHANGE, useSettings } from '../../hooks/useSettings';
import { paintSky, readPalette, TAU } from './observatory';
import { createResonance } from './resonance';

const FPS = 60;
const LOOP_FRAMES = FPS * 96;
const MAX_PIXELS = 2_500_000;

function mountObservatory(sky: HTMLCanvasElement, flows: HTMLCanvasElement, reduceMotion: boolean) {
  const base = sky.getContext('2d');
  const lights = flows.getContext('2d');
  if (!base || !lights) return;

  const media = window.matchMedia('(prefers-reduced-motion: reduce)');
  let still = reduceMotion;
  let position = 0;
  let lastTime: number | null = null;
  let frame = 0;
  let draw: ReturnType<typeof createResonance> | undefined;

  function render() {
    draw?.(TAU * position / LOOP_FRAMES);
  }

  function tick(now: number) {
    frame = requestAnimationFrame(tick);
    if (lastTime === null) lastTime = now;
    // Ограничиваем частоту отрисовки на быстрых экранах, сохраняя остаток времени.
    const steps = Math.floor((now - lastTime + 0.25) * FPS / 1000);
    if (steps < 1) return;
    lastTime += steps * 1000 / FPS;
    position = (position + Math.min(steps, 4)) % LOOP_FRAMES;
    render();
  }

  function syncMotion() {
    cancelAnimationFrame(frame);
    lastTime = null;
    if (draw && !still && !media.matches && !document.hidden) {
      frame = requestAnimationFrame(tick);
    }
  }

  function onPreference(event: Event) {
    still = (event as CustomEvent<boolean>).detail;
    syncMotion();
  }

  // Смена темы и размера не сбрасывает фазу. В покое рисуем ровно один кадр.
  const rebuild = () => {
    const w = sky.clientWidth;
    const h = sky.clientHeight;
    if (!w || !h) return;
    const scale = Math.min(window.devicePixelRatio || 1, 1.5, Math.sqrt(MAX_PIXELS / (w * h)));
    for (const context of [base, lights]) {
      const canvas = context.canvas;
      canvas.width = Math.floor(w * scale);
      canvas.height = Math.floor(h * scale);
      context.setTransform(canvas.width / w, 0, 0, canvas.height / h, 0, 0);
    }
    const colors = readPalette();
    const sun = paintSky(base, w, h, colors);
    draw = createResonance(lights, w, h, colors, sun);
    render();
    syncMotion();
  };

  const size = new ResizeObserver(rebuild);
  size.observe(sky);
  // applyPalette меняет CSS-переменные :root и при уже открытой странице.
  const palette = new MutationObserver(rebuild);
  palette.observe(document.documentElement, { attributes: true, attributeFilter: ['style'] });
  document.addEventListener('visibilitychange', syncMotion);
  media.addEventListener('change', syncMotion);
  window.addEventListener(MOTION_CHANGE, onPreference);

  return () => {
    cancelAnimationFrame(frame);
    size.disconnect();
    palette.disconnect();
    document.removeEventListener('visibilitychange', syncMotion);
    media.removeEventListener('change', syncMotion);
    window.removeEventListener(MOTION_CHANGE, onPreference);
  };
}

export const BackgroundFX = () => {
  const sky = useRef<HTMLCanvasElement>(null);
  const flows = useRef<HTMLCanvasElement>(null);
  const [{ reduceMotion }] = useSettings();

  useEffect(() => {
    if (sky.current && flows.current) return mountObservatory(sky.current, flows.current, reduceMotion);
  }, [reduceMotion]);

  return (
    <div
      aria-hidden="true"
      className="fixed inset-0 pointer-events-none select-none z-0 overflow-hidden bg-bg"
      style={{
        backgroundImage: 'radial-gradient(ellipse at 82% 22%, rgb(var(--accent) / 10%), transparent 57%), '
          + 'linear-gradient(154deg, rgb(var(--bg-secondary)), rgb(var(--bg-primary)) 74%)',
      }}
    >
      <canvas ref={sky} className="absolute inset-0 size-full" />
      <canvas ref={flows} className="absolute inset-0 size-full" />
      <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_50%_44%,transparent_43%,rgb(4_5_9/35%)_100%)]" />
    </div>
  );
};

export default BackgroundFX;
