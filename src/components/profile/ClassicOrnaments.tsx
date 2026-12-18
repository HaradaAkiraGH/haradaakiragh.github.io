export function GlacioFrost() {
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
}

export function AeroTempest() {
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
}

export function RoyalGold() {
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
}
