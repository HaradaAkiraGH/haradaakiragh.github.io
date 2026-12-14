import { useMotionDisabled } from '../../utils/motion';
import './stellarMark.css';

const star = 'M20 0C22 15 24 18 38 20C24 22 22 25 20 40C18 25 16 22 2 20C16 18 18 15 20 0Z';

export function StellarMark({ size = 18, orbit = false }: { size?: number; orbit?: boolean }) {
  const disabled = useMotionDisabled();
  return (
    <svg aria-hidden="true" width={size} height={size} viewBox="0 0 40 40" fill="none"
      className={orbit ? 'stellar-orbit shrink-0' : 'shrink-0'}>
      {orbit && (
        <g className={disabled ? undefined : 'stellar-orbit-tilt'} stroke="currentColor">
          <g className="stellar-track">
            <circle cx="20" cy="20" r="15.5" opacity=".28" />
            <circle cx="20" cy="20" r="15.5" strokeDasharray="9 3 1 84.4" strokeLinecap="round" />
            <circle cx="4.5" cy="20" r="1.7" fill="rgb(var(--rim))" stroke="none" />
          </g>
          <g className="stellar-ring">
            <ellipse cx="20" cy="20" rx="22.5" ry="7.5" strokeWidth="1.1" />
            <circle cx="39.5" cy="16.25" r="1.45" fill="currentColor" stroke="none" />
          </g>
        </g>
      )}
      <path d={star} fill="currentColor" className={orbit ? 'stellar-core' : undefined} />
    </svg>
  );
}
