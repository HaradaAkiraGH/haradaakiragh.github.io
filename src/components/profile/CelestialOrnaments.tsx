import { useId } from 'react';

export function SolarisAstrolabe() {
  const id = useId();
  return (
    <div className="absolute -inset-3.5 pointer-events-none z-20">
      <svg
        viewBox="0 0 140 140"
        className="w-full h-full animate-[spin_24s_linear_infinite] drop-shadow-[0_0_8px_rgba(230,201,168,0.8)]"
      >
        <defs>
          <linearGradient id={id} x1="0%" y1="0%" x2="100%" y2="100%">
        <stop offset="0%" stopColor="#fff7ed" />
        <stop offset="50%" stopColor="#caa07d" />
        <stop offset="100%" stopColor="#78553a" />
          </linearGradient>
        </defs>
        <circle
          cx="70"
          cy="70"
          r="64"
          fill="none"
          stroke={`url(#${id})`}
          strokeWidth="1.5"
          strokeDasharray="10 6 2 6"
        />
        <circle
          cx="70"
          cy="70"
          r="59"
          fill="none"
          stroke="#f7ece6"
          strokeWidth="0.8"
          strokeOpacity="0.5"
          strokeDasharray="24 12"
        />
        <polygon points="70,2 73,8 70,14 67,8" fill="#fff7ed" />
        <polygon points="70,138 73,132 70,126 67,132" fill="#caa07d" />
        <polygon points="2,70 8,73 14,70 8,67" fill="#caa07d" />
        <polygon points="138,70 132,73 126,70 132,67" fill="#fff7ed" />
      </svg>
      <svg
        viewBox="0 0 140 140"
        className="absolute inset-0 w-full h-full drop-shadow-[0_0_10px_rgba(255,247,237,0.95)]"
      >
        <path
          d="M70 0 L73 9 L82 9 L75 13 L77 21 L70 16 L63 21 L65 13 L58 9 L67 9 Z"
          fill="#fff7ed"
        />
      </svg>
    </div>
  );
}

export function CamellyaBloom() {
  const id = useId();
  return (
    <div className="absolute -inset-3.5 pointer-events-none z-20">
      <svg
        viewBox="0 0 140 140"
        className="w-full h-full animate-[spin_32s_linear_infinite_reverse] drop-shadow-[0_0_10px_rgba(244,63,94,0.9)]"
      >
        <defs>
          <linearGradient id={id} x1="0%" y1="0%" x2="100%" y2="100%">
        <stop offset="0%" stopColor="#fda4af" />
        <stop offset="50%" stopColor="#e11d48" />
        <stop offset="100%" stopColor="#881337" />
          </linearGradient>
        </defs>
        <circle
          cx="70"
          cy="70"
          r="62"
          fill="none"
          stroke={`url(#${id})`}
          strokeWidth="2"
          strokeDasharray="16 8"
        />
        {[0, 45, 90, 135, 180, 225, 270, 315].map((deg) => (
          <g key={deg} transform={`rotate(${deg} 70 70)`}>
        <path
          d="M70 4 C74 10, 74 14, 70 18 C66 14, 66 10, 70 4 Z"
          fill="#fb7185"
        />
          </g>
        ))}
      </svg>
      <svg
        viewBox="0 0 140 140"
        className="absolute inset-0 w-full h-full drop-shadow-[0_0_12px_rgba(225,29,72,0.95)]"
      >
        <g transform="translate(110, 110)">
          {[0, 60, 120, 180, 240, 300].map((d) => (
        <path
          key={d}
          transform={`rotate(${d})`}
          d="M0 -14 C5 -8, 5 -2, 0 0 C-5 -2, -5 -8, 0 -14 Z"
          fill="#e11d48"
          stroke="#fecdd3"
          strokeWidth="0.8"
        />
          ))}
          <circle cx="0" cy="0" r="3" fill="#fff1f2" />
        </g>
      </svg>
    </div>
  );
}

export function ShorekeeperButterfly() {
  const id = useId();
  return (
    <div className="absolute -inset-3.5 pointer-events-none z-20">
      <svg
        viewBox="0 0 140 140"
        className="w-full h-full animate-[spin_28s_linear_infinite] drop-shadow-[0_0_10px_rgba(56,189,248,0.9)]"
      >
        <defs>
          <linearGradient id={id} x1="0%" y1="0%" x2="100%" y2="100%">
        <stop offset="0%" stopColor="#e0f2fe" />
        <stop offset="50%" stopColor="#38bdf8" />
        <stop offset="100%" stopColor="#1d4ed8" />
          </linearGradient>
        </defs>
        <circle
          cx="70"
          cy="70"
          r="63"
          fill="none"
          stroke={`url(#${id})`}
          strokeWidth="1.8"
          strokeDasharray="6 6"
        />
        <circle
          cx="70"
          cy="70"
          r="58"
          fill="none"
          stroke="#bae6fd"
          strokeWidth="1"
          strokeDasharray="30 15"
        />
      </svg>
      <svg
        viewBox="0 0 140 140"
        className="absolute inset-0 w-full h-full drop-shadow-[0_0_12px_rgba(56,189,248,1)]"
      >
        <g transform="translate(24, 22) rotate(-25)">
          <path
        d="M0 0 C-10 -10, -16 2, -4 6 C-12 10, -6 18, 0 8 C6 18, 12 10, 4 6 C16 2, 10 -10, 0 0 Z"
        fill="#7dd3fc"
        stroke="#e0f2fe"
        strokeWidth="0.8"
          />
        </g>
        <g transform="translate(118, 108) rotate(20) scale(0.85)">
          <path
        d="M0 0 C-10 -10, -16 2, -4 6 C-12 10, -6 18, 0 8 C6 18, 12 10, 4 6 C16 2, 10 -10, 0 0 Z"
        fill="#38bdf8"
        stroke="#e0f2fe"
        strokeWidth="0.8"
          />
        </g>
      </svg>
    </div>
  );
}
