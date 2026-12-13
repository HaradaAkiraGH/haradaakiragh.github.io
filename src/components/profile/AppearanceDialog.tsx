import { motion, AnimatePresence } from 'framer-motion';
import { Check, X, Upload } from 'lucide-react';
import { CHARACTERS } from '../../data/characters';
import { IMAGES } from '../../data/images';
import { AVATAR_FRAMES, PROFILE_TITLES, BANNER_PRESETS } from './presets';
import { FramedAvatar, TitleBadge } from './ProfileBadges';

import type { ProfileModel } from './useProfile';

export function AppearanceDialog({
  setCustom,
  avatarFileInputRef,
  bannerFileInputRef,
  currentFrame,
  currentTitle,
  custom,
  appearanceModal,
  setAppearanceModal,
  displayName,
}: ProfileModel) {
  return (
    <>
      {/* ==================== МОДАЛКА «ВНЕШНИЙ ВИД» ==================== */}
      <AnimatePresence>
        {appearanceModal && (
          <div
            className="fixed inset-0 z-[100] bg-black/80 backdrop-blur-md flex items-center justify-center p-4"
            onClick={() => setAppearanceModal(null)}
          >
            <motion.div
              initial={{ opacity: 0, scale: 0.95, y: 12 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.95, y: 12 }}
              transition={{ duration: 0.2 }}
              onClick={(e) => e.stopPropagation()}
              className="w-full max-w-4xl max-h-[88vh] overflow-y-auto rounded-3xl bg-[#0e0f17] border border-white/15 shadow-[0_25px_90px_rgba(0,0,0,0.9)] p-6 sm:p-8"
            >
              <div className="flex items-center justify-between gap-4 pb-5 border-b border-white/10">
                <div className="flex flex-wrap gap-2">
                  {(
                    [
                      { id: 'frames', label: 'Рамки аватара' },
                      { id: 'titles', label: 'Титулы (WuWa)' },
                      { id: 'avatar', label: 'Аватарка' },
                      { id: 'banner', label: 'Шапка профиля' },
                    ] as const
                  ).map((t) => (
                    <button
                      key={t.id}
                      type="button"
                      onClick={() => setAppearanceModal(t.id)}
                      className={`px-4 py-2 rounded-xl text-xs sm:text-sm font-bold transition-all ${
                        appearanceModal === t.id
                          ? 'bg-gradient-to-r from-[#caa07d] to-[#f7ece6] text-[#09090b] shadow'
                          : 'bg-white/[0.05] text-gray-300 hover:text-white border border-white/10'
                      }`}
                    >
                      {t.label}
                    </button>
                  ))}
                </div>
                <button
                  type="button"
                  onClick={() => setAppearanceModal(null)}
                  className="p-2 rounded-xl bg-white/5 text-gray-400 hover:text-white"
                >
                  <X size={18} />
                </button>
              </div>

              {appearanceModal === 'frames' && (
                <div className="mt-6 space-y-4">
                  <div className="flex items-center justify-between text-xs text-gray-400">
                    <span>
                      Сейчас надета: <strong className="text-white">{currentFrame.name}</strong>
                    </span>
                    <button
                      type="button"
                      onClick={() => setCustom({ ...custom, frameId: 'none' })}
                      className="text-gray-400 hover:text-white"
                    >
                      ✕ Снять рамку
                    </button>
                  </div>

                  <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-4">
                    {AVATAR_FRAMES.map((frame) => {
                      const active = custom.frameId === frame.id;
                      return (
                        <button
                          key={frame.id}
                          type="button"
                          onClick={() => setCustom({ ...custom, frameId: frame.id })}
                          className={`group relative rounded-2xl overflow-hidden border text-left transition-all ${
                            active
                              ? 'border-purple-400 ring-2 ring-purple-500/40'
                              : 'border-white/10 hover:border-white/25'
                          }`}
                        >
                          <div
                            className={`h-44 bg-gradient-to-b ${frame.previewBg} flex items-center justify-center p-4 relative`}
                          >
                            <FramedAvatar
                              src={custom.avatarUrl}
                              fallbackLetter={displayName.charAt(0) || 'R'}
                              frame={frame}
                              size="md"
                            />
                            {active && (
                              <span className="absolute top-2.5 right-2.5 w-6 h-6 rounded-full bg-purple-600 text-white flex items-center justify-center shadow">
                                <Check size={14} />
                              </span>
                            )}
                          </div>
                          <div
                            className={`p-3 ${
                              active ? 'bg-purple-950/60' : 'bg-[#141520]'
                            } border-t border-white/5`}
                          >
                            <p className="font-bold text-xs text-white truncate">{frame.name}</p>
                            <p
                              className={`text-[11px] mt-0.5 ${
                                active ? 'text-purple-300 font-semibold' : 'text-gray-400'
                              }`}
                            >
                              {active ? 'В профиле' : frame.rarity}
                            </p>
                          </div>
                        </button>
                      );
                    })}
                  </div>
                </div>
              )}

              {appearanceModal === 'titles' && (
                <div className="mt-6 space-y-3">
                  <div className="flex items-center justify-between text-xs text-gray-400 mb-2">
                    <span className="flex items-center gap-2">
                      <span>Сейчас надет:</span>
                      {currentTitle ? <TitleBadge title={currentTitle} size="sm" /> : 'Без титула'}
                    </span>
                    <span>Собрано: {PROFILE_TITLES.length}</span>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                    {PROFILE_TITLES.map((t) => {
                      const active = custom.titleId === t.id;
                      return (
                        <button
                          key={t.id}
                          type="button"
                          onClick={() => setCustom({ ...custom, titleId: active ? '' : t.id })}
                          className={`p-4 rounded-2xl border flex items-center justify-between gap-3 transition-all ${
                            active
                              ? 'bg-purple-950/35 border-amber-300/70 shadow-[0_0_20px_rgba(230,201,168,0.2)]'
                              : 'bg-[#141520] border-white/10 hover:border-white/25'
                          }`}
                        >
                          <div className="flex flex-col items-start gap-1.5 min-w-0">
                            <TitleBadge title={t} size="md" />
                            <span className="text-[11px] text-gray-400 truncate">{t.source}</span>
                          </div>
                          {active && (
                            <span className="w-6 h-6 rounded-full bg-emerald-500/20 border border-emerald-400 text-emerald-300 flex items-center justify-center shrink-0">
                              <Check size={14} />
                            </span>
                          )}
                        </button>
                      );
                    })}
                  </div>
                </div>
              )}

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
                          className="flex items-center gap-2 px-4 py-2 rounded-xl bg-gradient-to-r from-[#caa07d] to-[#f7ece6] text-[#09090b] text-xs font-extrabold"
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
                        className="w-full bg-[#0b0d14] border border-white/15 rounded-xl px-3.5 py-2 text-xs text-ivory"
                      />
                    </div>
                  </div>

                  <div>
                    <p className="text-xs font-bold uppercase tracking-wider text-gray-400 mb-3">
                      Или выбери портрет резонатора Wuthering Waves:
                    </p>
                    <div className="grid grid-cols-4 sm:grid-cols-6 md:grid-cols-8 gap-2.5 max-h-64 overflow-y-auto p-1">
                      {CHARACTERS.map((c) => {
                        const url = IMAGES[c.id];
                        if (!url) return null;
                        const selected = custom.avatarUrl === url;
                        return (
                          <button
                            key={c.id}
                            type="button"
                            onClick={() => setCustom({ ...custom, avatarUrl: url })}
                            className={`relative rounded-xl overflow-hidden aspect-square border-2 transition-all ${
                              selected
                                ? 'border-amber-300 scale-105 shadow-lg'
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
                        className="flex items-center gap-2 px-4 py-2 rounded-xl bg-gradient-to-r from-[#caa07d] to-[#f7ece6] text-[#09090b] text-xs font-extrabold"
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
                      className="w-full bg-[#0b0d14] border border-white/15 rounded-xl px-3.5 py-2 text-xs text-ivory"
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
                                ? 'border-amber-300 shadow-lg'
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
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </>
  );
}
