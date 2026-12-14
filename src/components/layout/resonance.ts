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

export function createResonance(ctx: Context, w: number, h: number, colors: Palette, sun: ReturnType<typeof paintSky>) {
  const amber = silk(ctx, w, h, colors.light, colors.pearl);
  const silver = silk(ctx, w, h, '148 170 204', colors.ivory);
  const sparks = [ember(colors.rim), ember(colors.ivory), ember(colors.light)];
  const random = seededRandom(954);
  const count = Math.min(115, Math.max(36, Math.round(w * h / 13200)));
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
    const slow = Math.sin(2 * phase);
    const wave = Math.sin(3 * phase + 1.1);
    const swell = Math.cos(4 * phase);
    const middle = 0.56 + 0.048 * slow;
    const slope = 0.16 + 0.13 * wave;
    const back = 0.645 + 0.053 * wave;
    const rise = 0.21 - 0.12 * slow;
    silver(
      [0.78 - wave * 0.1, 0.17 + slow * 0.19, back - rise, back, back + rise, 1 + 0.14 * swell, 0.42 - 0.12 * wave],
      [0.19, -0.36, 0.09, 0.14, 0.19, -0.26, 0.17],
      phase * 5, 0.64,
    );
    amber(
      [0.51 + 0.15 * slow, 1.09 - 0.12 * wave, middle - slope, middle, middle + slope, 0.88 - swell * 0.1, 0.39 + 0.098 * slow],
      [-0.33, 0.48, -0.47, -0.09, 0.29, 0.16, -0.31],
      -phase * 4, 0.94,
    );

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
    ctx.globalAlpha = 0.32 + 0.11 * wave;
    ctx.drawImage(sparks[2], sun.x + sun.dx - halo / 2, sun.y + sun.dy - halo / 2, halo, halo);

    for (const mote of motes) {
      const angle = phase * mote.turns + mote.phase;
      const x = mote.x + mote.drift * Math.cos(angle);
      const y = mote.y + mote.drift * (Math.sin(angle) + 0.27 * Math.sin(angle * 2));
      const size = mote.size;
      ctx.globalAlpha = 0.44 + 0.34 * Math.cos(phase * mote.pulse + mote.phase);
      ctx.drawImage(mote.sprite, x - size / 2, y - size / 2, size, size);
    }
    ctx.globalAlpha = 1;
  };
}
