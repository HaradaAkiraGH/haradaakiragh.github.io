import { useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { ArrowLeft, ArrowUpRight, BookOpen, Lightbulb, Search } from 'lucide-react';
import { PageHeader } from '../components/ui/PageHeader';
import { readGuides } from '../utils/publications';
import { useDocumentMeta } from '../hooks/useDocumentMeta';
import '../components/editorial/editorial.css';

export const GuidesPage = () => {
  const [guides] = useState(readGuides);
  const [params, setParams] = useSearchParams();
  const id = params.get('article');
  const guide = guides.find(g => g.id === id);
  const query = params.get('q') ?? '';
  const tag = params.get('tag') ?? '';
  const setParam = (key: string, value: string) => {
    const next = new URLSearchParams(params);
    if (value) next.set(key, value); else next.delete(key);
    setParams(next, { replace: true });
  };
  const path = (article?: string) => {
    const next = new URLSearchParams(params);
    if (article) next.set('article', article); else next.delete('article');
    return { pathname:'/guides', search: next.toString() };
  };
  const relevant = guides.filter(g => (!tag || g.tag === tag) && [g.title,g.tag,g.intro]
    .some(field => field.toLocaleLowerCase('ru').includes(query.trim().toLocaleLowerCase('ru'))));
  const tags = [...new Set(guides.map(g => g.tag))];
  useDocumentMeta({ title: guide?.title ?? 'Гайды', description: guide?.intro ?? 'Справочник по механикам Wuthering Waves' });

  if (guide) return <article className="editorial-page mx-auto max-w-3xl space-y-5 pb-8">
    <Link to={path()} className="ui-secondary focus-ring text-sm"><ArrowLeft size={16}/> Все гайды</Link>
    <header className="glass-panel p-5 sm:p-8"><p className="editorial-kicker"><BookOpen size={15}/>{guide.tag}</p>
      <h1 className="mt-3 text-3xl sm:text-4xl font-bold text-ivory leading-tight break-words">{guide.title}</h1>
      <p className="editorial-copy mt-4">{guide.intro}</p></header>
    {guide.sections.length > 1 && <nav aria-label="Содержание гайда" className="editorial-card">
      <h2 className="font-semibold mb-2">Содержание</h2><ol className="space-y-1 list-decimal pl-5 text-sm text-gray-300">
      {guide.sections.map((s,i) => <li key={i}><a className="focus-ring hover:underline" href={'#guide-part-' + i}>{s.heading}</a></li>)}</ol></nav>}
    {guide.sections.map((s,i) => <section id={'guide-part-' + i} key={i} className="editorial-card scroll-mt-20">
      <h2 className="mb-3 text-xl font-bold text-ivory">{s.heading}</h2><p className="editorial-copy">{s.body}</p></section>)}
    {guide.tips.length > 0 && <aside className="editorial-card editorial-feature"><h2 className="flex items-center gap-2 font-semibold text-ivory mb-3"><Lightbulb size={18}/> Советы</h2>
      <ul className="space-y-2 list-disc pl-5 text-gray-200">{guide.tips.map((t,i) => <li key={i}>{t}</li>)}</ul></aside>}
  </article>;

  return <div className="editorial-page space-y-5 pb-8">
    <header className="glass-panel p-5 sm:p-7 space-y-3"><p className="editorial-kicker"><BookOpen size={15}/> Полевой справочник</p>
      <PageHeader title="Гайды" description="Найдите механику, которую хотите освоить" />
      {id && <p role="status" className="text-sm text-gray-300">Статья не найдена. Выберите другой гайд.</p>}
      <label className="flex gap-2 items-center rounded-xl border border-glass-border bg-bg-secondary px-3 py-2 max-w-lg">
        <Search size={16} aria-hidden="true"/><input className="min-w-0 flex-1 bg-transparent text-sm focus-ring" aria-label="Поиск гайдов" placeholder="Поиск по названию или теме" value={query} onChange={e => setParam('q',e.target.value)}/></label>
      <div className="editorial-rule" aria-label="Темы гайдов">{['',...tags].map(t => <button type="button" className="focus-ring" key={t} aria-pressed={t === tag} onClick={() => setParam('tag',t)}>{t || 'Все темы'}</button>)}</div>
    </header>
    <p role="status" className="text-sm text-gray-300">Статей: {relevant.length}</p>
    <div className="grid gap-3 md:grid-cols-2">{relevant.map((g,i) => <Link key={g.id} to={path(g.id)} className={'editorial-card focus-ring group ' + (!i ? 'editorial-feature' : '')}>
      <p className="editorial-kicker">{g.tag}</p><h2 className="my-2 text-xl font-bold text-ivory">{g.title}</h2>
      <p className="text-sm text-gray-300 leading-relaxed">{g.intro}</p>
      <span className="mt-4 flex items-center gap-1 text-sm font-semibold text-accent-light">Читать <ArrowUpRight size={15}/></span></Link>)}</div>
    {!relevant.length && <div className="editorial-card"><p>По выбранным условиям ничего нет.</p><button className="ui-secondary mt-3 focus-ring" onClick={() => setParams({}, {replace:true})}>Сбросить фильтры</button></div>}
  </div>;
};
