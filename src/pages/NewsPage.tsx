import { useState } from 'react';
import { Link } from 'react-router-dom';
import { Archive, CalendarDays, Clock, Newspaper, Radio, Wrench } from 'lucide-react';
import { readNews } from '../utils/publications';
import { countdownParts, useNow } from '../utils/countdown';
import { getCharacterById } from '../data/characters';
import type { NewsItem } from '../data/news';
import { ImagePlaceholder } from '../components/ui/ImagePlaceholder';
import '../components/characters/encyclopedia.css';

function BannerCard({ banner, now }: { banner: NewsItem; now: number }) {
  const end = new Date(banner.dateEnd!);
  const { d, h, m, s, ended } = countdownParts(end.getTime() - now);
  const characters = banner.characters?.map(getCharacterById);

  return (
    <article className="relative overflow-hidden rounded-2xl border border-white/10 bg-white/[.035] p-4 sm:p-5 flex flex-col">
      {characters?.[0] && (
        <ImagePlaceholder
          id={characters[0].id}
          initials={characters[0].name.slice(0, 2)}
          element={characters[0].element}
          variant="card"
          className="absolute right-0 top-0 h-32 w-32 sm:h-36 sm:w-36 opacity-85 [mask-image:radial-gradient(ellipse_at_75%_25%,black_22%,transparent_73%)]"
        />
      )}
      <div className="relative flex flex-col flex-1">
        <h3 className="text-xl font-bold tracking-tight pr-20">{banner.title}</h3>
        <p className="text-sm text-gray-200 mt-1 min-h-12 pr-24">{banner.subtitle}</p>
        <div className="mt-4 relative flex flex-wrap items-center gap-2 text-xs text-gray-200">
          {ended ? <CalendarDays size={15} /> : <Clock size={15} />}
          {ended ? 'Завершён' : 'До окончания'}
          <time dateTime={banner.dateEnd} className="font-semibold text-[#efbd93]">
            {ended ? end.toLocaleDateString('ru-RU', { day: 'numeric', month: 'long', year: 'numeric' }) : `${d}д ${h}:${m}:${s}`}
          </time>
        </div>
        <ul className="mt-4 pt-3 border-t border-white/10 space-y-1.5 list-disc pl-4 marker:text-accent">
          {banner.highlights.map(hint => <li key={hint} className="text-sm text-gray-300">{hint}</li>)}
        </ul>
        <div className="flex flex-wrap gap-2 mt-auto pt-4">
          {characters?.map(c => c && (
            <Link key={c.id} to={`/characters/${c.id}`} className="filter-pill focus-ring">
              <ImagePlaceholder id={c.id} initials={c.name.slice(0, 2)} element={c.element} variant="icon" className="rounded-full" />
              {c.name}
            </Link>
          ))}
        </div>
      </div>
    </article>
  );
}

export const NewsPage = () => {
  const now = useNow();
  const [{ banners, patches, posts }] = useState(readNews);
  const current = patches.find(patch => patch.current);
  const active = banners.filter(entry => Date.parse(entry.dateEnd ?? '') > now);
  const archive = banners.filter(entry => Date.parse(entry.dateEnd ?? '') <= now);

  return (
    <div className="space-y-4 pb-8 [--warm:#efbd93] [overflow-wrap:anywhere]">
      <header className="glass-panel amber-edge p-5 sm:p-7">
        <p className="archive-eyebrow"><Newspaper size={16} /> Соларис-3</p>
        <div className="flex flex-wrap items-center justify-between gap-3 mt-2">
          <h1 className="text-3xl sm:text-4xl font-bold tracking-tight">Новости и баннеры</h1>
          {current && <a className="ui-primary focus-ring text-xs min-h-9 px-4" href="#patches">{current.title}</a>}
        </div>
      </header>

      {posts.length > 0 && (
        <section className="glass-panel p-4 sm:p-6 space-y-4">
          <h2 className="font-bold text-lg">Публикации</h2>
          {posts.map(post => (
            <article key={post.id} className="rounded-2xl border border-white/10 bg-white/[.035] p-4 space-y-2">
              <p className="text-xs text-[#efbd93]">{post.category} · {post.date}</p>
              <h3 className="font-bold text-ivory">{post.title}</h3>
              <p className="text-sm whitespace-pre-wrap text-gray-200 leading-relaxed">{post.summary}</p>
            </article>
          ))}
        </section>
      )}

      {[
        { title: 'Активные баннеры', items: active, Icon: Radio, empty: 'Сейчас нет активных баннеров.' },
        { title: 'Архив баннеров', items: archive, Icon: Archive, empty: 'Архив пока пуст.' },
      ].map(({ title, items, Icon, empty }) => (
        <section key={title} className="glass-panel p-4 sm:p-6 space-y-3">
          <h2 className="flex items-center gap-2.5 font-bold text-lg">
            <Icon size={18} className="text-[#efbd93]" /> {title}
          </h2>
          {items.length > 0 ? (
            <div className={items.length === 3 ? 'grid md:grid-cols-2 xl:grid-cols-3 gap-3' : items.length === 1 ? 'grid gap-3' : 'grid lg:grid-cols-2 gap-3'}>
              {items.map(banner => <BannerCard key={banner.id} banner={banner} now={now} />)}
            </div>
          ) : <p className="text-sm text-gray-300">{empty}</p>}
        </section>
      ))}

      <section id="patches" className="glass-panel p-4 sm:p-6 space-y-3 scroll-mt-5">
        <h2 className="flex items-center gap-2.5 text-lg font-bold">
          <Wrench size={18} className="text-[#efbd93]" /> Патчи
        </h2>
        {patches.map(patch => (
          <article key={patch.id} className="rounded-2xl bg-white/[.035] border border-white/10 p-4">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <h3 className="font-bold">{patch.title}</h3>
              <span className={`rounded-full px-3 py-1 text-xs font-semibold ${patch.current ? 'bg-ivory text-bg' : 'liquid-pill text-gray-300'}`}>
                {patch.current ? 'Актуальный патч' : 'Архив'}
              </span>
            </div>
            <ul className="mt-3 grid md:grid-cols-3 gap-2">
              {patch.highlights.map(hint => (
                <li key={hint} className="text-sm text-gray-300 border-l border-accent/50 pl-3">{hint}</li>
              ))}
            </ul>
          </article>
        ))}
      </section>
    </div>
  );
};
