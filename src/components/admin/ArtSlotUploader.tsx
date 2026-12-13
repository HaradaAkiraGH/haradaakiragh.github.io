import { useRef } from 'react';
import { Upload, Image as ImageIcon, Move } from 'lucide-react';
import { CharacterArtTransforms, DEFAULT_ART_TRANSFORMS, ArtPosition } from '../../utils/adminStorage';
import { compressImage } from '../../utils/adminImage';
import { inputCls } from './editorOptions';

/* Интерактивный слот одного формата картинки с перетаскиванием мышкой и ползунками X / Y / Scale */
const DraggableArtSlot = ({
  title,
  subtitle,
  badgeColor,
  aspectClass,
  imageUrl,
  fallbackUrl,
  pos,
  onChangeUrl,
  onChangePos,
  onResetPos,
  maxW,
  maxH,
}: {
  title: string;
  subtitle: string;
  badgeColor: string;
  aspectClass: string;
  imageUrl: string;
  fallbackUrl?: string;
  pos: ArtPosition;
  onChangeUrl: (url: string) => void;
  onChangePos: (next: ArtPosition) => void;
  onResetPos: () => void;
  maxW: number;
  maxH: number;
}) => {
  const fileRef = useRef<HTMLInputElement | null>(null);
  const dragRef = useRef<{
    active: boolean;
    startX: number;
    startY: number;
    origX: number;
    origY: number;
  }>({ active: false, startX: 0, startY: 0, origX: 50, origY: 20 });

  const displaySrc = imageUrl || fallbackUrl || '';

  const handleFile = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    try {
      const dataUrl = await compressImage(file, maxW, maxH);
      onChangeUrl(dataUrl);
    } catch {
      // игнорируем
    }
  };

  const onPointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    if (!displaySrc) return;
    e.currentTarget.setPointerCapture(e.pointerId);
    dragRef.current = {
      active: true,
      startX: e.clientX,
      startY: e.clientY,
      origX: pos.x,
      origY: pos.y,
    };
  };

  const onPointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (!dragRef.current.active) return;
    const dx = e.clientX - dragRef.current.startX;
    const dy = e.clientY - dragRef.current.startY;
    const nextX = Math.max(0, Math.min(100, Math.round(dragRef.current.origX - dx * 0.45)));
    const nextY = Math.max(0, Math.min(100, Math.round(dragRef.current.origY - dy * 0.45)));
    onChangePos({ ...pos, x: nextX, y: nextY });
  };

  const onPointerUp = (e: React.PointerEvent<HTMLDivElement>) => {
    if (!dragRef.current.active) return;
    dragRef.current.active = false;
    try {
      e.currentTarget.releasePointerCapture(e.pointerId);
    } catch {
      // игнорируем
    }
  };

  return (
    <div className="p-4 rounded-2xl bg-black/45 border border-white/[0.08] flex flex-col justify-between gap-3">
      <input
        ref={fileRef}
        type="file"
        accept="image/*"
        onChange={handleFile}
        className="hidden"
      />

      <div className="flex items-start justify-between gap-2">
        <div>
          <span className={`text-xs font-extrabold block ${badgeColor}`}>
            {title}
          </span>
          <span className="text-[11px] text-gray-400">{subtitle}</span>
        </div>
        <div className="flex items-center gap-1.5">
          <button
            type="button"
            onClick={onResetPos}
            className="px-2 py-1 rounded-lg bg-white/[0.06] hover:bg-white/[0.12] text-[10px] font-bold text-gray-300 cursor-pointer"
          >
            Сброс
          </button>
          <button
            type="button"
            onClick={() => fileRef.current?.click()}
            className="flex items-center gap-1 px-2.5 py-1 rounded-lg bg-gradient-to-r from-[#caa07d] to-[#f7ece6] text-[#09090b] text-[11px] font-extrabold shrink-0 cursor-pointer"
          >
            <Upload size={11} />
            <span>Файл</span>
          </button>
        </div>
      </div>

      <div className="relative rounded-xl bg-[#07080d] border border-white/10 p-2 flex flex-col items-center justify-center">
        <div
          onPointerDown={onPointerDown}
          onPointerMove={onPointerMove}
          onPointerUp={onPointerUp}
          className={`relative overflow-hidden rounded-xl border border-white/15 bg-[#0e1018] select-none cursor-grab active:cursor-grabbing ${aspectClass}`}
        >
          {displaySrc ? (
            <img
              src={displaySrc}
              alt={title}
              draggable={false}
              style={{
                objectPosition: `${pos.x}% ${pos.y}%`,
                transformOrigin: `${pos.x}% ${pos.y}%`,
                transform: `scale(${pos.scale / 100})`,
              }}
              className="w-full h-full object-cover pointer-events-none"
            />
          ) : (
            <span className="text-[11px] text-gray-500 flex items-center justify-center h-full px-3 text-center">
              Загрузи картинку
            </span>
          )}
        </div>
        <span className="mt-1.5 inline-flex items-center gap-1 text-[10px] text-gray-400">
          <Move size={11} className="text-accent-light" />
          <span>Зажми мышкой для сдвига ракурса</span>
        </span>
      </div>

      <div className="space-y-1.5 bg-[#090b12]/90 p-2.5 rounded-xl border border-white/[0.06] text-[10px]">
        <div className="flex items-center justify-between gap-2">
          <span className="text-gray-400 w-20">Горизонт. X:</span>
          <input
            type="range"
            min={0}
            max={100}
            value={pos.x}
            onChange={(e) => onChangePos({ ...pos, x: Number(e.target.value) })}
            className="flex-1 accent-[#caa07d] cursor-pointer"
          />
          <span className="font-mono text-ivory w-9 text-right">{pos.x}%</span>
        </div>

        <div className="flex items-center justify-between gap-2">
          <span className="text-gray-400 w-20">Вертикаль Y:</span>
          <input
            type="range"
            min={0}
            max={100}
            value={pos.y}
            onChange={(e) => onChangePos({ ...pos, y: Number(e.target.value) })}
            className="flex-1 accent-[#caa07d] cursor-pointer"
          />
          <span className="font-mono text-ivory w-9 text-right">{pos.y}%</span>
        </div>

        <div className="flex items-center justify-between gap-2">
          <span className="text-gray-400 w-20">Масштаб:</span>
          <input
            type="range"
            min={80}
            max={200}
            value={pos.scale}
            onChange={(e) =>
              onChangePos({ ...pos, scale: Number(e.target.value) })
            }
            className="flex-1 accent-[#caa07d] cursor-pointer"
          />
          <span className="font-mono text-amber-300 w-9 text-right">
            {pos.scale}%
          </span>
        </div>
      </div>

      <input
        type="text"
        value={imageUrl}
        onChange={(e) => onChangeUrl(e.target.value)}
        placeholder="URL картинки (https://... или /images/...)"
        className={inputCls}
      />
    </div>
  );
};

