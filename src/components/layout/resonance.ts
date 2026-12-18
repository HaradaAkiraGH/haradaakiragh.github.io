import type { SkyLook } from '../../utils/wallpaper';
import { glow, seededRandom, TAU, type Palette, type paintSky } from './observatory';

type Context = CanvasRenderingContext2D;
type Curve = [number, number, number, number, number, number, number];

const BLOOM = [[96, 0.01], [65, 0.013], [43, 0.018], [27, 0.02], [16, 0.03], [8, 0.044], [4, 0.06], [1.75, 0.15], [0.85, 0.65]];

function silk(ctx: Context, w: number, h: number, dye: string, pearl: string) {
  // Разные оттенки по длине нити. Градиент строится один раз на всю ленту.
  const thread = ctx.createLinearGradient(0, 0, w, 0);
  thread.addColorStop(0, `rgb(${dye})`);
  thread.addColorStop(0.17, `rgb(${pearl} / 85%)`);
  thread.addColorStop(0.43, `rgb(${dye} / 52%)`);
  thread.addColorStop(0.69, `rgb(${dye} / 74%)`);
  thread.addColorStop(0.92, `rgb(${pearl})`);
  thread.addColorStop(1, `rgb(${dye})`);

  // Две кубические кривые с общей касательной в центре.
  const stretch = Math.min(1, w / h);
  const height = h * (0.28 + stretch * 0.72);
  const offset = (h - height) * 0.57;

  function path(a: Curve, spread: Curve, t: number) {
    ctx.beginPath();
    ctx.moveTo(-0.04 * w, (a[0] + spread[0] * t) * height + offset);
    ctx.bezierCurveTo(
      0.13 * w, (a[1] + spread[1] * t) * height + offset,
      0.29 * w, (a[2] + spread[2] * t) * height + offset,
      0.49 * w, (a[3] + spread[3] * t) * height + offset,
    );
    ctx.bezierCurveTo(
      0.69 * w, (a[4] + spread[4] * t) * height + offset,
      0.86 * w, (a[5] + spread[5] * t) * height + offset,
      1.04 * w, (a[6] + spread[6] * t) * height + offset,
    );
  }

  return (a: Curve, spread: Curve, phase: number, intensity: number) => {
    ctx.strokeStyle = thread;
    // Широкое свечение и тонкий кант без размытия всего кадра.
    path(a, spread, 0);
    for (const [size, opacity] of BLOOM) {
      ctx.lineWidth = size;
      ctx.globalAlpha = opacity * intensity;
      ctx.stroke();
    }
    for (let i = 1; i <= 44; i++) {
      const t = i / 44;
      const shimmer = 0.5 + 0.5 * Math.cos(phase - t * TAU * 2.4);
      path(a, spread, (i % 5 === 0 ? -0.55 : 1) * t * t);
      ctx.lineWidth = i % 3 ? 0.65 : 3 + t * 12;
      ctx.globalAlpha = (1 - t * t) * (i % 3 ? 0.14 : 0.05) * (0.36 + shimmer) * intensity;
      ctx.stroke();
    }
    ctx.globalAlpha = 1;
  };
}

// Спрайты с мягкими краями, чтобы не создавать радиальные градиенты в цикле.
function ember(color: string) {
  const sprite = document.createElement('canvas');
  sprite.width = sprite.height = 48;
  const ctx = sprite.getContext('2d')!;
  glow(ctx, 24, 24, 24, color, 0.23);
  glow(ctx, 24, 24, 9, color, 0.66);
  ctx.fillStyle = `rgb(${color})`;
  ctx.beginPath();
  ctx.arc(24, 24, 4.5, 0, TAU);
  ctx.fill();
  return sprite;
}

const NEAR: Curve = [0.51, 1.04, 0.39, 0.56, 0.73, 0.78, 0.39];
const FAR: Curve = [0.72, 0.19, 0.45, 0.68, 0.91, 1.04, 0.32];

// Волокна и мягкий ореол рисуются один раз на маленькой текстуре, а не 106 раз в каждом кадре.
export function paintStreams(base: Context, w: number, h: number, colors: Palette, look: SkyLook) {
  const tile = document.createElement('canvas');
  tile.width = Math.max(1, Math.ceil(w * 0.58));
  tile.height = Math.max(1, Math.ceil(h * 0.58));
  const ctx = tile.getContext('2d');
  if (!ctx) return;
  ctx.scale(tile.width / w, tile.height / h);
  silk(ctx, w, h, '148 170 204', colors.ivory)(FAR,
    [0.19, -0.36, 0.09, 0.14, 0.19, -0.26, 0.17], 0.8, 0.62 * look.trails);
  silk(ctx, w, h, colors.light, colors.pearl)(NEAR,
    [-0.33, 0.48, -0.47, -0.09, 0.29, 0.16, -0.31], 0, 0.86 * look.trails);
  base.drawImage(tile, 0, 0, w, h);
}

