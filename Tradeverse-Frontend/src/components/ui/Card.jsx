/**
 * Panel card with the terminal look. `delay` staggers the entrance rise.
 * `terminal` switches to the darker log background.
 */
export function Card({ children, className = "", delay = 0.04, terminal = false, style }) {
  return (
    <section
      className={`${terminal ? "bg-term" : "bg-panel"} border border-edge rounded-[14px] anim-rise min-w-0 transition-colors duration-300 ${className}`}
      style={{ "--d": `${delay}s`, ...style }}
    >
      {children}
    </section>
  );
}

/** Uppercase card heading row: title left, optional chip right. */
export function CardHead({ title, chip, className = "" }) {
  return (
    <div className={`flex items-center justify-between mb-4 ${className}`}>
      <h2 className="text-[13px] font-semibold tracking-[0.08em] uppercase text-mut m-0">
        {title}
      </h2>
      {chip}
    </div>
  );
}

const CHIP_TONES = {
  neutral: "border-edge2 text-mut",
  amber: "border-amber/35 text-amber bg-amber/10",
  up: "border-up/35 text-up bg-up/10",
  down: "border-down/35 text-down bg-down/10",
};

/** Small mono pill. tone: neutral | amber | up | down */
export function Chip({ children, tone = "neutral", className = "" }) {
  return (
    <span
      className={`font-mono text-[10.5px] px-[9px] py-[3px] rounded-full border whitespace-nowrap ${CHIP_TONES[tone] || CHIP_TONES.neutral} ${className}`}
    >
      {children}
    </span>
  );
}
