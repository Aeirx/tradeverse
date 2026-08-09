const ARC_LEN = 251.3; // length of the 80-radius semicircle path

const colorFor = (signal) => {
  if (!signal) return "var(--tv-accent)";
  if (signal.includes("BUY")) return "var(--tv-up)";
  if (signal.includes("SELL")) return "var(--tv-down)";
  return "var(--tv-accent)";
};

/**
 * Semicircular conviction gauge driven by the last AI signal.
 * `signal` BUY/SELL/HOLD (or null before the first run), `confidence` 0–100.
 */
export default function ConvictionDial({ signal, confidence = 0, width = 200, isRunning = false }) {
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
      viewBox="0 0 190 162"
      style={{ width, maxWidth: "100%", height: "auto", display: "block", overflow: "visible" }}
    >
      <path
        d="M20 98 A 80 80 0 0 1 170 98"
        fill="none"
        strokeWidth="10"
        strokeLinecap="round"
        style={{ stroke: "var(--tv-track)", transition: "stroke .45s ease" }}
      />
      <path
        d="M20 98 A 80 80 0 0 1 170 98"
        fill="none"
        strokeWidth="10"
        strokeLinecap="round"
        style={{
          stroke: col,
          strokeDasharray: ARC_LEN,
          strokeDashoffset: offset,
          transition: "stroke-dashoffset 1.1s cubic-bezier(.5,0,.2,1), stroke .45s ease",
        }}
      />
      <text
        x="95"
        y="136"
        textAnchor="middle"
        fontFamily="'DM Sans', sans-serif"
        fontSize="30"
        fontWeight="500"
        letterSpacing="-1"
        style={{ fill: col, transition: "fill .45s ease" }}
      >
        {label}
      </text>
      <text
        x="95"
        y="157"
        textAnchor="middle"
        fontFamily="'JetBrains Mono', monospace"
        fontSize="10.5"
        style={{ fill: "var(--tv-faint)", transition: "fill .45s ease" }}
      >
        {sub}
      </text>
    </svg>
  );
}
