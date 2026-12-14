import { useLayoutEffect } from 'react';
import { animate, motion, useMotionValue, useTransform } from 'framer-motion';
import { easeOut, useMotionDisabled } from '../../utils/motion';

interface Props {
  percent?: number | null;
  fallback?: string;
}

const circumference = 2 * Math.PI * 44;

export function ProgressRing({ percent, fallback }: Props) {
  const value = typeof percent === 'number' && Number.isFinite(percent)
    ? Math.max(0, Math.min(100, percent))
    : null;
  const disabled = useMotionDisabled();
  const progress = useMotionValue(0);
  const offset = useTransform(progress, [0, 100], [circumference, 0]);
  const opacity = useTransform(progress, [0, 0.5], [0, 1]);
  const number = useTransform(progress, current => String(Math.round(current)));

  useLayoutEffect(() => {
    if (disabled || value === null) {
      progress.jump(value ?? 0);
      return;
    }
    const controls = animate(progress, value, { duration: 0.52, ease: easeOut });
    return () => controls.stop();
  }, [value, disabled, progress]);

  return (
    <span className="progress-ring" data-full={value === 100}>
      <svg viewBox="0 0 100 100" fill="none" aria-hidden="true">
        <circle cx="50" cy="50" r="44" stroke="white" strokeOpacity=".12" strokeWidth="5" />
        <circle cx="50" cy="50" r="36" stroke="currentColor" opacity=".48" pathLength="120" strokeDasharray=".6 1.4" strokeWidth="3" />
        <g transform="rotate(-90 50 50)">
          <motion.circle
            cx="50" cy="50" r="44" strokeDasharray={circumference}
            style={{ strokeDashoffset: offset, opacity }}
            stroke="currentColor" strokeLinecap="round" strokeWidth="5"
          />
        </g>
      </svg>
      <strong>
        {value === null ? fallback || '—' : (
          <>
            <span className="sr-only">{value}%</span>
            <motion.span aria-hidden="true">{number}</motion.span><small aria-hidden="true">%</small>
          </>
        )}
      </strong>
    </span>
  );
}