export const ArtSlotUploader = ({
  cardUrl,
  iconUrl,
  splashUrl,
  transforms,
  onChangeCard,
  onChangeIcon,
  onChangeSplash,
  onChangeTransforms,
}: {
  cardUrl: string;
  iconUrl: string;
  splashUrl: string;
  transforms: CharacterArtTransforms;
  onChangeCard: (url: string) => void;
  onChangeIcon: (url: string) => void;
  onChangeSplash: (url: string) => void;
  onChangeTransforms: (next: CharacterArtTransforms) => void;
}) => {
  return (
    <div className="space-y-3">
      <div className="flex items-center gap-2 text-xs font-black uppercase tracking-wider text-accent-light">
        <ImageIcon size={15} />
        <span>
          3 формата графики персонажа + перемещение ракурса (зажми мышкой или крути ползунки)
        </span>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
        <DraggableArtSlot
          title="1. Большая карточка (3:4.5)"
          subtitle="Для каталога /characters"
          badgeColor="text-white"
          aspectClass="w-32 h-48"
          imageUrl={cardUrl}
          pos={transforms.card}
          onChangeUrl={onChangeCard}
          onChangePos={(card) => onChangeTransforms({ ...transforms, card })}
          onResetPos={() =>
            onChangeTransforms({
              ...transforms,
              card: { ...DEFAULT_ART_TRANSFORMS.card },
            })
          }
          maxW={720}
          maxH={1080}
        />

        <DraggableArtSlot
          title="2. Маленькая иконка (1:1)"
          subtitle="Для Меты /meta, круток и отрядов"
          badgeColor="text-amber-300"
          aspectClass="w-32 h-32 aspect-square"
          imageUrl={iconUrl}
          fallbackUrl={cardUrl}
          pos={transforms.icon}
          onChangeUrl={onChangeIcon}
          onChangePos={(icon) => onChangeTransforms({ ...transforms, icon })}
          onResetPos={() =>
            onChangeTransforms({
              ...transforms,
              icon: { ...DEFAULT_ART_TRANSFORMS.icon },
            })
          }
          maxW={360}
          maxH={360}
        />

        <DraggableArtSlot
          title="3. Горизонтальный арт (16:9)"
          subtitle="Баннер внутри /characters/:id"
          badgeColor="text-cyan-300"
          aspectClass="w-full h-36"
          imageUrl={splashUrl}
          fallbackUrl={cardUrl}
          pos={transforms.splash}
          onChangeUrl={onChangeSplash}
          onChangePos={(splash) =>
            onChangeTransforms({ ...transforms, splash })
          }
          onResetPos={() =>
            onChangeTransforms({
              ...transforms,
              splash: { ...DEFAULT_ART_TRANSFORMS.splash },
            })
          }
          maxW={1400}
          maxH={780}
        />
      </div>
    </div>
  );
};
