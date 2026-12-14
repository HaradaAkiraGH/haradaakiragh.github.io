import type { ReactNode } from 'react';

interface Props<T extends string> {
  label: string;
  value: T;
  options: ReadonlyArray<{ value: T; label: ReactNode }>;
  onChange: (value: T) => void;
}

export function SegmentedTabs<T extends string>({ label, value, options, onChange }: Props<T>) {
  return (
    <div role="group" aria-label={label} className="inline-flex max-w-full flex-wrap gap-1 rounded-2xl border border-glass-border bg-bg-secondary p-1">
      {options.map((option) => (
        <button
          key={option.value}
          type="button"
          aria-pressed={option.value === value}
          onClick={() => onChange(option.value)}
          className={`min-h-10 flex-1 rounded-xl px-3 text-xs leading-snug font-semibold transition-colors focus-ring ${option.value === value ? 'bg-ivory text-bg' : 'text-gray-400 hover:text-ivory'}`}
        >
          {option.label}
        </button>
      ))}
    </div>
  );
}
