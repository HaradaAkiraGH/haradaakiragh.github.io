import { useState } from 'react';
import { IMAGES } from '../../data/images';
import { FrameOrnamentSVG } from './FrameOrnamentSVG';
import type { AvatarFrameDef, ProfileTitleDef } from './presets';

export const FramedAvatar = ({
  src,
  fallbackLetter,
  frame,
  size = 'lg',
}: {
  src: string;
  fallbackLetter: string;
  frame: AvatarFrameDef;
  size?: 'lg' | 'md';
}) => {
  const [failedSrc, setFailedSrc] = useState<string>();

  const boxSize = size === 'lg' ? 'w-32 h-32 sm:w-36 sm:h-36' : 'w-20 h-20';

  return (
    <div className={`relative ${boxSize} select-none shrink-0 flex items-center justify-center`}>
      {frame.glowStyle !== 'none' && (
        <div
          aria-hidden="true"
          style={{ background: frame.glowStyle }}
          className="absolute -inset-2.5 rounded-full blur-md opacity-80 pointer-events-none"
        />
      )}

      <FrameOrnamentSVG frameId={frame.id} />

      <div
        className={`relative w-full h-full rounded-full overflow-hidden bg-[#12131c] flex items-center justify-center z-10 ${frame.ringClass}`}
      >
        {src && src !== failedSrc ? (
          <img
            src={src}
            alt="Аватар"
            onError={() => setFailedSrc(src)}
            className="w-full h-full object-cover object-top"
            draggable={false}
          />
        ) : (
          <span className="text-3xl font-extrabold text-ivory">
            {fallbackLetter.toUpperCase()}
          </span>
        )}
      </div>
    </div>
  );
};

/* ==================== КОМПОНЕНТ ПЛАШКИ ТИТУЛА ==================== */
export const TitleBadge = ({
  title,
  size = 'md',
}: {
  title: ProfileTitleDef;
  size?: 'sm' | 'md' | 'lg';
}) => {
  const charArt = title.accentCharacterId ? IMAGES[title.accentCharacterId] : undefined;
  const pad =
    size === 'lg'
      ? 'px-5 py-2 text-sm'
      : size === 'sm'
      ? 'px-2.5 py-0.5 text-[11px]'
      : 'px-3.5 py-1 text-xs';

  return (
    <span
      className={`relative inline-flex items-center gap-2 rounded-full border font-bold tracking-wide overflow-hidden select-none ${pad} ${title.bgClass} ${title.borderClass} ${title.textClass} ${title.glowClass}`}
    >
      {charArt && (
        <img
          src={charArt}
          alt=""
          aria-hidden="true"
          className="absolute left-0 top-0 h-full w-14 object-cover object-top opacity-35 pointer-events-none"
          style={{
            WebkitMaskImage: 'linear-gradient(to right, black 25%, transparent 100%)',
            maskImage: 'linear-gradient(to right, black 25%, transparent 100%)',
          }}
        />
      )}
      <span className="relative z-10 text-[11px] opacity-90">{title.emblem}</span>
      <span className="relative z-10 drop-shadow-[0_1px_4px_rgba(0,0,0,0.9)]">{title.name}</span>
      {title.category === 'wuwa' && (
        <span aria-hidden="true" className="relative z-10 text-[10px] text-[#e6c9a8] opacity-85">
          ✦
        </span>
      )}
    </span>
  );
};
