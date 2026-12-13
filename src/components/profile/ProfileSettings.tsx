import { motion, AnimatePresence } from 'framer-motion';
import { X } from 'lucide-react';

import type { ProfileModel } from './useProfile';

export function ProfileSettings({
  setCustom,
  syncUidToServer,
  profile,
  setProfile,
  custom,
  settingsModalOpen,
  setSettingsModalOpen,
  displayName,
}: ProfileModel) {
  return (
    <>
      {/* ==================== МОДАЛКА «НАСТРОЙКИ» ==================== */}
      <AnimatePresence>
        {settingsModalOpen && (
          <div
            className="fixed inset-0 z-[100] bg-black/80 backdrop-blur-md flex items-center justify-center p-4"
            onClick={() => setSettingsModalOpen(false)}
          >
            <motion.div
              initial={{ opacity: 0, scale: 0.95, y: 12 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.95, y: 12 }}
              transition={{ duration: 0.2 }}
              onClick={(e) => e.stopPropagation()}
              className="w-full max-w-2xl max-h-[88vh] overflow-y-auto rounded-3xl bg-[#0e0f17] border border-white/15 shadow-[0_25px_90px_rgba(0,0,0,0.9)] p-6 sm:p-8 space-y-5"
            >
              <div className="flex items-center justify-between pb-4 border-b border-white/10">
                <h3 className="text-lg font-extrabold text-white">Настройки профиля</h3>
                <button
                  type="button"
                  onClick={() => setSettingsModalOpen(false)}
                  className="p-2 rounded-xl bg-white/5 text-gray-400 hover:text-white"
                >
                  <X size={18} />
                </button>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <label className="block">
                  <span className="block text-xs font-bold text-gray-300 mb-1.5">Никнейм</span>
                  <input
                    type="text"
                    value={displayName}
                    onChange={(e) => setProfile({ ...profile, nickname: e.target.value })}
                    className="w-full bg-[#090a0f] border border-white/15 rounded-xl px-3.5 py-2.5 text-sm text-white"
                  />
                </label>

                <label className="block">
                  <span className="block text-xs font-bold text-gray-300 mb-1.5">
                    Юзернейм (@username)
                  </span>
                  <input
                    type="text"
                    value={custom.username}
                    onChange={(e) =>
                      setCustom({ ...custom, username: e.target.value.replace(/^@/, '') })
                    }
                    className="w-full bg-[#090a0f] border border-white/15 rounded-xl px-3.5 py-2.5 text-sm text-white"
                  />
                </label>

                <label className="block">
                  <span className="block text-xs font-bold text-gray-300 mb-1.5">Игровой UID</span>
                  <input
                    type="text"
                    value={profile.uid}
                    onChange={(e) => {
                      setProfile({ ...profile, uid: e.target.value });
                      syncUidToServer(e.target.value);
                    }}
                    className="w-full bg-[#090a0f] border border-white/15 rounded-xl px-3.5 py-2.5 text-sm text-white font-mono"
                  />
                </label>

                <label className="block">
                  <span className="block text-xs font-bold text-gray-300 mb-1.5">Union Level</span>
                  <input
                    type="number"
                    min={1}
                    max={80}
                    value={profile.unionLevel || ''}
                    onChange={(e) =>
                      setProfile({ ...profile, unionLevel: Number(e.target.value) })
                    }
                    className="w-full bg-[#090a0f] border border-white/15 rounded-xl px-3.5 py-2.5 text-sm text-white"
                  />
                </label>

                <label className="block sm:col-span-2">
                  <span className="block text-xs font-bold text-gray-300 mb-1.5">
                    Часов в Соларис-3
                  </span>
                  <input
                    type="number"
                    min={0}
                    value={custom.hoursSpent}
                    onChange={(e) =>
                      setCustom({ ...custom, hoursSpent: Number(e.target.value) })
                    }
                    className="w-full bg-[#090a0f] border border-white/15 rounded-xl px-3.5 py-2.5 text-sm text-white"
                  />
                </label>
              </div>

              <label className="block">
                <span className="block text-xs font-bold text-gray-300 mb-1.5">
                  Описание профиля (поддерживает несколько строк, ссылки и теги)
                </span>
                <textarea
                  rows={5}
                  value={custom.bio}
                  onChange={(e) => setCustom({ ...custom, bio: e.target.value })}
                  className="w-full bg-[#090a0f] border border-white/15 rounded-xl px-3.5 py-2.5 text-xs sm:text-sm text-white font-mono leading-relaxed"
                />
              </label>

              <div className="flex justify-end pt-2">
                <button
                  type="button"
                  onClick={() => setSettingsModalOpen(false)}
                  className="px-6 py-2.5 rounded-xl bg-gradient-to-r from-[#caa07d] to-[#f7ece6] text-[#09090b] font-extrabold text-xs sm:text-sm"
                >
                  Готово
                </button>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </>
  );
}
