import { useEffect, useRef, useState } from 'react';
import { ChevronDown, Check } from 'lucide-react';

export interface StatOption {
  value: string;
  label: string;
  hint?: string;
  tag?: string;
  tagTone?: 'best' | 'useful' | 'muted';
}

interface Props {
  value: string;
  options: StatOption[];
  onChange: (next: string) => void;
  ariaLabel: string;
  compact?: boolean;
}

const TAG_CLASS: Record<NonNullable<StatOption['tagTone']>, string> = {
  best: 'border-[rgb(var(--rim)/40%)] bg-[rgb(var(--rim)/12%)] text-[#e8bd98]',
  useful: 'border-emerald-400/35 bg-emerald-500/12 text-emerald-300',
  muted: 'border-glass-border bg-white/[0.04] text-gray-400',
};

export function StatSelect({ value, options, onChange, ariaLabel, compact }: Props) {
  const [open, setOpen] = useState(false);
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

  const current = options.find((o) => o.value === value) ?? options[0];

  return (
    <div className="relative min-w-0" ref={ref}>
      <button
        type="button"
        onClick={() => setOpen((o) => !o)}
        aria-haspopup="listbox"
        aria-expanded={open}
        aria-label={ariaLabel}
        className={`w-full rounded-xl bg-bg-secondary border border-glass-border hover:border-[rgb(var(--rim)/40%)] flex items-center justify-between gap-2 text-left transition-colors focus-ring ${
          compact ? 'min-h-10 px-3 py-1.5 text-xs font-semibold' : 'h-11 px-3.5 text-sm font-semibold'
        } text-ivory`}
      >
        <span className={compact ? 'leading-snug' : 'truncate'}>{current?.label ?? '—'}</span>
        <span className="flex items-center gap-1.5 shrink-0">
          {current?.tag && (
            <span className={`px-1.5 py-0.5 rounded-md border text-[10px] font-bold leading-none ${TAG_CLASS[current.tagTone ?? 'muted']}`}>
              {current.tag}
            </span>
          )}
          <ChevronDown size={14} className={`text-gray-400 transition-transform ${open ? 'rotate-180' : ''}`} />
        </span>
      </button>

      {open && (
        <ul
          role="listbox"
          aria-label={ariaLabel}
          className="absolute left-0 right-0 sm:right-auto sm:w-max sm:min-w-full sm:max-w-[360px] z-50 mt-1.5 max-h-72 overflow-y-auto rounded-2xl bg-bg-secondary border border-glass-border shadow-2xl p-1.5 space-y-1 animate-scale-in"
        >
          {options.map((opt) => {
            const active = opt.value === value;
            return (
              <li key={opt.value}>
                <button
                  type="button"
                  role="option"
                  aria-selected={active}
                  onClick={() => {
                    onChange(opt.value);
                    setOpen(false);
                  }}
                  className={`w-full flex items-center justify-between gap-2 px-3 py-2 rounded-xl text-left text-xs transition-colors focus-ring ${
                    active ? 'bg-ivory text-bg font-bold' : 'text-gray-200 hover:bg-white/[0.06]'
                  }`}
                >
                  <span className="leading-snug">{opt.label}</span>
                  <span className="flex items-center gap-1.5 shrink-0">
                    {opt.hint && !active && (
                      <span className="text-[10px] text-gray-500 font-normal">{opt.hint}</span>
                    )}
                    {opt.tag && (
                      <span
                        className={`px-1.5 py-0.5 rounded-md border text-[10px] font-bold leading-none ${
                          active ? 'border-bg/25 bg-bg/10 text-bg' : TAG_CLASS[opt.tagTone ?? 'muted']
                        }`}
                      >
                        {opt.tag}
                      </span>
                    )}
                    {active && <Check size={13} />}
                  </span>
                </button>
              </li>
            );
          })}
        </ul>
      )}
    </div>
  );
}
