import type { SkyLook } from '../../utils/wallpaper';

// Неподвижное небо обсерватории. Координаты — в CSS-пикселях.
type Context = CanvasRenderingContext2D;
export const TAU = Math.PI * 2;

export function seededRandom(seed: number) {
  return () => {
    seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0;
    return seed / 4294967296;
  };
}

export function readPalette() {
  const style = getComputedStyle(document.documentElement);
  const channel = (name: string) => style.getPropertyValue(name).trim();
  const accent = channel('--accent');
  const rim = channel('--rim');
  const ivory = channel('--ivory');
  const mix = (a: string, b: string, amount: number) => {
    const target = b.split(/\s+/).map(Number);
    return a.split(/\s+/).map((v, i) => Math.round(+v * (1 - amount) + target[i] * amount)).join(' ');
  };
  // Кромка остаётся тёплой даже в холодной палитре.
  const light = mix(accent, rim, 0.26);
  return { accent, rim, ivory, light, pearl: mix(light, ivory, 0.73) };
}

export type Palette = ReturnType<typeof readPalette>;

export function glow(ctx: Context, x: number, y: number, radius: number, color: string, strength: number) {
  const soft = ctx.createRadialGradient(x, y, 0, x, y, radius);
  soft.addColorStop(0, `rgb(${color} / ${strength})`);
  soft.addColorStop(0.35, `rgb(${color} / ${strength * 0.45})`);
  soft.addColorStop(1, `rgb(${color} / 0)`);
  ctx.fillStyle = soft;
  ctx.fillRect(x - radius, y - radius, radius * 2, radius * 2);
}

function star(ctx: Context, x: number, y: number, size: number, color: string) {
  glow(ctx, x, y, size * 4, color, 0.18);
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(size * 0.87, size * 1.16);
  ctx.fillStyle = `rgb(${color} / 85%)`;
  ctx.beginPath();
  ctx.moveTo(0, -1.35);
  for (let i = 0; i < 4; i++) {
    ctx.quadraticCurveTo(0.04, -0.05, i % 2 ? 1.35 : 1, 0);
    ctx.rotate(Math.PI / 2);
  }
  ctx.fill();
  ctx.restore();
}

// Процедурная туманность вдоль эклиптики. Мягкой фактуре достаточно
// четверти разрешения, карта шума нужна только при сборке неба.
function nebula(ctx: Context, w: number, h: number, colors: Palette, look: SkyLook) {
  const dust = document.createElement('canvas');
  dust.width = Math.min(480, Math.ceil(w / 4));
  dust.height = Math.min(320, Math.ceil(h / 4));
  const { width, height } = dust;
  const source = dust.getContext('2d')!;
  const pixels = source.createImageData(width, height);
  const random = seededRandom(2105);
  const grid = Float32Array.from({ length: 65536 }, random);
  const noise = (x: number, y: number) => {
    const ix = Math.floor(x);
    const iy = Math.floor(y);
    let u = x - ix;
    let v = y - iy;
    u *= u * (3 - 2 * u);
    v *= v * (3 - 2 * v);
    const i = ix + iy * 256;
    const top = grid[i & 65535] * (1 - u) + grid[(i + 1) & 65535] * u;
    const bottom = grid[(i + 256) & 65535] * (1 - u) + grid[(i + 257) & 65535] * u;
    return top * (1 - v) + bottom * v;
  };

  const [red, green, blue] = colors.light.split(' ').map(Number);
  for (let i = 0; i < width * height; i++) {
    const x = (i % width) / width;
    const y = Math.floor(i / width) / height;
    const u = x * w / h * 5;
    const v = y * 5;
    const bend = noise(u, v) - 0.5;
    const d = y - 0.96 + 0.83 * x + 0.19 * bend;
    const a = u + bend * 0.65;
    const b = v + 0.76 * noise(u * 1.4, v * 1.4);
    const gas = noise(a * 2, b * 2) * 0.48 + noise(a * 5, b * 5) * 0.29
      + noise(a * 12, b * 12) * 0.15 + noise(a * 26, b * 26) * 0.08;
    const lit = 0.5 + 0.45 * Math.cos(7 * x - 0.16);
    pixels.data[i * 4] = lit * red + (1 - lit) * 110;
    pixels.data[i * 4 + 1] = lit * green + (1 - lit) * 141;
    pixels.data[i * 4 + 2] = lit * blue + (1 - lit) * 201;
    // Светлая полоса и второе, более широкое облако за ней; шум считается только при перестройке.
    const filament = Math.max(0, gas - 0.17) ** 2 / (1 + 82 * d * d);
    const veil = Math.max(0, gas - 0.26) ** 2 / (1 + 31 * (d + 0.23) ** 2);
    pixels.data[i * 4 + 3] = (133 * filament + 48 * veil) * look.dust;
  }
  source.putImageData(pixels, 0, 0);
  ctx.drawImage(dust, 0, 0, w, h);
}

