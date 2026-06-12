import { useMemo } from "react";

/** Tiny deterministic hash so each symbol gets a stable sparkline shape. */
function hash(str) {
  let h = 0;
  for (let i = 0; i < str.length; i++) h = (Math.imul(31, h) + str.charCodeAt(i)) | 0;
  return h >>> 0;
}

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

/** Decorative 56×22 sparkline, trending up or down to match the change%. */
export default function Sparkline({ symbol, up = true }) {
  const d = useMemo(() => {
    const rnd = mulberry32(hash(symbol + (up ? "+" : "-")));
    let v = up ? 16 : 6;
    let path = "M0 " + v;
    for (let i = 1; i < 12; i++) {
      v = Math.min(20, Math.max(2, v + (rnd() - (up ? 0.62 : 0.38)) * 5));
      path += " L" + ((i * 56) / 11).toFixed(1) + " " + v.toFixed(1);
    }
    return path;
  }, [symbol, up]);

  return (
    <svg width="56" height="22" viewBox="0 0 56 22" className="overflow-visible shrink-0">
      <path
        d={d}
        fill="none"
        stroke={up ? "#35c08e" : "#e25c5c"}
        strokeWidth="1.5"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}
