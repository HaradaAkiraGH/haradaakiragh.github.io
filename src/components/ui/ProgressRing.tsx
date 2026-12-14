interface Props {
  percent?: number | null;
  fallback?: string;
}

export function ProgressRing({ percent, fallback }: Props) {
  const value = typeof percent === 'number' && Number.isFinite(percent)
    ? Math.max(0, Math.min(100, percent))
    : null;

  return (
    <span className="progress-ring">
      <svg viewBox="0 0 100 100" fill="none" aria-hidden="true">
        <circle cx="50" cy="50" r="44" stroke="white" strokeOpacity=".12" strokeWidth="5" />
        <circle cx="50" cy="50" r="36" stroke="currentColor" opacity=".48" pathLength="120" strokeDasharray=".6 1.4" strokeWidth="3" />
        {value != null && value > 0 && (
          <circle
            cx="50" cy="50" r="44" pathLength="100" strokeDasharray={`${value} 100`}
            transform="rotate(-90 50 50)" stroke="currentColor" strokeLinecap="round" strokeWidth="5"
          />
        )}
      </svg>
      <strong>{value == null ? fallback || '—' : <>{value}<small>%</small></>}</strong>
    </span>
  );
}