function starField(ctx: Context, w: number, h: number, colors: Palette, look: SkyLook) {
  const random = seededRandom(431);
  const count = Math.min(2800, Math.round(w * h / 485 * look.stars));
  // Дальний слой пыли и редкие точки вдоль наклонной плоскости эклиптики.
  for (let i = 0; i < count; i++) {
    const x = random();
    const y = i % 2 ? random() : 0.96 - x * 0.83 + (random() - random()) * 0.32;
    const r = 0.45 + random() ** 5 * 1.2;
    ctx.fillStyle = `rgb(${i % 3 ? colors.ivory : colors.rim} / ${0.12 + random() ** 3 * 0.65})`;
    ctx.beginPath();
    ctx.arc(x * w, y * h, r * 0.6, 0, TAU);
    ctx.fill();
  }

  for (const [x, y, size] of [[0.08, 0.26, 4], [0.157, 0.59, 5], [0.49, 0.14, 3],
    [0.57, 0.86, 5], [0.94, 0.74, 3], [0.32, 0.9, 3]]) {
    star(ctx, x * w, y * h, size, colors.pearl);
  }
}

// Тонкие шкалы, дуги и спутники армиллярной сферы.
function instrument(ctx: Context, r: number, colors: Palette) {
  const arc = (scale: number, start: number, end: number, opacity: number) => {
    ctx.beginPath();
    ctx.arc(0, 0, r * scale, start, end);
    ctx.strokeStyle = `rgb(${colors.light} / ${opacity})`;
    ctx.stroke();
  };
  ctx.lineWidth = 0.75;
  arc(1.38, 0, TAU, 0.28);
  arc(1.43, 3.32, 5.94, 0.38);
  arc(1.43, 0.23, 2.71, 0.23);
  arc(1.95, 0, TAU, 0.13);
  arc(2.01, 1.95, 4.7, 0.16);
  arc(3.42, 0, TAU, 0.1);

  ctx.save();
  ctx.strokeStyle = `rgb(${colors.pearl} / 36%)`;
  ctx.beginPath();
  for (let i = 0; i < 180; i++) {
    const tick = i % 15 === 0 ? 0.13 : i % 5 === 0 ? 0.07 : 0.03;
    ctx.moveTo(r * 1.38, 0);
    ctx.lineTo(r * (1.38 - tick), 0);
    ctx.rotate(TAU / 180);
  }
  ctx.stroke();
  ctx.restore();

  for (const [distance, angle, size] of [[1.38, 0.52, 4], [1.95, 2.42, 6], [3.42, 3.49, 4]]) {
    const x = Math.cos(angle) * r * distance;
    const y = Math.sin(angle) * r * distance;
    ctx.beginPath();
    ctx.arc(x, y, size + 3, 0, TAU);
    ctx.strokeStyle = `rgb(${colors.light} / 56%)`;
    ctx.stroke();
    star(ctx, x, y, size, colors.pearl);
  }
}

