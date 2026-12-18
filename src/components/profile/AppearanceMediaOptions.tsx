import { Upload } from 'lucide-react';
import { CHARACTERS } from '../../data/characters';
import { IMAGES } from '../../data/images';
import { BANNER_PRESETS } from './presets';
import { FramedAvatar } from './ProfileBadges';
import type { ProfileModel } from './useProfile';

export function AppearanceMediaOptions({ appearanceModal, custom, setCustom, displayName,
  currentFrame, avatarFileInputRef, bannerFileInputRef }: ProfileModel) {
  return <>
  {appearanceModal === 'avatar' && (
    <div className="mt-6 space-y-5">
      <div className="flex flex-col sm:flex-row items-center gap-5 p-4 rounded-2xl bg-white/[0.03] border border-white/10">
        <FramedAvatar
          src={custom.avatarUrl}
          fallbackLetter={displayName.charAt(0) || 'R'}
          frame={currentFrame}
          size="md"
        />
        <div className="flex-1 space-y-2.5 w-full">
          <div className="flex flex-wrap gap-2">
            <button
              type="button"
              onClick={() => avatarFileInputRef.current?.click()}
              className="ui-primary focus-ring text-xs"
            >
              <Upload size={14} />
              <span>Загрузить файл с ПК</span>
            </button>
          </div>
          <input
            type="text"
            value={custom.avatarUrl}
            onChange={(e) => setCustom({ ...custom, avatarUrl: e.target.value })}
            placeholder="Или вставь прямую ссылку на картинку / GIF..."
            className="w-full bg-bg border border-white/15 rounded-xl px-3.5 py-2 text-xs text-ivory"
          />
        </div>
      </div>

      <div>
        <p className="text-xs font-bold uppercase tracking-wider text-gray-400 mb-3">
          Или выбери портрет резонатора Wuthering Waves:
        </p>
        <div className="grid grid-cols-4 sm:grid-cols-6 md:grid-cols-8 gap-2.5 max-h-64 overflow-y-auto p-1">
          {CHARACTERS.map((c) => {
            const path = IMAGES[c.id];
            const url = path?.startsWith('/images/') ? import.meta.env.BASE_URL + path.slice(1) : path;
            if (!url) return null;
            const selected = custom.avatarUrl === url;
            return (
              <button
    key={c.id}
    type="button"
    onClick={() => setCustom({ ...custom, avatarUrl: url })}
    className={`relative rounded-xl overflow-hidden aspect-square border-2 transition-all ${
      selected
        ? 'border-accent scale-105 shadow-lg'
        : 'border-white/10 hover:border-white/40'
    }`}
    title={c.name}
              >
    <img
      src={url}
      alt={c.name}
      className="w-full h-full object-cover object-top"
    />
              </button>
            );
          })}
        </div>
      </div>
    </div>
  )}

  {appearanceModal === 'banner' && (
    <div className="mt-6 space-y-5">
      <div className="space-y-3 p-4 rounded-2xl bg-white/[0.03] border border-white/10">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <span className="text-xs font-bold text-gray-300">
            Своя шапка профиля (широкое изображение)
          </span>
          <button
            type="button"
            onClick={() => bannerFileInputRef.current?.click()}
            className="ui-primary focus-ring text-xs"
          >
            <Upload size={14} />
            <span>Загрузить фон с ПК</span>
          </button>
        </div>
        <input
          type="text"
          value={custom.bannerUrl}
          onChange={(e) => setCustom({ ...custom, bannerUrl: e.target.value })}
          placeholder="Или вставь прямую ссылку на изображение шапки..."
          className="w-full bg-bg border border-white/15 rounded-xl px-3.5 py-2 text-xs text-ivory"
        />
      </div>

      <div>
        <p className="text-xs font-bold uppercase tracking-wider text-gray-400 mb-3">
          Готовые атмосферные фоны:
        </p>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          {BANNER_PRESETS.map((b) => {
            const active = custom.bannerUrl === b.url;
            return (
              <button
    key={b.id}
    type="button"
    onClick={() => setCustom({ ...custom, bannerUrl: b.url })}
    className={`relative h-28 rounded-2xl overflow-hidden border-2 text-left transition-all ${
      active
        ? 'border-accent shadow-lg'
        : 'border-white/10 hover:border-white/30'
    }`}
              >
    <img src={b.url} alt={b.name} className="w-full h-full object-cover" />
    <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/20 to-transparent flex items-end p-3">
      <span className="text-xs font-bold text-white">{b.name}</span>
    </div>
              </button>
            );
          })}
        </div>
      </div>
    </div>
  )}
  </>;
}
