import { useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowUpRight, BookOpen, Clock3, Newspaper, ShieldCheck, Users } from 'lucide-react';
import { PROFILE_TITLES } from '../profile/presets';
import { ProgressRing } from '../ui/ProgressRing';
import { useLocalStorage } from '../../hooks/useLocalStorage';
import { dailyResetParts, useNow } from '../../utils/countdown';
import type { LuckSummaryCache } from '../../utils/pullMatch';
import { DEFAULT_PLAYER_PROFILE, readCustomization, profileIdentity } from '../../utils/profileOverview';

interface Props {
  characterCount: number;
  luck: LuckSummaryCache | null;
  mapPercent: number;
  isAdmin: boolean;
  nickname?: string;
}

// Тикает только текст таймера, а не оба кольца, шапка и все ссылки каждую секунду.
function ResetClock() {
  const reset = dailyResetParts(useNow());
  return <strong className="reset-clock">{reset.h}:{reset.m}:{reset.s}</strong>;
}

export function ProfileOverviewCard({ characterCount, luck, mapPercent, isAdmin, nickname }: Props) {
  const [profile] = useLocalStorage('ww_profile', DEFAULT_PLAYER_PROFILE);
  const [{ avatarUrl, bannerUrl, titleId }] = useState(readCustomization);
  const { displayName, details } = profileIdentity(profile, nickname);

  const title = PROFILE_TITLES.find((item) => item.id === titleId)?.name;

  return (
    <section aria-labelledby="home-profile-heading" className="home-panel home-profile"
      data-empty={!profile.uid && !profile.unionLevel && !avatarUrl && !bannerUrl && !title && !luck && !mapPercent}>
      {bannerUrl && (
        <img src={bannerUrl} alt="" className="pointer-events-none absolute inset-x-0 top-0 -z-10 h-40 w-full object-cover opacity-30 [mask-image:linear-gradient(black,transparent)]" />
      )}
      <div className="flex min-h-7 items-center justify-between gap-2">
        <h2 id="home-profile-heading" className="home-kicker">Профиль игрока</h2>
        {isAdmin && (
          <Link to="/admin" className="profile-admin focus-ring">
            <ShieldCheck size={13} aria-hidden="true" /> Админ
          </Link>
        )}
      </div>

      <Link to="/profile" className="profile-identity focus-ring">
        <div className="relative shrink-0">
          <div className="profile-avatar">
            {avatarUrl ? <img src={avatarUrl} alt="" className="size-full object-cover object-top" /> : displayName[0]}
          </div>
          <span title="В сети" className="absolute bottom-0.5 right-0.5 size-3 rounded-full border-2 border-bg-secondary bg-[#91d8ac]" />
        </div>
        <div className="min-w-0 flex-1">
          <p className="truncate font-heading text-[22px] font-bold leading-tight tracking-tight">{displayName}</p>
          <p className="mt-1 font-mono text-[11px] leading-relaxed text-gray-300 break-words">{details}</p>
          {title && <p className="mt-1 truncate text-xs text-accent-light">{title}</p>}
        </div>
        <ArrowUpRight size={18} aria-hidden="true" className="text-gray-300" />
      </Link>

      <div className="profile-metrics">
        <Link to="/map" className="profile-metric focus-ring">
          <ProgressRing percent={mapPercent} />
          Карта мира
        </Link>
        <Link to="/pulls" className="profile-metric focus-ring">
          <ProgressRing percent={luck?.winRate5050} fallback={luck?.luckGrade} />
          Удача 50/50
        </Link>
      </div>

      <div className="profile-facts">
        <Link to="/characters" className="focus-ring">
          <Users size={16} aria-hidden="true" /> База героев <strong>{characterCount}</strong>
        </Link>
        <div>
          <Clock3 size={16} aria-hidden="true" /> Ежедневный сброс
          <ResetClock />
        </div>
      </div>

      <div className="grid grid-cols-2 gap-2.5">
        <Link to="/guides" className="ui-secondary focus-ring"><BookOpen size={15} aria-hidden="true" /> Гайды</Link>
        <Link to="/news" className="ui-secondary focus-ring"><Newspaper size={15} aria-hidden="true" /> Новости</Link>
      </div>
    </section>
  );
}