function eclipse(ctx: Context, w: number, h: number, colors: Palette) {
  const r = Math.min(w * 0.145, h * 0.122);
  const x = w - Math.max(w * 0.15, r * 1.67);
  const y = h * 0.277;
  const angle = -0.72;
  const track = { rx: 3.78, ry: 0.29, tilt: -0.47 };
  const dx = Math.cos(angle) * r;
  const dy = Math.sin(angle) * r;
  const orbit = (rx: number, ry: number, tilt: number, opacity: number, front = false) => {
    ctx.strokeStyle = `rgb(${colors.pearl} / ${opacity})`;
    ctx.beginPath();
    ctx.ellipse(0, 0, rx * r, ry * r, tilt, 0, front ? Math.PI : TAU);
    ctx.stroke();
  };

  ctx.save();
  ctx.translate(x, y);
  glow(ctx, dx, dy, 4.1 * r, colors.accent, 0.27);
  glow(ctx, 0, 0, 2.3 * r, colors.light, 0.28);
  instrument(ctx, r, colors);
  orbit(8.9, 2.12, -0.47, 0.12);
  orbit(4.65, 0.44, -0.47, 0.22);
  orbit(track.rx, track.ry, track.tilt, 0.38);
  orbit(2.75, 0.41, 0.98, 0.12);

  // Тёмный диск с узкой короной, градиент подсветки направлен к звезде.
  const corona = ctx.createRadialGradient(0, 0, r * 0.98, 0, 0, r * 1.29);
  for (const [stop, alpha] of [[0, 0.65], [0.1, 0.22], [0.36, 0.07], [1, 0]]) {
    corona.addColorStop(stop, `rgb(${colors.light} / ${alpha})`);
  }
  ctx.fillStyle = corona;
  ctx.fillRect(-r * 1.3, -r * 1.3, r * 2.6, r * 2.6);
  const shadow = ctx.createRadialGradient(-dx * 0.06, -dy * 0.06, r * 0.35, 0, 0, r);
  shadow.addColorStop(0, '#0b0c11');
  shadow.addColorStop(0.82, '#121218');
  shadow.addColorStop(1, '#1a1b22');
  ctx.beginPath();
  ctx.arc(0, 0, r, 0, TAU);
  ctx.fillStyle = shadow;
  ctx.fill();
  const edge = ctx.createLinearGradient(-dx, -dy, dx, dy);
  edge.addColorStop(0, `rgb(${colors.accent} / 15%)`);
  edge.addColorStop(0.8, `rgb(${colors.light} / 85%)`);
  edge.addColorStop(1, `rgb(${colors.ivory})`);
  ctx.strokeStyle = edge;
  ctx.lineWidth = 1.4;
  ctx.stroke();
  ctx.lineWidth = 1;
  orbit(track.rx, track.ry, track.tilt, 0.48, true);
  orbit(4.65, 0.44, -0.47, 0.24, true);
  glow(ctx, dx, dy, r * 0.95, colors.light, 0.34);
  ctx.save();
  ctx.translate(dx, dy);
  ctx.scale(1, 0.026);
  glow(ctx, 0, 0, 1.25 * r, colors.pearl, 0.54);
  ctx.restore();
  star(ctx, dx, dy, r * 0.16, colors.ivory);
  ctx.restore();
  return { x, y, r, dx, dy, track };
}

export function paintSky(ctx: Context, w: number, h: number, colors: Palette, look: SkyLook) {
  ctx.clearRect(0, 0, w, h);
  const extent = Math.max(w, h);
  glow(ctx, w * 0.06, h * 0.78, extent * 0.53, colors.accent, 0.17);
  glow(ctx, w * 0.18, h * 0.11, extent * 0.46, '69 99 155', 0.22);
  glow(ctx, w * 0.77, h * 0.85, extent * 0.46, '82 107 164', 0.18);
  nebula(ctx, w, h, colors, look);
  starField(ctx, w, h, colors, look);
  return eclipse(ctx, w, h, colors);
}
