// Кастомный стеклянный дропдаун вместо нативного select
import { useEffect, useId, useLayoutEffect, useRef, useState, type KeyboardEvent } from 'react';
import { pop, useMotionDisabled } from '../../utils/motion';
import { motion, AnimatePresence } from 'framer-motion';
import { ChevronDown, Check } from 'lucide-react';

export interface FilterOption {
  value: string;
  label: string;
  icon?: string;   // путь к картинке (глифы элементов/оружия)
  stars?: number;  // звёзды для редкости
}

interface Props {
  value: string;
  options: FilterOption[];
  onChange: (v: string) => void;
  ariaLabel: string;
  align?: 'start' | 'end';
}

export const FilterDropdown = ({ value, options, onChange, ariaLabel, align = 'start' }: Props) => {
  const [open, setOpen] = useState(false);
  const ref = useRef<HTMLDivElement>(null);

  const trigger = useRef<HTMLButtonElement>(null);
  const list = useRef<HTMLUListElement>(null);
  const id = useId();
  const disabled = useMotionDisabled();

  useEffect(() => {
    if (!open) return;
    const onDown = (event: PointerEvent) => {
      if (!ref.current?.contains(event.target as Node)) setOpen(false);
    };
    document.addEventListener('pointerdown', onDown);
    return () => document.removeEventListener('pointerdown', onDown);
  }, [open]);

  useLayoutEffect(() => {
    if (!open) return;
    const selected = list.current?.querySelector<HTMLButtonElement>('[aria-selected=true]');
    (selected ?? list.current?.querySelector('button'))?.focus({ preventScroll: true });
  }, [open]);

  function close() {
    setOpen(false);
    trigger.current?.focus({ preventScroll: true });
  }

  function onKeyDown(event: KeyboardEvent) {
    if (open && event.key === 'Escape') {
      event.preventDefault();
      event.stopPropagation();
      close();
      return;
    }
    if (!['ArrowDown', 'ArrowUp', 'Home', 'End'].includes(event.key)) return;
    event.preventDefault();
    if (!open) return setOpen(true);

    const items = Array.from(list.current?.querySelectorAll('button') ?? []);
    const index = items.indexOf(document.activeElement as HTMLButtonElement);
    const next = event.key === 'Home' ? 0 : event.key === 'End' ? items.length - 1
      : index + (event.key === 'ArrowDown' ? 1 : -1);
    items[(next + items.length) % items.length]?.focus();
  }

  const current = options.find((o) => o.value === value);
  const isActive = !!current && current.value !== 'all' && current.value !== 'default';

  return (
    <div
      className="relative" ref={ref} onKeyDown={onKeyDown}
      onBlur={event => {
        if (!event.currentTarget.contains(event.relatedTarget)) setOpen(false);
      }}
    >
      <button
        ref={trigger}
        type="button"
        aria-controls={open ? id : undefined}
        onClick={() => setOpen(!open)}
        aria-haspopup="listbox"
        aria-expanded={open}
        aria-label={ariaLabel}
        className={`flex items-center justify-between min-h-9 gap-1.5 px-3 py-2 rounded-full border text-xs transition-colors focus-ring ${
          isActive
            ? 'bg-ivory border-ivory text-bg'
            : open
              ? 'bg-glass-hover border-accent/40 text-ivory'
              : 'bg-glass border-glass-border text-gray-300 hover:text-ivory hover:border-accent/30'
        }`}
      >
        {current?.icon && <img src={current.icon} alt="" className="w-4 h-4" draggable={false} />}
        {current?.stars ? <span className="text-yellow-400 text-xs tracking-tight">{'★'.repeat(current.stars)}</span> : null}
        <span className="font-medium">{current ? current.label : '—'}</span>
        <ChevronDown size={14} className={`transition-transform duration-200 ${open ? 'rotate-180' : ''}`} />
      </button>

      <AnimatePresence>
        {open && (
          <motion.ul
            ref={list}
            id={id}
            initial={disabled ? false : { opacity: 0, y: -5, scale: 0.97 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -3, pointerEvents: 'none', transition: { duration: disabled ? 0 : 0.1 } }}
            transition={pop}
            role="listbox"
            aria-label={ariaLabel}
            className={`absolute z-40 mt-2 w-max min-w-full p-1.5 rounded-2xl bg-bg-elevated border border-glass-border shadow-[0_14px_48px_10px_rgba(0,0,0,0.5)] ${align === 'end' ? 'right-0 origin-top-right' : 'left-0 origin-top-left'}`}
          >
            {options.map((o) => {
              const selected = o.value === value;
              return (
                <li role="presentation" key={o.value}>
                  <button
                    type="button"
                    role="option"
                    tabIndex={-1}
                    aria-selected={selected}
                    onClick={() => { onChange(o.value); close(); }}
                    className={`w-full flex items-center gap-2 px-3 py-2 rounded-lg text-sm text-left transition-colors focus-ring ${
                      selected ? 'bg-ivory text-bg' : 'text-gray-300 hover:bg-glass-hover hover:text-ivory'
                    }`}
                  >
                    {o.icon && <img src={o.icon} alt="" className="w-4 h-4" draggable={false} />}
                    {o.stars ? <span className="text-yellow-400 text-xs tracking-tight">{'★'.repeat(o.stars)}</span> : null}
                    <span className="flex-1 pr-2">{o.label}</span>
                    {selected && <Check size={14} className="shrink-0" />}
                  </button>
                </li>
              );
            })}
          </motion.ul>
        )}
      </AnimatePresence>
    </div>
  );
};