import { useId, useMemo, useRef, useState, type KeyboardEvent, type MouseEvent } from 'react';
import { useNavigate } from 'react-router-dom';
import { Search, Compass, ArrowUpRight, X } from 'lucide-react';
import { Modal, ModalPanel } from '../ui/Modal';
import { getTowerTier } from '../../utils/characterTier';
import { ELEMENTS, WEAPON_LABELS } from '../../utils/constants';
import { ImagePlaceholder } from '../ui/ImagePlaceholder';
import { searchArchive } from './searchIndex';

export const SearchModal = ({ onClose }: { onClose: () => void }) => {
  const [query, setQuery] = useState('');
  const [active, setActive] = useState(-1);
  const list = useRef<HTMLDivElement>(null);
  const listId = useId();
  const navigate = useNavigate();
  const { routes, characters } = useMemo(() => searchArchive(query), [query]);
  const paths = [...routes.map(r => r.path), ...characters.map(c => `/characters/${c.id}`)];
  const go = (path: string) => { navigate(path); onClose(); };
  const id = (index: number) => `${listId}-${index}`;
  function move(e: KeyboardEvent<HTMLInputElement>) {
    if (e.nativeEvent.isComposing || !paths.length) return;
    if (e.key === 'Enter' && (active >= 0 || query.trim())) { e.preventDefault(); go(paths[Math.max(active, 0)]); return; }
    if (e.key !== 'ArrowDown' && e.key !== 'ArrowUp') return;
    e.preventDefault();
    const next = e.key === 'ArrowDown' ? (active + 1) % paths.length : (active <= 0 ? paths.length - 1 : active - 1);
    setActive(next);
    list.current?.querySelectorAll('[role=option]')[next]?.scrollIntoView({ block: 'nearest' });
  }
  const option = (i: number) => ({
    type: 'button' as const, role: 'option', id: id(i), 'aria-selected': i === active, tabIndex: -1,
    onClick: () => go(paths[i]), onMouseDown: (e: MouseEvent) => e.preventDefault(),
    onPointerMove: () => setActive(i),
  });

  return (
    <Modal className="bg-black/80 backdrop-blur-md z-[100] flex items-start justify-center pt-6 sm:pt-20 px-3 sm:px-4 pb-4 overflow-y-auto"
      onClose={onClose} label="Поиск по базе Stellar Wiki">
      <ModalPanel className="archive-search glass-panel solaris-crest w-full max-w-2xl p-4 sm:p-5 overflow-hidden">
        <div className="flex items-center gap-3 px-3 py-1.5 rounded-xl bg-bg/80 border border-glass-border focus-within:border-accent/50">
          <Search size={18} className="text-accent-light shrink-0" />
          <input role="combobox" aria-expanded="true" aria-controls={listId} aria-autocomplete="list"
            aria-activedescendant={active >= 0 ? id(active) : undefined}
            type="text" value={query} onChange={(e) => { setQuery(e.target.value); setActive(-1); }}
            onKeyDown={move} placeholder="Персонаж, стихия или раздел…"
            className="min-w-0 flex-1 bg-transparent outline-none text-base text-ivory placeholder-gray-400"
            aria-label="Поиск по базе" />
          <button type="button" onClick={onClose} aria-label="Закрыть поиск" className="focus-ring grid size-9 shrink-0 place-items-center rounded-lg text-gray-400 hover:text-ivory">
            <X size={18} />
          </button>
        </div>
        <div ref={list} id={listId} role="listbox" aria-label="Результаты поиска" className="archive-search-list">
          {routes.length > 0 && <div role="group" aria-label="Разделы">
            <p aria-hidden="true" className="archive-search-label"><Compass size={13} /> Разделы</p>
            <div className="grid gap-1.5 grid-cols-2 sm:grid-cols-3">
              {routes.map((r, i) => <button key={r.path} {...option(i)} className="archive-search-option archive-search-route">
                <span className="min-w-0"><strong>{r.label}</strong><small>{r.hint}</small></span><ArrowUpRight size={14} className="shrink-0" />
              </button>)}
            </div>
          </div>}
          {characters.length > 0 && <div role="group" aria-label="Резонаторы">
            <p aria-hidden="true" className="archive-search-label">Резонаторы · {characters.length}</p>
            {characters.map((c, i) => {
              const tier = getTowerTier(c);
              return <button key={c.id} {...option(routes.length + i)} className="archive-search-option w-full">
                <ImagePlaceholder id={c.id} initials={c.name.slice(0, 2)} element={c.element} variant="icon"
                  className="size-10 rounded-lg border border-glass-border shrink-0 object-top" />
                <span className="flex-1 min-w-0"><strong>{c.name} <span className="text-yellow-300 text-[10px]">{'★'.repeat(c.rarity)}</span></strong>
                  <small>{ELEMENTS[c.element].label} · {WEAPON_LABELS[c.weapon]} · {c.role}</small></span>
                {tier && <span className="rounded-md border border-glass-border px-2 py-0.5 text-xs font-semibold">{tier}</span>}
              </button>;
            })}
          </div>}
        </div>
        {paths.length === 0 && <p role="status" className="py-7 text-center text-sm text-gray-300">По запросу «{query}» ничего не найдено</p>}
        <p className="mt-3 hidden sm:block text-xs text-gray-400">↑ ↓ выбрать · Enter открыть · Esc закрыть</p>
      </ModalPanel>
    </Modal>
  );
};
