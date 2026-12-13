import { useState } from 'react';
import { ArrowUpRight, BookOpen, Clock, Newspaper, ShieldCheck } from 'lucide-react';
import { Link } from 'react-router-dom';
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

const secondaryLink = 'home-glass-control focus-ring inline-flex min-h-11 items-center justify-center gap-2 rounded-lg border border-white/10 bg-white/[0.03] px-2 text-sm font-semibold text-[#f3e8df] transition-colors hover:border-[#caa07d]/55';

export function ProfileOverviewCard({ characterCount, luck, mapPercent, isAdmin, nickname }: Props) {
  const [profile] = useLocalStorage('ww_profile', DEFAULT_PLAYER_PROFILE);
  const [{ avatarUrl, bannerUrl }] = useState(readCustomization);
  const { displayName, details } = profileIdentity(profile, nickname);
  const reset = dailyResetParts(useNow());
  const luckValue = luck?.winRate5050 != null ? `${luck.winRate5050}%` : luck?.luckGrade || '—';
  const stats = [
    { label: 'База героев', value: characterCount, to: '/characters' },
    { label: 'Удача 50/50', value: luckValue, to: '/pulls' },
    { label: 'Карта мира', value: `${mapPercent}%`, to: '/map' },
  ];

  return (
    <section aria-labelledby="home-profile-heading" className="glass-panel home-glass-panel home-glass-profile isolate flex min-w-0 flex-col overflow-hidden p-5 xl:p-6">
      <div aria-hidden="true" className="pointer-events-none absolute inset-x-0 top-0 -z-10 h-40 overflow-hidden bg-[radial-gradient(ellipse_at_top_right,#6c493d70,transparent_72%)]">
        {bannerUrl && (
          <img src={bannerUrl} alt="" className="h-full w-full object-cover opacity-35 [mask-image:linear-gradient(black,transparent)]" />
        )}
      </div>

      <h2 id="home-profile-heading" className="home-glass-label text-xs font-semibold uppercase tracking-[0.18em]">
        Профиль игрока
      </h2>
      <Link to="/profile" className="focus-ring group mt-4 flex min-w-0 items-center gap-3 rounded-xl">
        <div className="relative shrink-0">
          {avatarUrl ? <img src={avatarUrl} alt="" className="h-14 w-14 rounded-xl border border-[#caa07d]/55 object-cover object-top" /> : <span className="grid h-14 w-14 place-items-center rounded-xl bg-accent/15 text-2xl">{displayName[0]}</span>}
          <span title="В сети" className="absolute -bottom-0.5 -right-0.5 h-3 w-3 rounded-full border-2 border-[#101117] bg-[#a5bd9d]" />
        </div>
        <div className="min-w-0 flex-1">
          <p className="truncate text-lg font-bold leading-tight text-[#fcf4ec] group-hover:text-[#e8bd98]">{displayName}</p>
          <p className="mt-1 text-xs tabular-nums text-gray-300">{details}</p>
          <p className="mt-1 text-xs font-medium text-[#d9ae8e]">Доставщик солнца</p>
        </div>
        <ArrowUpRight size={16} aria-hidden="true" className="home-glass-arrow shrink-0 text-[#ecd2ba]" />
      </Link>

      <dl className="mt-4 divide-y divide-white/10 border-y border-white/10">
        {stats.map(({ label, value, to }) => (
          <div key={to} className="grid grid-cols-[1fr_auto] items-center gap-2 px-1 text-sm">
            <dt><Link to={to} className="focus-ring inline-flex min-h-10 items-center rounded text-gray-300 hover:text-[#e8bd98]">{label}</Link></dt>
            <dd className="font-semibold tabular-nums text-[#fcf4ec]">{value}</dd>
          </div>
        ))}
      </dl>

      <div className="mt-4 flex flex-wrap items-center justify-between gap-x-2 gap-y-1 rounded-lg border border-[#caa07d]/20 bg-[#caa07d]/[0.06] px-3 py-2.5">
        <span className="flex items-center gap-2 text-xs font-medium text-gray-200">
          <Clock size={14} aria-hidden="true" className="text-[#caa07d]" />
          Ежедневный сброс
        </span>
        <span className="font-mono text-sm font-semibold tabular-nums text-[#e8bd98]">{reset.h}:{reset.m}:{reset.s}</span>
      </div>

      <div className="mt-auto grid grid-cols-2 gap-2 pt-4">
        <Link to="/guides" className={secondaryLink}><BookOpen size={15} aria-hidden="true" /> Гайды</Link>
        <Link to="/news" className={secondaryLink}><Newspaper size={15} aria-hidden="true" /> Новости</Link>
        {isAdmin && (
          <Link to="/admin" className={`${secondaryLink} col-span-2 text-[#e8bd98]`}><ShieldCheck size={15} aria-hidden="true" /> Админ</Link>
        )}
      </div>
    </section>
  );
}
