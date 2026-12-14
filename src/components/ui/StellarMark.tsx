// Фирменная четырёхлучевая звезда. Орбита используется только в логотипе.
export function StellarMark({ size = 18, orbit = false }: { size?: number; orbit?: boolean }) {
  return (
    <svg aria-hidden="true" width={size} height={size} viewBox="0 0 40 40" fill="none" className="shrink-0">
      {orbit && (
        <g stroke="currentColor">
          <circle cx="20" cy="20" r="15" opacity=".34" />
          <ellipse cx="20" cy="20" rx="22" ry="7" strokeWidth="1.25" transform="rotate(-38 20 20)" />
        </g>
      )}
      <path d="M20 0C22 15 24 18 38 20C24 22 22 25 20 40C18 25 16 22 2 20C16 18 18 15 20 0Z" fill="currentColor" />
      {orbit && <path d="M32 1L33 5L37 6L33 7L32 11L31 7L27 6L31 5Z" fill="currentColor" />}
    </svg>
  );
}
