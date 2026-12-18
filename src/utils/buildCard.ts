import type { Character, PlayerProfile } from '../data/types';
import { IMAGES } from '../data/images';
import { ELEMENTS, WEAPON_LABELS } from './constants';
import { characterTitle } from './characterTitle';

const ELEMENT_HEX: Record<string, { primary: string; secondary: string }> = {
  Spectro: { primary: '#fbbf24', secondary: '#78350f' },
  Havoc: { primary: '#f43f5e', secondary: '#881337' },
  Fusion: { primary: '#f97316', secondary: '#7c2d12' },
  Glacio: { primary: '#38bdf8', secondary: '#0c4a6e' },
  Electro: { primary: '#a855f7', secondary: '#4c1d95' },
  Aero: { primary: '#34d399', secondary: '#064e3b' },
};

/* Рисование скруглённого прямоугольника на Canvas */
function roundRect(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  r: number,
) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}

type Card = {
  character: Character;
  profile: PlayerProfile;
  level: number;
  chain: number;
  weapon: string;
  echoSet: string;
  critRate: string;
  critDmg: string;
  atk: string;
  er: string;
  note: string;
};

export async function downloadBuildCard({
  character, profile, level, chain, weapon, echoSet, critRate, critDmg, atk, er, note,
}: Card) {
  const defaultCost4 = character.echoSets.find((set) => set.name === echoSet)?.cost4 ?? '—';
  const canvas = document.createElement('canvas');
  canvas.width = 1200;
  canvas.height = 675;
  const ctx = canvas.getContext('2d');
  if (!ctx) throw new Error('Canvas недоступен');

  const colors = ELEMENT_HEX[character.element] ?? ELEMENT_HEX.Spectro;

  // 1. Базовый тёмный фон
  const bgGrad = ctx.createLinearGradient(0, 0, 1200, 675);
  bgGrad.addColorStop(0, '#090a10');
  bgGrad.addColorStop(0.55, '#10121c');
  bgGrad.addColorStop(1, '#08090d');
  ctx.fillStyle = bgGrad;
  ctx.fillRect(0, 0, 1200, 675);

  // 2. Элементальное свечение
  const glow = ctx.createRadialGradient(260, 320, 20, 260, 320, 480);
  glow.addColorStop(0, `${colors.primary}44`);
  glow.addColorStop(0.6, `${colors.secondary}22`);
  glow.addColorStop(1, 'transparent');
  ctx.fillStyle = glow;
  ctx.fillRect(0, 0, 1200, 675);

  // 3. Отрисовка портрета персонажа слева
  const imgUrl = IMAGES[character.id];
  if (imgUrl) {
    try {
      const img = new Image();
      img.crossOrigin = 'anonymous';
      await new Promise<void>((resolve, reject) => {
        img.onload = () => resolve();
        img.onerror = () => reject();
        img.src = imgUrl;
      });
      ctx.save();
      roundRect(ctx, 28, 28, 430, 619, 28);
      ctx.clip();
      const scale = Math.max(430 / img.width, 619 / img.height);
      const dw = img.width * scale;
      const dh = img.height * scale;
      ctx.drawImage(img, 28 + (430 - dw) / 2, 28, dw, dh);

      // Мягкий градиент поверх портрета снизу
      const charFade = ctx.createLinearGradient(28, 420, 28, 647);
      charFade.addColorStop(0, 'transparent');
      charFade.addColorStop(1, 'rgba(9,10,16,0.92)');
      ctx.fillStyle = charFade;
      ctx.fillRect(28, 28, 430, 619);
      ctx.restore();
    } catch {
      // Если картинка не загрузилась — рисуем стильную плашку
    }
  }

  // Рамка вокруг портрета
  ctx.strokeStyle = 'rgba(255,255,255,0.16)';
  ctx.lineWidth = 2;
  roundRect(ctx, 28, 28, 430, 619, 28);
  ctx.stroke();

  // 4. Имя персонажа, титул, редкость и S0–S6 поверх портрета
  ctx.fillStyle = '#fbbf24';
  ctx.font = 'bold 20px Manrope, sans-serif';
  ctx.fillText('★'.repeat(character.rarity), 52, 555);

  ctx.fillStyle = '#ffffff';
  ctx.font = '700 42px Manrope, sans-serif';
  ctx.fillText(character.name, 52, 600, 375);

  ctx.fillStyle = '#cbd5e1';
  ctx.font = '600 17px Manrope, sans-serif';
  ctx.fillText([characterTitle(character.title), `Ур. ${level}/90`].filter(Boolean).join(' · '), 52, 628);

  // Золотой бейдж созвездия S0–S6
  ctx.fillStyle = colors.primary;
  roundRect(ctx, 48, 48, 74, 38, 12);
  ctx.fill();
  ctx.fillStyle = '#090a10';
  ctx.font = '700 20px Manrope, sans-serif';
  ctx.fillText(`S${chain}`, 72, 74);

  // 5. Правая часть карточки: Шапка игрока + STELLAR WIKI
  ctx.fillStyle = '#f7ece6';
  ctx.font = '700 22px Manrope, sans-serif';
  ctx.fillText(`Ровер: ${profile.nickname}`, 495, 64, 390);

  ctx.fillStyle = '#94a3b8';
  ctx.font = '600 15px monospace';
  ctx.fillText(`UID: ${profile.uid || '—'}  ·  UL ${profile.unionLevel || '—'}`, 495, 90);

  ctx.fillStyle = '#caa07d';
  ctx.font = '700 16px Manrope, sans-serif';
  ctx.textAlign = 'right';
  ctx.fillText('STELLAR WIKI · FLEX CARD', 1165, 64);
  ctx.fillStyle = '#64748b';
  ctx.font = '500 13px Manrope, sans-serif';
  ctx.fillText('stellarwiki.ru', 1165, 86);
  ctx.textAlign = 'left';

  // 6. Плашка Оружия и Эхо-набора
  const drawGlassBox = (bx: number, by: number, bw: number, bh: number) => {
    ctx.fillStyle = 'rgba(20, 23, 36, 0.85)';
    roundRect(ctx, bx, by, bw, bh, 20);
    ctx.fill();
    ctx.strokeStyle = 'rgba(255, 255, 255, 0.12)';
    ctx.lineWidth = 1.5;
    roundRect(ctx, bx, by, bw, bh, 20);
    ctx.stroke();
  };

  drawGlassBox(495, 118, 670, 105);
  ctx.fillStyle = '#caa07d';
  ctx.font = '700 13px Manrope, sans-serif';
  ctx.fillText(`ОРУЖИЕ (${WEAPON_LABELS[character.weapon].toUpperCase()})`, 520, 148);
  ctx.fillStyle = '#ffffff';
  ctx.font = '700 24px Manrope, sans-serif';
  ctx.fillText(weapon || 'Не задано', 520, 182, 620);
  ctx.fillStyle = '#94a3b8';
  ctx.font = '500 14px Manrope, sans-serif';
  ctx.fillText(`Резонатор: ${ELEMENTS[character.element].label} · ${character.role}`, 520, 206);

  drawGlassBox(495, 240, 670, 105);
  ctx.fillStyle = '#caa07d';
  ctx.font = '700 13px Manrope, sans-serif';
  ctx.fillText('ЭХО-НАБОР', 520, 270);
  ctx.fillStyle = '#ffffff';
  ctx.font = '700 24px Manrope, sans-serif';
  ctx.fillText(echoSet || 'Не задан', 520, 304, 620);
  ctx.fillStyle = '#94a3b8';
  ctx.font = '500 14px Manrope, sans-serif';
  ctx.fillText(`Главный слот (Cost 4): ${defaultCost4}`, 520, 328);

  // 7. Четыре плитки целевых характеристик
  const statsBoxes = [
    { label: 'ШАНС КРИТА', val: critRate },
    { label: 'КРИТ. УРОН', val: critDmg },
    { label: 'АТАКА (ATK)', val: atk },
    { label: 'ВОССТ. ЭНЕРГИИ', val: er },
  ];
  statsBoxes.forEach((st, idx) => {
    const col = idx % 2;
    const row = Math.floor(idx / 2);
    const sx = 495 + col * 342;
    const sy = 365 + row * 102;
    drawGlassBox(sx, sy, 328, 88);

    ctx.fillStyle = '#94a3b8';
    ctx.font = '700 12px Manrope, sans-serif';
    ctx.fillText(st.label, sx + 22, sy + 32);

    ctx.fillStyle = '#f7ece6';
    ctx.font = '700 28px Manrope, sans-serif';
    ctx.fillText(st.val, sx + 22, sy + 68);
  });

  // 8. Заметка автора билда внизу
  drawGlassBox(495, 575, 670, 72);
  ctx.fillStyle = '#caa07d';
  ctx.font = '700 12px Manrope, sans-serif';
  ctx.fillText('ЗАМЕТКА БИЛДА', 520, 600);
  ctx.fillStyle = '#e2e8f0';
  ctx.font = '500 15px Manrope, sans-serif';
  ctx.fillText(note.length > 75 ? note.slice(0, 74) + '…' : note, 520, 626, 620);

  // Скачивание PNG
  const blob = await new Promise<Blob>((resolve, reject) => canvas.toBlob(
    value => value ? resolve(value) : reject(new Error('Не удалось создать PNG')), 'image/png'));
  const dataUrl = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.download = `${character.id}-build-${profile.nickname}.png`;
  link.href = dataUrl;
  link.click();
  window.setTimeout(() => URL.revokeObjectURL(dataUrl), 60_000);
}
