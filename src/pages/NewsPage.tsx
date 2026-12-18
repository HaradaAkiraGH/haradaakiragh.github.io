import { useEffect, useState } from 'react';
import { Archive, CalendarDays, Newspaper, Radio, Wrench } from 'lucide-react';
import { readNews } from '../utils/publications';
import { BannerCard } from '../components/editorial/BannerCard';
import { useDocumentMeta } from '../hooks/useDocumentMeta';
import '../components/characters/encyclopedia.css';
import '../components/editorial/editorial.css';

type Section = 'all' | 'posts' | 'banners' | 'patches';
const sections: Array<[Section,string]> = [['all','Всё'],['posts','Публикации'],['banners','Баннеры'],['patches','Патчи']];
export const NewsPage = () => {
  useDocumentMeta({ title:'Новости и баннеры', description:'Журнал обновлений, активные баннеры и архив.' });
  const [section, setSection] = useState<Section>('all');
  const [now, setNow] = useState(Date.now);
  const [{ banners, patches, posts }] = useState(readNews);
  useEffect(() => {
    // Переносим баннер в архив ровно на границе; секундный тик живёт лишь в активном таймере.
    const next = Math.min(...banners.map(b => Date.parse(b.dateEnd ?? '')).filter(end => end > now));
    if (!Number.isFinite(next)) return;
    const timer = window.setTimeout(() => setNow(Date.now()), Math.max(0, Math.min(2147483647,next - Date.now())));
    const refresh = () => { if (!document.hidden) setNow(Date.now()); };
    document.addEventListener('visibilitychange', refresh);
    return () => { clearTimeout(timer); document.removeEventListener('visibilitychange', refresh); };
  }, [banners, now]);
  const current = patches.find(patch => patch.current);
  const active = banners.filter(entry => Date.parse(entry.dateEnd ?? '') > now);
  const archive = banners.filter(entry => Date.parse(entry.dateEnd ?? '') <= now);

  return (
    <div className="editorial-page space-y-4 pb-8 [--warm:#efbd93] [overflow-wrap:anywhere]">
      <header className="glass-panel amber-edge p-5 sm:p-7">
        <p className="editorial-kicker"><Newspaper size={16} /> Соларис-3</p>
        <div className="flex flex-wrap items-center justify-between gap-3 mt-2">
          <h1 className="text-3xl sm:text-4xl font-bold tracking-tight">Новости и баннеры</h1>
          {current && <button type="button" className="ui-secondary focus-ring text-xs min-h-9 px-4" onClick={() => setSection('patches')}>{current.title}</button>}
        </div>
        <div className="editorial-rule mt-4" aria-label="Разделы новостей">{sections.map(([key,label]) =>
          <button type="button" className="focus-ring" key={key} aria-pressed={section === key} onClick={() => setSection(key)}>{label}</button>)}</div>
      </header>

      {(section === 'all' || section === 'posts') && (
        <section className="glass-panel p-4 sm:p-6 space-y-4">
          <h2 className="font-bold text-lg">Публикации</h2>
          <div className="grid md:grid-cols-2 gap-3">
          {posts.map((post,i) => (
            <article key={post.id} className={'editorial-card space-y-2 ' + (i === 0 ? 'editorial-feature md:col-span-2' : '')}>
              <p className="editorial-kicker"><CalendarDays size={13}/>{post.category} · {post.date}</p>
              <h3 className="font-bold text-ivory">{post.title}</h3>
              <p className="text-sm whitespace-pre-wrap text-gray-200 leading-relaxed">{post.summary}</p>
            </article>
          ))}</div>
          {!posts.length && <p className="text-sm text-gray-300">Публикаций пока нет.</p>}
        </section>
      )}

      {(section === 'all' || section === 'banners') && [
        { title: 'Активные баннеры', items: active, Icon: Radio, empty: 'Сейчас нет активных баннеров.' },
        { title: 'Архив баннеров', items: archive, Icon: Archive, empty: 'Архив пока пуст.' },
      ].map(({ title, items, Icon, empty }) => (
        <section key={title} className="glass-panel p-4 sm:p-6 space-y-3">
          <h2 className="flex items-center gap-2.5 font-bold text-lg">
            <Icon size={18} className="text-[#efbd93]" /> {title}
          </h2>
          {items.length > 0 ? (
            <div className={items.length === 3 ? 'grid md:grid-cols-2 xl:grid-cols-3 gap-3' : items.length === 1 ? 'grid gap-3' : 'grid lg:grid-cols-2 gap-3'}>
              {items.map(banner => <BannerCard key={banner.id} banner={banner} ended={Icon === Archive} />)}
            </div>
          ) : <p className="text-sm text-gray-300">{empty}</p>}
        </section>
      ))}

      {(section === 'all' || section === 'patches') && <section id="patches"  className="glass-panel p-4 sm:p-6 space-y-3 scroll-mt-5">
        <h2 className="flex items-center gap-2.5 text-lg font-bold">
          <Wrench size={18} className="text-[#efbd93]" /> Патчи
        </h2>
        {patches.map(patch => (
          <article key={patch.id} className="rounded-2xl bg-white/[.035] border border-white/10 p-4">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <h3 className="font-bold">{patch.title}</h3>
              <span className={`rounded-full px-3 py-1 text-xs font-semibold ${patch.current ? 'bg-ivory text-bg' : 'liquid-pill text-gray-300'}`}>
                {patch.current ? 'Версия базы сайта' : 'Архив'}
              </span>
            </div>
            <ul className="mt-3 grid md:grid-cols-3 gap-2">
              {patch.highlights.map(hint => (
                <li key={hint} className="text-sm text-gray-300 border-l border-accent/50 pl-3">{hint}</li>
              ))}
            </ul>
          </article>
        ))}
      </section>}
    </div>
  );
};
