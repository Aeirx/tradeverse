import { useMemo } from "react";

/** Deterministic pseudo-random stream so the curve is stable across renders. */
function mulberry32(seed) {
  let a = seed;
  return () => {
    a |= 0;
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/**
 * Stylised 30-day equity curve. The shape is decorative (the backend keeps
 * no equity history yet) but it is anchored to the real current net worth —
 * the curve always ends at `netWorth`.
 */
export default function EquityChart({ netWorth }) {
  const { line, area, gridLabels, endX, endY } = useMemo(() => {
    const rnd = mulberry32(47);
    const pts = [];
    let v = 86;
    for (let i = 0; i < 41; i++) {
      pts.push(v);
      v = Math.max(80, v + (rnd() - 0.42) * 3.2);
    }
    const W = 800;
    const H = 260;
    const hi = Math.max(...pts);
    const lo = Math.min(...pts);
    const x = (i) => (i * (W - 50)) / (pts.length - 1);
    const y = (val) => 14 + (H - 36) * (1 - (val - lo) / (hi - lo));

    const line = pts
      .map((p, i) => (i ? "L" : "M") + x(i).toFixed(1) + " " + y(p).toFixed(1))
      .join(" ");
    const area = line + ` L${x(pts.length - 1).toFixed(1)} ${H} L0 ${H} Z`;

    // grid labels scale so the last point reads as the real net worth
    const scale = netWorth && pts[pts.length - 1] ? netWorth / pts[pts.length - 1] : 1000;
    const gridLabels = [0, 1, 2, 3].map((g) => {
      const gy = 14 + (H - 36) * (g / 3);
      const val = (hi - (hi - lo) * (g / 3)) * scale;
      return { gy, label: "$" + Math.round(val).toLocaleString() };
    });

    return { line, area, gridLabels, endX: x(pts.length - 1), endY: y(pts[pts.length - 1]) };
  }, [netWorth]);

  return (
    <svg
      viewBox="0 0 800 260"
      preserveAspectRatio="none"
      style={{ position: "absolute", inset: 0, width: "100%", height: "100%" }}
    >
      {gridLabels.map((g, i) => (
        <g key={i}>
          <line x1="0" x2="750" y1={g.gy} y2={g.gy} stroke="#222a37" strokeDasharray="2 5" />
          <text
            x="756"
            y={g.gy + 3}
            fill="#566070"
            fontFamily="'JetBrains Mono',monospace"
            fontSize="10.5"
          >
            {g.label}
          </text>
        </g>
      ))}
      <path
        d={area}
        fill="rgba(53,192,142,.09)"
        style={{ opacity: 0, animation: "fadein 1.2s .9s ease forwards" }}
      />
      <path
        d={line}
        fill="none"
        stroke="#35c08e"
        strokeWidth="2"
        strokeLinecap="round"
        strokeLinejoin="round"
        style={{
          strokeDasharray: 1700,
          strokeDashoffset: 1700,
          animation: "drawline 1.9s .25s cubic-bezier(.4,0,.2,1) forwards",
        }}
      />
      <circle
        cx={endX}
        cy={endY}
        r="4"
        fill="#35c08e"
        style={{ opacity: 0, animation: "fadein .5s 2.1s ease forwards" }}
      />
      <circle
        cx={endX}
        cy={endY}
        r="9"
        fill="none"
        stroke="rgba(53,192,142,.4)"
        style={{
          opacity: 0,
          animation: "fadein .5s 2.1s ease forwards, pulse-soft 2.2s 2.3s ease-in-out infinite",
        }}
      />
    </svg>
  );
}
