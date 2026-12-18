import { Modal, ModalPanel } from '../ui/Modal';
import { AppearanceMediaOptions } from './AppearanceMediaOptions';
import { Check, X } from 'lucide-react';
import { AVATAR_FRAMES, PROFILE_TITLES } from './presets';
import { FramedAvatar, TitleBadge } from './ProfileBadges';

import type { ProfileModel } from './useProfile';

export function AppearanceDialog(model: ProfileModel) {
  const { setCustom, currentFrame, currentTitle, custom, appearanceModal, setAppearanceModal, displayName, appearanceError } = model;
  return (
    <>
      {/* ==================== МОДАЛКА «ВНЕШНИЙ ВИД» ==================== */}
      {appearanceModal && (
        <Modal label="Внешний вид профиля" onClose={() => setAppearanceModal(null)}
          className="z-[100] bg-black/80 backdrop-blur-md flex items-center justify-center p-4">
            <ModalPanel
              className="w-full max-w-4xl max-h-[88vh] overflow-y-auto rounded-3xl bg-bg-secondary border border-white/15 shadow-[0_25px_90px_rgba(0,0,0,0.9)] p-4 sm:p-7"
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
                      className={`px-3 py-2 rounded-full text-xs sm:text-sm font-bold transition-all ${
                        appearanceModal === t.id
                          ? 'bg-ivory text-bg'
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
                  aria-label="Закрыть" className="p-2 rounded-full bg-white/5 text-gray-300 hover:text-white"
                >
                  <X size={18} />
                </button>
              </div>

              <div aria-label="Предпросмотр профиля" className="relative isolate mt-4 flex min-w-0 items-center gap-5 overflow-hidden rounded-2xl border border-white/10 bg-bg p-5">
                {custom.bannerUrl && <img src={custom.bannerUrl} alt="" className="absolute inset-0 -z-10 h-full w-full object-cover opacity-35" />}
                <FramedAvatar src={custom.avatarUrl} fallbackLetter={displayName.charAt(0) || 'Р'} frame={currentFrame} size="md" />
                <div className="min-w-0"><span className="ui-label">Предпросмотр</span><p className="text-xl font-bold text-ivory break-words">{displayName}</p>
                  {currentTitle && <TitleBadge title={currentTitle} size="sm" />}</div>
              </div>
              {appearanceError && <p role="alert" className="mt-2 text-sm text-rose-300">{appearanceError}</p>}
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
                              ? 'border-accent ring-2 ring-accent/40'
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
                              <span className="absolute top-2.5 right-2.5 w-6 h-6 rounded-full bg-ivory text-bg flex items-center justify-center shadow">
                                <Check size={14} />
                              </span>
                            )}
                          </div>
                          <div
                            className={`p-3 ${
                              active ? 'bg-accent/10' : 'bg-[#141520]'
                            } border-t border-white/5`}
                          >
                            <p className="font-bold text-xs text-white truncate">{frame.name}</p>
                            <p
                              className={`text-[11px] mt-0.5 ${
                                active ? 'text-orange-200 font-semibold' : 'text-gray-400'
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
                              ? 'bg-accent/10 border-accent/70 shadow-[0_0_20px_rgba(230,201,168,0.2)]'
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

              <AppearanceMediaOptions {...model} />
            </ModalPanel>
          </Modal>
        )}
    </>
  );
}
