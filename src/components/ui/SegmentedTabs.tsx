interface Props<T extends string> {
  label: string;
  value: T;
  options: ReadonlyArray<{ value: T; label: string }>;
  onChange: (value: T) => void;
}

export function SegmentedTabs<T extends string>({ label, value, options, onChange }: Props<T>) {
  return (
    <div role="group" aria-label={label} className="inline-flex max-w-full gap-1 rounded-xl border border-glass-border bg-bg-secondary p-1">
      {options.map((option) => (
        <button
          key={option.value}
          type="button"
          aria-pressed={option.value === value}
          onClick={() => onChange(option.value)}
          className={`min-h-10 flex-1 rounded-lg px-3 text-xs leading-snug font-semibold transition-colors focus-ring ${option.value === value ? 'bg-accent/20 text-ivory' : 'text-gray-400 hover:text-ivory'}`}
        >
          {option.label}
        </button>
      ))}
    </div>
  );
}
