import { useState } from 'react';
import { ProgressRing } from '../ui/ProgressRing';
import { Link } from 'react-router-dom';
import { Camera, Share2, Eye, EyeOff, Palette, Settings, Sparkles, Check, Calendar } from 'lucide-react';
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
  mapPercent,
  viewAsVisitor,
  setViewAsVisitor,
  setAppearanceModal,
  setSettingsModalOpen,
  copiedShare, shareFallback,
  isBrowserOnline,
  details,
  displayName,
}: ProfileModel) {
  const [failedBanner, setFailedBanner] = useState<string>();
  const hasBanner = custom.bannerUrl && custom.bannerUrl !== failedBanner;

  return (
    <>
      <input
        ref={avatarFileInputRef}
        type="file"
        accept="image/*"
        onChange={handleAvatarUpload}
        hidden
      />
      <input
        ref={bannerFileInputRef}
        type="file"
        accept="image/*"
        onChange={handleBannerUpload}
        hidden
      />

      <header className="glass-panel amber-edge overflow-hidden">
        {hasBanner && (
          <img
            src={custom.bannerUrl}
            alt="Шапка профиля"
            onError={() => setFailedBanner(custom.bannerUrl)}
            className="h-36 w-full object-cover sm:h-52 [mask-image:linear-gradient(black_50%,transparent_95%)]"
            draggable={false}
          />
        )}
        <div className={`relative px-4 sm:px-7 pb-5 ${hasBanner ? '-mt-8' : 'pt-6'}`}>
          <div className="grid grid-cols-[auto_1fr] gap-x-4 gap-y-3 lg:flex lg:gap-5 items-center">
            <div className="relative group shrink-0">
              <FramedAvatar
                src={custom.avatarUrl}
                fallbackLetter={displayName.charAt(0) || 'R'}
                frame={currentFrame}
                size="md"
              />
              {!viewAsVisitor && (
                <button
                  type="button"
                  onClick={() => setAppearanceModal('avatar')}
                  title="Изменить аватар или рамку"
                  className="absolute inset-0 z-30 rounded-full bg-black/60 opacity-0 group-hover:opacity-100 focus-visible:opacity-100 flex flex-col items-center justify-center gap-1 text-white text-[11px] font-bold transition-opacity"
                >
                  <Camera size={18} className="text-accent-light" />
                  <span>Аватар</span>
                </button>
              )}
            </div>

            <div className="contents lg:block flex-1 min-w-0 [overflow-wrap:anywhere]">
              <div className="flex flex-col lg:flex-row flex-wrap lg:items-baseline gap-1 lg:gap-3">
                <h1 className="text-3xl sm:text-4xl font-bold text-white tracking-tight drop-shadow">
                  {displayName}
                </h1>
                <span className="text-sm font-medium text-gray-300 empty:hidden">
                  {custom.username && `@${custom.username.replace(/^@/, '')}`}
                </span>
              </div>

              {/* Ряд бейджей: Титул WuWa + Коллекция из круток + UID */}
              <div className="col-span-full flex flex-wrap items-center gap-2.5 lg:mt-3">
                {(currentTitle || !viewAsVisitor) && <button
                  type="button"
                  onClick={() => !viewAsVisitor && setAppearanceModal('titles')}
                  className={
                    viewAsVisitor ? 'cursor-default' : 'hover:scale-[1.03] transition-transform'
                  }
                  title={viewAsVisitor ? currentTitle?.name : 'Нажми, чтобы сменить титул'}
                >
                  {currentTitle ? <TitleBadge title={currentTitle} /> : <span className="text-xs text-[#efbd93]">Выбрать титул</span>}
                </button>}

                <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-white/[0.06] border border-white/10 text-xs font-semibold text-gray-200">
                  <Sparkles size={12} className="text-accent-light" />
                  <span>
                    {Object.keys(pullChains).length || profile.roster.length}/{CHARACTERS.length}
                  </span>
                </span>

                <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-white/[0.06] border border-white/10 text-xs font-mono text-gray-300">
                  {details}
                </span>
              </div>

              {/* Статус онлайна + фактическая дата регистрации */}
              <div className="col-span-full flex flex-wrap items-center gap-x-3 gap-y-1 lg:mt-3 text-xs">
                <span
                  className={`inline-flex items-center gap-2 font-semibold ${
                    isBrowserOnline ? 'text-emerald-300' : 'text-gray-300'
                  }`}
                >
                  <span
                    className={`w-2 h-2 rounded-full ${
                      isBrowserOnline
                        ? 'bg-emerald-300'
                        : 'bg-gray-500'
                    }`}
                  />
                  <span>{isBrowserOnline ? 'В сети' : 'Не в сети'}</span>
                </span>

                <span className="hidden lg:inline text-gray-600">•</span>

                <span className="inline-flex items-center gap-1.5 text-gray-300">
                  <Calendar size={12} className="text-gray-300" />
                  <span>{factualRegistrationDate}</span>
                </span>
              </div>

              {bioLines.length > 0 && (
                <div className="col-span-full lg:mt-4 space-y-1 text-xs sm:text-[13px] text-gray-200/95 font-medium leading-relaxed max-w-3xl">
                  {bioLines.map((line, idx) => (
                    <p key={idx} className="break-words">
                      {line}
                    </p>
                  ))}
                </div>
              )}
            </div>
            <div className="col-span-full flex justify-evenly gap-7 text-xs font-medium text-gray-200">
              <Link to="/map" className="grid justify-items-center gap-1 focus-ring [--meter-color:#efb47e]">
                <ProgressRing percent={mapPercent} />
                Карта мира
              </Link>
              <Link to="/pulls" className="grid justify-items-center gap-1 focus-ring" title={luckSummary ? `Ранг удачи ${luckSummary.luckGrade}` : undefined}>
                <ProgressRing percent={luckSummary?.winRate5050} fallback={luckSummary?.luckGrade} />
                Удача 50/50
              </Link>
            </div>
          </div>

          {shareFallback && <label className="mt-4 block text-xs text-gray-300">
            Браузер не разрешил копирование. Выдели и скопируй текст визитки:
            <textarea readOnly value={shareFallback} onFocus={(event) => event.currentTarget.select()} className="ui-input mt-2 w-full" />
          </label>}
          {viewAsVisitor ? (
            <button type="button" className="ui-secondary focus-ring mt-5 w-full" onClick={() => setViewAsVisitor(false)}>
              <EyeOff size={15} /> Выйти из режима просмотра
            </button>
          ) : (
            <div className="grid grid-cols-2 sm:flex sm:flex-wrap sm:justify-end gap-2 mt-5 pt-4 border-t border-white/10">
              <button type="button" onClick={() => setAppearanceModal('banner')} className="ui-secondary text-xs px-2.5 focus-ring sm:mr-auto">
                <Camera size={14} /> Изменить фон
              </button>
              <button
                type="button"
                onClick={handleShare}
                title="Скопировать текст визитки без UID, почты и личных заметок"
                className="ui-secondary text-xs px-2.5 focus-ring"
              >
                {copiedShare ? (
                  <>
                    <Check size={14} className="text-emerald-400" />
                    <span className="text-emerald-300">Скопировано</span>
                  </>
                ) : (
                  <>
                    <Share2 size={14} className="text-gray-300" />
                    <span>Скопировать визитку</span>
                  </>
                )}
              </button>

              <button
                type="button"
                onClick={() => setViewAsVisitor(true)}
                className="ui-secondary text-xs px-2.5 focus-ring"
              >
                <Eye size={14} className="text-gray-300" />
                <span>Как видят другие</span>
              </button>

              <button
                type="button"
                onClick={() => setAppearanceModal('frames')}
                className="ui-secondary text-xs px-2.5 focus-ring"
              >
                <Palette size={14} className="text-accent-light" />
                <span>Внешний вид</span>
              </button>

              <button
                type="button"
                onClick={() => setSettingsModalOpen(true)}
                className="ui-primary text-xs px-4 focus-ring col-span-2"
              >
                <Settings size={14} />
                <span>Настройки</span>
              </button>
            </div>
          )}
        </div>
      </header>
    </>
  );
}
