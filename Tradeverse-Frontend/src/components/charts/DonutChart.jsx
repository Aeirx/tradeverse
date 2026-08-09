const R = 62;
const CIRC = 2 * Math.PI * R;

/**
 * Allocation donut. `segments` is [{ label, value, color }]; fractions are
 * computed from the values, so pass real dollar amounts. Colours are applied
 * through `style` so CSS variables resolve.
 */
export default function DonutChart({ segments, size = 180 }) {
  const total = segments.reduce((a, s) => a + Math.max(0, s.value), 0) || 1;

  // Precompute arc geometry with a plain loop (keeps render mutation-free
  // as far as the React Compiler is concerned — no closures reassigning).
  const arcs = [];
  let acc = 0;
  for (const s of segments) {
    const frac = Math.max(0, s.value) / total;
    const len = Math.max(frac > 0 ? 1 : 0, frac * CIRC - 4);
    arcs.push({ color: s.color, len, offset: -acc });
    acc += frac * CIRC;
  }

  return (
    <svg width={size} height={size} viewBox="0 0 180 180">
      {arcs.map((a, i) => (
        <circle
          key={i}
          cx="90"
          cy="90"
          r={R}
          fill="none"
          strokeWidth="18"
          strokeLinecap="butt"
          strokeDasharray={`${a.len} ${CIRC - a.len}`}
          strokeDashoffset={a.offset}
          transform="rotate(-90 90 90)"
          style={{
            stroke: a.color,
            transition: "stroke-dasharray .6s ease, stroke-dashoffset .6s ease, stroke .45s ease",
          }}
        />
      ))}
    </svg>
  );
}
