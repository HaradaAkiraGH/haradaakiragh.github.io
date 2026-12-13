import { Link } from 'react-router-dom';
import { Camera, Share2, Eye, EyeOff, Palette, Settings, Sparkles, Check, Calendar, Dice5 } from 'lucide-react';
import { CHARACTERS } from '../../data/characters';
import { FramedAvatar, TitleBadge } from './ProfileBadges';

import type { ProfileModel } from './useProfile';

export function ProfileHeader({
  factualRegistrationDate,
  avatarFileInputRef,
  bannerFileInputRef,
  currentFrame,
  currentTitle,
  handleAvatarUpload,
  handleBannerUpload,
  handleShare,
  bioLines,
  profile,
  custom,
  pullChains,
  luckSummary,
  viewAsVisitor,
  setViewAsVisitor,
  setAppearanceModal,
  setSettingsModalOpen,
  copiedShare,
  isBrowserOnline,
  details,
  displayName,
}: ProfileModel) {
  return (
    <>
      <input
        ref={avatarFileInputRef}
        type="file"
        accept="image/*"
        onChange={handleAvatarUpload}
        className="hidden"
      />
      <input
        ref={bannerFileInputRef}
        type="file"
        accept="image/*"
        onChange={handleBannerUpload}
        className="hidden"
      />

      {/* ==================== ВЕРХНИЙ БЛОК: ШАПКА + ПРОФИЛЬ ==================== */}
      <div className="relative rounded-3xl overflow-hidden border border-white/10 bg-[#0b0c12] shadow-[0_25px_70px_rgba(0,0,0,0.8)]">
        <div className="relative h-64 sm:h-72 md:h-80 w-full overflow-hidden">
          {custom.bannerUrl && <img
            src={custom.bannerUrl}
            alt="Шапка профиля"
            className="w-full h-full object-cover object-center scale-[1.01] transition-transform duration-700"
            draggable={false}
          />}
          <div
            aria-hidden="true"
            className="absolute inset-0 bg-gradient-to-t from-[#0b0c12] via-[#0b0c12]/60 to-black/20"
          />
          <div
            aria-hidden="true"
            className="absolute inset-0 bg-gradient-to-r from-[#0b0c12]/80 via-transparent to-[#0b0c12]/40"
          />

          {!viewAsVisitor && (
            <div className="absolute top-4 right-4 z-20 flex items-center gap-2">
              <button
                type="button"
                onClick={() => setAppearanceModal('banner')}
                className="flex items-center gap-2 px-3.5 py-2 rounded-xl bg-black/55 hover:bg-black/75 backdrop-blur-xl border border-white/15 text-xs font-semibold text-ivory transition-all focus-ring"
              >
                <Camera size={14} className="text-accent-light" />
                <span>Изменить фон</span>
              </button>
            </div>
          )}

          {viewAsVisitor && (
            <div className="absolute top-4 right-4 z-20 flex items-center gap-2">
              <button
                type="button"
                onClick={() => setViewAsVisitor(false)}
                className="flex items-center gap-2 px-4 py-2 rounded-xl bg-purple-600/90 hover:bg-purple-500 text-white text-xs font-bold shadow-lg transition-all"
              >
                <EyeOff size={14} />
                <span>Выйти из режима просмотра</span>
              </button>
            </div>
          )}
        </div>

        <div className="relative z-10 -mt-28 sm:-mt-32 px-6 sm:px-10 pb-7">
          <div className="flex flex-col md:flex-row gap-7 items-start">
            <div className="relative group mx-auto md:mx-0">
              <FramedAvatar
                src={custom.avatarUrl}
                fallbackLetter={displayName.charAt(0) || 'R'}
                frame={currentFrame}
                size="lg"
              />
              {!viewAsVisitor && (
                <button
                  type="button"
                  onClick={() => setAppearanceModal('avatar')}
                  title="Изменить аватар или рамку"
                  className="absolute inset-0 z-30 rounded-full bg-black/60 opacity-0 group-hover:opacity-100 flex flex-col items-center justify-center gap-1 text-white text-[11px] font-bold transition-opacity"
                >
                  <Camera size={18} className="text-accent-light" />
                  <span>Аватар</span>
                </button>
              )}
            </div>

            <div className="flex-1 min-w-0 w-full text-center md:text-left">
              <div className="flex flex-col md:flex-row md:items-baseline gap-1 md:gap-3">
                <h1 className="text-3xl sm:text-4xl font-black text-white tracking-tight drop-shadow">
                  {displayName}
                </h1>
                <span className="text-sm font-medium text-gray-400">
                  {custom.username && `@${custom.username.replace(/^@/, '')}`}
                </span>
              </div>

              {/* Ряд бейджей: Титул WuWa + Коллекция из круток + Бейдж удачи + UID */}
              <div className="flex flex-wrap items-center justify-center md:justify-start gap-2.5 mt-3">
                {(currentTitle || !viewAsVisitor) && <button
                  type="button"
                  onClick={() => !viewAsVisitor && setAppearanceModal('titles')}
                  className={
                    viewAsVisitor ? 'cursor-default' : 'hover:scale-[1.03] transition-transform'
                  }
                  title={viewAsVisitor ? currentTitle?.name : 'Нажми, чтобы сменить титул'}
                >
                  {currentTitle ? <TitleBadge title={currentTitle} /> : <span className="text-sm text-accent-light">Выбрать титул</span>}
                </button>}

                <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-white/[0.06] border border-white/10 text-xs font-semibold text-gray-200">
                  <Sparkles size={12} className="text-accent-light" />
                  <span>
                    {Object.keys(pullChains).length || profile.roster.length}/{CHARACTERS.length}
                  </span>
                </span>

                {luckSummary && luckSummary.totalPulls > 0 && (
                  <Link
                    to="/pulls"
                    className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-amber-500/15 border border-amber-400/35 text-xs font-bold text-amber-200 hover:border-amber-300 transition-colors"
                    title="Статистика из Pull Tracker"
                  >
                    <Dice5 size={12} className="text-amber-300" />
                    <span>
                      Удача {luckSummary.luckGrade}
                      {luckSummary.winRate5050 !== null ? ` · 50/50: ${luckSummary.winRate5050}%` : ''}
                    </span>
                  </Link>
                )}

                <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-white/[0.06] border border-white/10 text-xs font-mono text-gray-300">
                  {details}
                </span>
              </div>

              {/* Статус онлайна + фактическая дата регистрации */}
              <div className="flex flex-wrap items-center justify-center md:justify-start gap-x-3 gap-y-1 mt-3 text-xs">
                <span
                  className={`inline-flex items-center gap-2 font-semibold ${
                    isBrowserOnline ? 'text-purple-300' : 'text-gray-400'
                  }`}
                >
                  <span
                    className={`w-2 h-2 rounded-full ${
                      isBrowserOnline
                        ? 'bg-purple-400 shadow-[0_0_10px_#c084fc]'
                        : 'bg-gray-500'
                    }`}
                  />
                  <span>{isBrowserOnline ? 'В сети' : 'Не в сети'}</span>
                </span>

                <span className="text-gray-600">•</span>

                <span className="inline-flex items-center gap-1.5 text-gray-400">
                  <Calendar size={12} className="text-gray-500" />
                  <span>На сайте с {factualRegistrationDate}</span>
                </span>
              </div>

              {bioLines.length > 0 && (
                <div className="mt-4 space-y-1 text-xs sm:text-[13px] text-gray-200/95 font-medium leading-relaxed max-w-3xl">
                  {bioLines.map((line, idx) => (
                    <p key={idx} className="truncate sm:whitespace-normal">
                      {line}
                    </p>
                  ))}
                </div>
              )}
            </div>
          </div>

          {!viewAsVisitor && (
            <div className="flex flex-wrap items-center justify-center md:justify-end gap-2.5 mt-6 pt-4 border-t border-white/[0.07]">
              <button
                type="button"
                onClick={handleShare}
                className="flex items-center gap-2 px-4 py-2 rounded-xl bg-white/[0.05] hover:bg-white/[0.1] border border-white/10 text-xs font-semibold text-gray-200 transition-all focus-ring"
              >
                {copiedShare ? (
                  <>
                    <Check size={14} className="text-emerald-400" />
                    <span className="text-emerald-300">Ссылка скопирована</span>
                  </>
                ) : (
                  <>
                    <Share2 size={14} className="text-gray-400" />
                    <span>Поделиться</span>
                  </>
                )}
              </button>

              <button
                type="button"
                onClick={() => setViewAsVisitor(true)}
                className="flex items-center gap-2 px-4 py-2 rounded-xl bg-white/[0.05] hover:bg-white/[0.1] border border-white/10 text-xs font-semibold text-gray-200 transition-all focus-ring"
              >
                <Eye size={14} className="text-gray-400" />
                <span>Как видят другие</span>
              </button>

              <button
                type="button"
                onClick={() => setAppearanceModal('frames')}
                className="flex items-center gap-2 px-4 py-2 rounded-xl bg-white/[0.05] hover:bg-white/[0.1] border border-white/10 text-xs font-semibold text-gray-200 transition-all focus-ring"
              >
                <Palette size={14} className="text-accent-light" />
                <span>Внешний вид</span>
              </button>

              <button
                type="button"
                onClick={() => setSettingsModalOpen(true)}
                className="flex items-center gap-2 px-4 py-2 rounded-xl bg-gradient-to-r from-indigo-600 to-purple-600 hover:from-indigo-500 hover:to-purple-500 text-white text-xs font-bold shadow-[0_0_20px_rgba(124,58,237,0.4)] transition-all focus-ring"
              >
                <Settings size={14} />
                <span>Настройки</span>
              </button>
            </div>
          )}
        </div>
      </div>
    </>
  );
}
