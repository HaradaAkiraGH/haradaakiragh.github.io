// Position in the scene, size in % of width, tile, angle, depth.
// The near petals are deliberately out of focus. No per-frame JS for the drift.
const petals = [
  [14, 21, 2.2, 1, -30, 'far'],
  [37, 13, 1.6, 6, 72, 'far'],
  [52, 21, 2.4, 2, -15, 'middle'],
  [54, 29, 1.1, 3, 48, 'far'],
  [64, 31, 2.2, 1, -48, 'front'],
  [66, 19, 1.2, 5, 80, 'far'],
  [73, 28, 1.8, 7, 42, 'middle'],
  [83, 34, 3.2, 6, -46, 'near'],
  [87, 43, 1.4, 1, 75, 'far'],
  [56, 49, 1.8, 2, -22, 'front'],
  [60, 57, 2.9, 0, 40, 'middle'],
  [63, 54, 2.1, 5, 174, 'front'],
  [69, 61, 1.9, 3, 60, 'front'],
  [76, 52, 1.9, 4, 47, 'front'],
  [84, 64, 2.6, 6, 14, 'front'],
  [91, 67, 1.6, 5, 66, 'middle'],
  [94, 75, 1.4, 1, 25, 'far'],
  [80, 74, 1.4, 3, -45, 'front'],
  [71, 79, 2.2, 2, 54, 'middle'],
  [64, 86, 3.6, 7, 40, 'near'],
  [51, 72, 1.8, 1, -26, 'front'],
  [43, 62, 2.1, 6, 28, 'middle'],
  [36, 77, 1.6, 2, -35, 'middle'],
  [29, 67, 3.4, 3, 37, 'front'],
  [21, 81, 1.6, 5, 25, 'far'],
  [12, 72, 5.4, 6, -20, 'near'],
] as const;

export function Petals() {
  return petals.map(([x, y, size, tile, angle, depth], index) => (
    <i
      aria-hidden="true"
      className="missing-petal"
      data-depth={depth}
      key={index}
      style={{
        left: `${x}%`,
        top: `${y}%`,
        width: `${size}cqw`,
        rotate: `${angle}deg`,
        backgroundPosition: `${tile % 3 * 50}% ${Math.floor(tile / 3) * 50}%`,
        animationDuration: `${6 + index % 7 * .72}s`,
        animationDelay: `${-index * 2.37}s`,
      }}
    />
  ));
}
