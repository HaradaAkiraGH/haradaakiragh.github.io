import { useEffect, useRef, useState } from 'react';
import { Modal, ModalPanel } from '../ui/Modal';
import { cropRect, compressCrop } from '../../utils/profileImage';

export interface CropRequest { kind: 'avatar' | 'banner'; file: File }

export function ProfileCropDialog({ request, storageError, onCancel, onSave }: {
  request: CropRequest; storageError: string; onCancel: () => void; onSave: (data: string) => void;
}) {
  const avatar = request.kind === 'avatar';
  const w = avatar ? 420 : 1440, h = avatar ? 420 : 520;
  const canvas = useRef<HTMLCanvasElement>(null);
  const [picture, setPicture] = useState<HTMLImageElement | null>(null);
  const [error, setError] = useState('');
  const [position, setPosition] = useState({ x: 50, y: 50, zoom: 100 });

  useEffect(() => {
    const image = new Image();
    const url = URL.createObjectURL(request.file);
    image.onload = () => setPicture(image);
    image.onerror = () => setError('Браузер не смог открыть файл как изображение.');
    image.src = url;
    return () => { image.onload = null; image.onerror = null; URL.revokeObjectURL(url); };
  }, [request.file]);

  useEffect(() => {
    const ctx = canvas.current?.getContext('2d');
    if (!ctx || !picture) return;
    const r = cropRect(picture.naturalWidth, picture.naturalHeight, w, h, position.zoom / 100, position.x, position.y);
    ctx.fillStyle = '#14141a'; ctx.fillRect(0, 0, w, h);
    ctx.drawImage(picture, r.x, r.y, r.w, r.h, 0, 0, w, h);
  }, [picture, position, w, h]);

  return <Modal label="Кадрирование изображения" onClose={onCancel} className="z-[210] flex items-center justify-center bg-black/80 p-4">
    <ModalPanel className="glass-panel max-h-[90dvh] w-full max-w-lg overflow-y-auto p-5 space-y-4">
      <h2 className="text-xl font-bold">{avatar ? 'Кадр аватара' : 'Кадр шапки'}</h2>
      <canvas ref={canvas} width={w} height={h} aria-label="Кадр для сохранения"
        className={avatar ? 'mx-auto aspect-square w-36 rounded-full bg-bg' : 'aspect-[144/52] w-full rounded-xl bg-bg'} />
      <p className="text-xs text-gray-300">Подберите кадр. В профиль сохранится только сжатая копия.</p>
      {([['zoom', 'Масштаб', 100, 300], ['x', 'По горизонтали', 0, 100], ['y', 'По вертикали', 0, 100]] as const).map(([key, title, min, max]) =>
        <label key={key} className="block text-xs text-gray-300">{title} · {position[key]}%
          <input type="range" min={min} max={max} value={position[key]} className="mt-1 w-full"
            onChange={e => setPosition({ ...position, [key]: Number(e.target.value) })} />
        </label>)}
      {(error || storageError) && <p role="alert" className="text-sm text-rose-300">{error || storageError}</p>}
      <div className="flex flex-wrap justify-end gap-2">
        <button type="button" className="ui-secondary focus-ring" onClick={onCancel}>Отмена</button>
        <button type="button" className="ui-primary focus-ring" disabled={!picture} onClick={() => {
          try { if (canvas.current) onSave(compressCrop(canvas.current)); }
          catch (e) { setError(e instanceof Error ? e.message : 'Не удалось сохранить кадр.'); }
        }}>Сохранить кадр</button>
      </div>
    </ModalPanel>
  </Modal>;
}
