/** Crop rectangle in source pixels: 0/100 align to opposite edges. */
export function cropRect(sw: number, sh: number, tw: number, th: number, zoom: number, x: number, y: number) {
  const scale = Math.max(tw / sw, th / sh) * Math.max(1, zoom);
  const w = tw / scale, h = th / scale;
  return { x: (sw - w) * x / 100, y: (sh - h) * y / 100, w, h };
}

export function compressCrop(canvas: HTMLCanvasElement): string {
  // Cap the encoded size too: large noisy images can otherwise exhaust the profile quota.
  for (const quality of [0.85, 0.72, 0.6, 0.48]) {
    const data = canvas.toDataURL('image/jpeg', quality);
    if (data.startsWith('data:image/jpeg;') && data.length < 640_000) return data;
  }
  throw new Error('Не удалось уложить изображение в бюджет профиля. Выберите менее детализированный кадр.');
}