// Предвычисленная траектория световых импульсов вдоль лент. Только интерполяция и спрайты в кадре.
function streamPoints(a: Curve, w: number, h: number) {
  const h0 = h * (0.28 + Math.min(1, w / h) * 0.72);
  const cubic = (p: number, q: number, r: number, s: number, t: number) => {
    const u = 1 - t;
    return u ** 3 * p + 3 * u ** 2 * t * q + 3 * u * t ** 2 * r + t ** 3 * s;
  };
  const xs: Curve = [-0.04, 0.13, 0.29, 0.49, 0.69, 0.86, 1.04];
  return Array.from({ length: 193 }, (_, i) => {
    const k = i < 96 ? 0 : 3;
    const t = i < 96 ? i / 96 : (i - 96) / 96;
    return [w * cubic(xs[k], xs[k + 1], xs[k + 2], xs[k + 3], t),
      (h - h0) * 0.57 + h0 * cubic(a[k], a[k + 1], a[k + 2], a[k + 3], t)];
  });
}

export function createResonance(ctx: Context, w: number, h: number, colors: Palette, sun: ReturnType<typeof paintSky>, look: SkyLook) {
  const sparks = [ember(colors.rim), ember(colors.ivory), ember(colors.light)];
  const tracks = [streamPoints(FAR, w, h), streamPoints(NEAR, w, h)];
  const random = seededRandom(954);
  const count = Math.min(115, Math.max(20, Math.round(w * h / 14500 * look.stars)));
  const motes = Array.from({ length: count }, (_, i) => ({
    x: random() * w,
    y: random() * h,
    drift: 12 + random() * 40,
    phase: random() * TAU,
    turns: 1 + (i % 3),
    pulse: 5 + (i % 9),
    size: 6 + random() ** 2 * 17,
    sprite: sparks[i % sparks.length],
  }));

  const { rx, ry, tilt } = sun.track;
  const cosTilt = Math.cos(tilt);
  const sinTilt = Math.sin(tilt);

  // За полный цикл каждая гармоника делает целое число оборотов.
  return (phase: number) => {
    ctx.clearRect(0, 0, w, h);
    const wave = Math.sin(3 * phase + 1.1);
    const swell = Math.cos(4 * phase);
    for (let i = 0; i < 8; i++) {
      const t = ((phase / TAU * (i % 3 + 1) + i * 0.137) % 1) * 192;
      const j = Math.floor(t);
      const points = tracks[i % 2];
      const p = points[j], q = points[j + 1], mix = t - j;
      const x = p[0] + (q[0] - p[0]) * mix, y = p[1] + (q[1] - p[1]) * mix;
      ctx.globalAlpha = (0.22 + 0.16 * Math.cos(phase * 5 + i)) * look.trails;
      ctx.drawImage(sparks[i % 3], x - 12, y - 4, 24, 8);
    }
    // Спутник проходит за диском на дальней половине орбиты.
    const theta = phase + 2.6;
    const u = rx * sun.r * Math.cos(theta);
    const v = ry * sun.r * Math.sin(theta);
    const visibility = v >= 0 ? 1 : Math.min(1, (Math.hypot(u, v) - sun.r) / 12);
    if (visibility > 0) {
      ctx.globalAlpha = visibility;
      const x = sun.x + u * cosTilt - v * sinTilt;
      const y = sun.y + u * sinTilt + v * cosTilt;
      ctx.drawImage(sparks[1], x - 13, y - 13, 26, 26);
    }
    const halo = sun.r * (0.64 + 0.12 * swell);
    ctx.globalAlpha = look.haze * (0.32 + 0.11 * wave);
    ctx.drawImage(sparks[2], sun.x + sun.dx - halo / 2, sun.y + sun.dy - halo / 2, halo, halo);

    for (const mote of motes) {
      const angle = phase * mote.turns + mote.phase;
      const x = mote.x + mote.drift * Math.cos(angle);
      const y = mote.y + mote.drift * (Math.sin(angle) + 0.27 * Math.sin(angle * 2));
      const size = mote.size * (mote.turns === 1 ? 0.57 : 1);
      ctx.globalAlpha = (mote.turns === 1 ? 0.53 : 0.85) * (0.54 + 0.38 * Math.cos(phase * mote.pulse + mote.phase));
      ctx.drawImage(mote.sprite, x - size / 2, y - size / 2, size, size);
    }
    ctx.globalAlpha = 1;
  };
}
