export const FrameOrnamentSVG = ({ frameId }: { frameId: string }) => {
  switch (frameId) {
    case 'solaris-astrolabe':
      return (
        <div className="absolute -inset-3.5 pointer-events-none z-20">
          <svg
            viewBox="0 0 140 140"
            className="w-full h-full animate-[spin_24s_linear_infinite] drop-shadow-[0_0_8px_rgba(230,201,168,0.8)]"
          >
            <defs>
              <linearGradient id="astrolabeGrad" x1="0%" y1="0%" x2="100%" y2="100%">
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
              stroke="url(#astrolabeGrad)"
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

    case 'camellya-bloom':
      return (
        <div className="absolute -inset-3.5 pointer-events-none z-20">
          <svg
            viewBox="0 0 140 140"
            className="w-full h-full animate-[spin_32s_linear_infinite_reverse] drop-shadow-[0_0_10px_rgba(244,63,94,0.9)]"
          >
            <defs>
              <linearGradient id="camellyaGrad" x1="0%" y1="0%" x2="100%" y2="100%">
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
              stroke="url(#camellyaGrad)"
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

    case 'shorekeeper-butterfly':
      return (
        <div className="absolute -inset-3.5 pointer-events-none z-20">
          <svg
            viewBox="0 0 140 140"
            className="w-full h-full animate-[spin_28s_linear_infinite] drop-shadow-[0_0_10px_rgba(56,189,248,0.9)]"
          >
            <defs>
              <linearGradient id="shoreGrad" x1="0%" y1="0%" x2="100%" y2="100%">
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
              stroke="url(#shoreGrad)"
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

    case 'jinhsi-dragon':
      return (
        <div className="absolute -inset-3.5 pointer-events-none z-20">
          <svg
            viewBox="0 0 140 140"
            className="w-full h-full drop-shadow-[0_0_10px_rgba(253,230,138,0.85)]"
          >
            <defs>
              <linearGradient id="jinhsiGrad" x1="0%" y1="0%" x2="100%" y2="100%">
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
              stroke="url(#jinhsiGrad)"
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

    case 'changli-phoenix':
      return (
        <div className="absolute -inset-3.5 pointer-events-none z-20">
          <svg
            viewBox="0 0 140 140"
            className="w-full h-full drop-shadow-[0_0_10px_rgba(249,115,22,0.9)]"
          >
            <defs>
              <linearGradient id="phoenixGrad" x1="0%" y1="100%" x2="100%" y2="0%">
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
              stroke="url(#phoenixGrad)"
              strokeWidth="2.2"
              strokeDasharray="28 6"
            />
            <path
              d="M10 85 C2 65, 10 40, 24 24 C16 45, 16 65, 20 82 Z"
              fill="url(#phoenixGrad)"
            />
            <path
              d="M130 85 C138 65, 130 40, 116 24 C124 45, 124 65, 120 82 Z"
              fill="url(#phoenixGrad)"
            />
            <polygon points="70,1 74,10 70,7 66,10" fill="#fef08a" />
          </svg>
        </div>
      );

    case 'havoc-abyss':
      return (
        <div className="absolute -inset-3.5 pointer-events-none z-20">
          <svg
            viewBox="0 0 140 140"
            className="w-full h-full animate-[spin_18s_linear_infinite] drop-shadow-[0_0_12px_rgba(192,132,252,0.95)]"
          >
            <defs>
              <linearGradient id="havocGrad" x1="0%" y1="0%" x2="100%" y2="100%">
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
              stroke="url(#havocGrad)"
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

    case 'glacio-frost':
      return (
        <div className="absolute -inset-3.5 pointer-events-none z-20">
          <svg
            viewBox="0 0 140 140"
            className="w-full h-full drop-shadow-[0_0_10px_rgba(125,211,252,0.9)]"
          >
            <circle
              cx="70"
              cy="70"
              r="62"
              fill="none"
              stroke="#bae6fd"
              strokeWidth="1.8"
              strokeDasharray="12 4"
            />
            {[0, 45, 90, 135, 180, 225, 270, 315].map((d) => (
              <polygon
                key={d}
                transform={`rotate(${d} 70 70)`}
                points="70,1 73,8 70,13 67,8"
                fill="#e0f2fe"
                stroke="#38bdf8"
                strokeWidth="0.6"
              />
            ))}
          </svg>
        </div>
      );

    case 'aero-tempest':
      return (
        <div className="absolute -inset-3 pointer-events-none z-20">
          <svg
            viewBox="0 0 140 140"
            className="w-full h-full animate-[spin_20s_linear_infinite] drop-shadow-[0_0_10px_rgba(52,211,153,0.85)]"
          >
            <circle
              cx="70"
              cy="70"
              r="62"
              fill="none"
              stroke="#6ee7b7"
              strokeWidth="2"
              strokeDasharray="32 14"
            />
          </svg>
        </div>
      );

    case 'royal-gold':
      return (
        <div className="absolute -inset-2.5 pointer-events-none z-20">
          <svg
            viewBox="0 0 140 140"
            className="w-full h-full drop-shadow-[0_0_8px_rgba(230,201,168,0.75)]"
          >
            <circle cx="70" cy="70" r="63" fill="none" stroke="#e6c9a8" strokeWidth="1.4" />
            <polygon points="70,1 73,7 70,11 67,7" fill="#fff7ed" />
            <polygon points="70,139 73,133 70,129 67,133" fill="#fff7ed" />
            <polygon points="1,70 7,73 11,70 7,67" fill="#fff7ed" />
            <polygon points="139,70 133,73 129,70 133,67" fill="#fff7ed" />
          </svg>
        </div>
      );

    default:
      return null;
  }
};
