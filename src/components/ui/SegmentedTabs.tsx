import { useId, type ReactNode } from 'react';
import { ActivePill } from './ActivePill';

interface Props<T extends string | number> {
  label: string;
  value: T;
  layout?: 'inline' | 'triple' | 'quad';
  options: ReadonlyArray<{ value: T; label: ReactNode }>;
  onChange: (value: T) => void;
}

export function SegmentedTabs<T extends string | number>({ label, value, options, onChange, layout = 'inline' }: Props<T>) {
  const id = useId();
  const [group, button] = {
    inline: ['inline-flex flex-wrap gap-1 rounded-2xl', 'min-h-10 rounded-xl px-3 text-xs font-semibold'],
    triple: ['grid grid-cols-3 gap-1.5 h-11 rounded-xl', 'rounded-lg px-3 text-xs whitespace-nowrap font-bold'],
    quad: ['grid grid-cols-2 sm:grid-cols-4 gap-1.5 rounded-xl', 'rounded-lg p-2 text-[11px] whitespace-nowrap font-bold'],
  }[layout];
  return (
    <div role="group" aria-label={label} className={`segmented-control ${group} max-w-full border border-glass-border bg-bg-secondary p-1`}>
      {options.map((option) => (
        <button
          key={option.value}
          type="button"
          aria-pressed={option.value === value}
          onClick={() => onChange(option.value)}
          className={`${button} relative isolate flex-1 leading-snug transition-colors focus-ring ${option.value === value ? 'text-bg' : 'text-gray-400 hover:text-ivory'}`}
        >
          {option.value === value && <ActivePill id={id} />}
          {option.label}
        </button>
      ))}
    </div>
  );
}
