const ARC_LEN = 251.3; // length of the 80-radius semicircle path

const colorFor = (signal) => {
  if (!signal) return "#f2a93b";
  if (signal.includes("BUY")) return "#35c08e";
  if (signal.includes("SELL")) return "#e25c5c";
  return "#f2a93b";
};

/**
 * Semicircular conviction gauge driven by the last AI signal.
 * `signal` BUY/SELL/HOLD (or null before the first run), `confidence` 0–100.
 */
export default function ConvictionDial({ signal, confidence = 0, width = 190, isRunning = false }) {
  const col = colorFor(signal);
  const offset = ARC_LEN * (1 - Math.min(100, Math.max(0, confidence)) / 100);
  const label = isRunning ? "…" : signal || "READY";
  const sub = isRunning
    ? "asking the engine…"
    : confidence
      ? `${Number(confidence).toFixed(1)}% confidence`
      : "awaiting run";

  return (
    <svg
      viewBox="0 0 190 158"
      style={{ width, maxWidth: "100%", height: "auto", display: "block", overflow: "visible" }}
    >
      <path
        d="M20 98 A 80 80 0 0 1 170 98"
        fill="none"
        stroke="#222a37"
        strokeWidth="9"
        strokeLinecap="round"
      />
      <path
        d="M20 98 A 80 80 0 0 1 170 98"
        fill="none"
        stroke={col}
        strokeWidth="9"
        strokeLinecap="round"
        style={{
          strokeDasharray: ARC_LEN,
          strokeDashoffset: offset,
          transition: "stroke-dashoffset 1.1s cubic-bezier(.5,0,.2,1), stroke .4s",
          filter: `drop-shadow(0 0 6px ${col}73)`,
        }}
      />
      <text
        x="95"
        y="134"
        textAnchor="middle"
        fontFamily="'Fraunces',serif"
        fontStyle="italic"
        fontSize="26"
        fill={col}
        style={{ transition: "fill .4s" }}
      >
        {label}
      </text>
      <text
        x="95"
        y="153"
        textAnchor="middle"
        fontFamily="'JetBrains Mono',monospace"
        fontSize="10"
        fill="#7e8795"
      >
        {sub}
      </text>
    </svg>
  );
}
