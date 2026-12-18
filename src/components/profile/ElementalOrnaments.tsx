import { useId } from 'react';

export function JinhsiDragon() {
  const id = useId();
  return (
    <div className="absolute -inset-3.5 pointer-events-none z-20">
      <svg
        viewBox="0 0 140 140"
        className="w-full h-full drop-shadow-[0_0_10px_rgba(253,230,138,0.85)]"
      >
        <defs>
          <linearGradient id={id} x1="0%" y1="0%" x2="100%" y2="100%">
        <stop offset="0%" stopColor="#fef08a" />
        <stop offset="50%" stopColor="#f59e0b" />
        <stop offset="100%" stopColor="#99f6e4" />
          </linearGradient>
        </defs>
        <circle
          cx="70"
          cy="70"
          r="62"
          fill="none"
          stroke={`url(#${id})`}
          strokeWidth="2.2"
        />
        <path
          d="M45 14 C36 2, 52 0, 60 10 L70 2 L80 10 C88 0, 104 2, 95 14"
          fill="none"
          stroke="#fef08a"
          strokeWidth="2.5"
          strokeLinecap="round"
        />
        <circle cx="70" cy="132" r="4" fill="#99f6e4" stroke="#fef08a" strokeWidth="1.2" />
      </svg>
    </div>
  );
}

export function ChangliPhoenix() {
  const id = useId();
  return (
    <div className="absolute -inset-3.5 pointer-events-none z-20">
      <svg
        viewBox="0 0 140 140"
        className="w-full h-full drop-shadow-[0_0_10px_rgba(249,115,22,0.9)]"
      >
        <defs>
          <linearGradient id={id} x1="0%" y1="100%" x2="100%" y2="0%">
        <stop offset="0%" stopColor="#dc2626" />
        <stop offset="50%" stopColor="#f97316" />
        <stop offset="100%" stopColor="#fef08a" />
          </linearGradient>
        </defs>
        <circle
          cx="70"
          cy="70"
          r="62"
          fill="none"
          stroke={`url(#${id})`}
          strokeWidth="2.2"
          strokeDasharray="28 6"
        />
        <path
          d="M10 85 C2 65, 10 40, 24 24 C16 45, 16 65, 20 82 Z"
          fill={`url(#${id})`}
        />
        <path
          d="M130 85 C138 65, 130 40, 116 24 C124 45, 124 65, 120 82 Z"
          fill={`url(#${id})`}
        />
        <polygon points="70,1 74,10 70,7 66,10" fill="#fef08a" />
      </svg>
    </div>
  );
}

export function HavocAbyss() {
  const id = useId();
  return (
    <div className="absolute -inset-3.5 pointer-events-none z-20">
      <svg
        viewBox="0 0 140 140"
        className="w-full h-full animate-[spin_18s_linear_infinite] drop-shadow-[0_0_12px_rgba(192,132,252,0.95)]"
      >
        <defs>
          <linearGradient id={id} x1="0%" y1="0%" x2="100%" y2="100%">
        <stop offset="0%" stopColor="#f0abfc" />
        <stop offset="50%" stopColor="#a855f7" />
        <stop offset="100%" stopColor="#4c1d95" />
          </linearGradient>
        </defs>
        <circle
          cx="70"
          cy="70"
          r="63"
          fill="none"
          stroke={`url(#${id})`}
          strokeWidth="2"
          strokeDasharray="18 10 4 10"
        />
        {[0, 60, 120, 180, 240, 300].map((d) => (
          <polygon
        key={d}
        transform={`rotate(${d} 70 70)`}
        points="70,2 73,9 67,9"
        fill="#e879f9"
          />
        ))}
      </svg>
    </div>
  );
}
