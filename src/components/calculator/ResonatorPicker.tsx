import { useEffect, useMemo, useRef, useState } from 'react';
import { ChevronDown, Check, Search } from 'lucide-react';
import { CHARACTERS } from '../../data/characters';
import type { Character } from '../../data/types';
import { ELEMENTS } from '../../utils/constants';
import { ImagePlaceholder } from '../ui/ImagePlaceholder';

interface Props {
  value: string;
  onChange: (charId: string) => void;
}

export function ResonatorPicker({ value, onChange }: Props) {
  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState('');
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const onDown = (e: MouseEvent) => {
      if (ref.current && !ref.current.contains(e.target as Node)) setOpen(false);
    };
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setOpen(false);
    };
    document.addEventListener('mousedown', onDown);
    document.addEventListener('keydown', onKey);
    return () => {
      document.removeEventListener('mousedown', onDown);
      document.removeEventListener('keydown', onKey);
    };
  }, []);

  const current: Character = useMemo(
    () => CHARACTERS.find((c) => c.id === value) ?? CHARACTERS[0],
    [value],
  );

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return CHARACTERS;
    return CHARACTERS.filter(
      (c) =>
        c.name.toLowerCase().includes(q) ||
        c.role.toLowerCase().includes(q) ||
        ELEMENTS[c.element].label.toLowerCase().includes(q),
    );
  }, [query]);

  return (
    <div className="relative min-w-0" ref={ref}>
      <button
        type="button"
        onClick={() => setOpen((o) => !o)}
        aria-haspopup="listbox"
        aria-expanded={open}
        aria-label="Выбор резонатора"
        className="w-full h-11 px-3 rounded-xl bg-bg-secondary border border-glass-border hover:border-[rgb(var(--rim)/40%)] flex items-center gap-2.5 text-left transition-colors focus-ring"
      >
        <ImagePlaceholder
          id={current.id}
          initials={current.name.slice(0, 2)}
          element={current.element}
          variant="icon"
          className="w-7 h-7 rounded-lg object-cover object-top shrink-0"
        />
        <div className="flex-1 min-w-0">
          <span className="block text-sm font-semibold text-ivory truncate leading-tight">
            {current.name}
          </span>
        </div>
        <img src={ELEMENTS[current.element].icon} alt="" className="w-4 h-4 shrink-0" draggable={false} />
        <ChevronDown size={14} className={`text-gray-400 shrink-0 transition-transform ${open ? 'rotate-180' : ''}`} />
      </button>

      {open && (
        <div className="absolute left-0 min-w-[265px] right-0 z-50 mt-2 rounded-2xl bg-bg-secondary border border-glass-border shadow-2xl p-2 space-y-2 animate-scale-in">
          <div className="flex items-center gap-2 px-2.5 py-2 rounded-xl bg-bg border border-glass-border">
            <Search size={14} className="text-gray-400 shrink-0" />
            <input
              type="text"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Имя, роль или стихия..."
              autoFocus
              className="w-full min-w-0 bg-transparent text-xs text-ivory placeholder-gray-500 outline-none"
            />
          </div>

          <ul role="listbox" aria-label="Список резонаторов" className="max-h-64 overflow-y-auto space-y-1 pr-0.5">
            {filtered.length === 0 ? (
              <li className="px-3 py-4 text-center text-xs text-gray-500">Никого не найдено</li>
            ) : (
              filtered.map((ch) => {
                const active = ch.id === current.id;
                return (
                  <li key={ch.id}>
                    <button
                      type="button"
                      role="option"
                      aria-selected={active}
                      onClick={() => {
                        onChange(ch.id);
                        setOpen(false);
                        setQuery('');
                      }}
                      className={`w-full flex items-center gap-2.5 px-2.5 py-2 rounded-xl text-left text-xs transition-colors focus-ring ${
                        active ? 'bg-ivory text-bg font-bold' : 'text-gray-200 hover:bg-white/[0.06]'
                      }`}
                    >
                      <ImagePlaceholder
                        id={ch.id}
                        initials={ch.name.slice(0, 2)}
                        element={ch.element}
                        variant="icon"
                        className="w-7 h-7 rounded-lg object-cover object-top shrink-0"
                      />
                      <span className="flex-1 min-w-0 truncate">{ch.name}</span>
                      <span className={`text-[10px] shrink-0 ${active ? 'text-bg/80' : 'text-gray-400'}`}>
                        {ch.role}
                      </span>
                      <img src={ELEMENTS[ch.element].icon} alt="" className="w-3.5 h-3.5 shrink-0" draggable={false} />
                      {active && <Check size={13} className="shrink-0" />}
                    </button>
                  </li>
                );
              })
            )}
          </ul>
        </div>
      )}
    </div>
  );
}
