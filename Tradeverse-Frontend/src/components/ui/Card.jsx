/**
 * Surface card. `delay` staggers the entrance rise; `lift` adds the hover
 * raise used on the stat rows; `terminal` switches to the dark log panel
 * (which stays dark in both themes by design).
 */
export function Card({
  children,
  className = "",
  delay = 0.04,
  terminal = false,
  lift = false,
  style,
}) {
  return (
    <section
      className={`min-w-0 rounded-[18px] anim-rise transition-[background-color,border-color,transform,box-shadow] duration-300 ${
        terminal ? "bg-panel" : "bg-card border border-line"
      } ${lift ? "hover:-translate-y-[3px] hover:shadow-[0_14px_34px_var(--tv-lift)]" : ""} ${className}`}
      style={{ "--d": `${delay}s`, ...style }}
    >
      {children}
    </section>
  );
}

/** Card heading row: title left, optional chip right. */
export function CardHead({
  title,
  chip,
  terminal = false,
  titleClass = "text-[22px]",
  className = "",
}) {
  return (
    <div className={`flex items-center justify-between gap-3 flex-wrap mb-4 ${className}`}>
      <h2
        className={`${titleClass} font-medium tracking-[-0.03em] m-0 ${terminal ? "text-panel-ink" : "text-ink"}`}
      >
        {title}
      </h2>
      {chip}
    </div>
  );
}

const CHIP_TONES = {
  outline: "border border-line text-faint",
  panel: "border border-panel-line text-panel-faint",
  mint: "bg-mint text-mint-fg",
  bear: "bg-bear text-bear-fg",
  stone: "bg-stone text-muted",
  accent: "bg-accent text-white",
};

/** Small mono pill. tone: outline | panel | mint | bear | stone | accent */
export function Chip({ children, tone = "outline", className = "" }) {
  return (
    <span
      className={`font-mono text-[11px] px-3 py-[5px] rounded-full whitespace-nowrap transition-colors duration-500 ${CHIP_TONES[tone] || CHIP_TONES.outline} ${className}`}
    >
      {children}
    </span>
  );
}

/**
 * Page masthead: uppercase eyebrow, oversized headline where the closing
 * phrase carries the accent, plus an optional right-hand slot.
 */
export function PageHeader({ eyebrow, lead, accent, aside, className = "" }) {
  return (
    <div
      className={`flex items-end justify-between flex-wrap gap-4 mb-9 anim-rise ${className}`}
      style={{ "--d": "0.02s" }}
    >
      <div className="min-w-0">
        <div className="text-[11px] font-medium tracking-[0.18em] uppercase text-faint mb-3.5">
          {eyebrow}
        </div>
        <h1 className="text-[clamp(30px,4.2vw,50px)] font-normal leading-[1.04] tracking-[-0.035em] m-0 max-w-[16ch] text-pretty text-ink">
          {lead} <span className="text-accent">{accent}</span>
        </h1>
      </div>
      {aside}
    </div>
  );
}

const TILE_TONES = {
  peach: "bg-peach",
  mint: "bg-mint",
  sky: "bg-sky",
  stone: "bg-stone",
};

/**
 * Headline metric card: label + pastel icon tile, a big number, and a
 * supporting line. tone: peach | mint | sky | stone
 */
export function StatCard({ label, icon: Icon, tone = "stone", value, valueClass = "", note, delay }) {
  return (
    <Card delay={delay} lift className="p-6">
      <div className="flex items-start justify-between gap-3 mb-6">
        <h2 className="text-[13px] font-medium text-muted m-0">{label}</h2>
        <span
          className={`w-10 h-10 rounded-[13px] grid place-items-center shrink-0 transition-colors duration-500 ${TILE_TONES[tone] || TILE_TONES.stone}`}
        >
          {Icon ? <Icon aria-hidden="true" className="h-[17px] w-[17px] text-ink" /> : null}
        </span>
      </div>
      <div
        className={`text-[clamp(26px,2.9vw,36px)] font-medium tracking-[-0.035em] tabular-nums leading-none ${valueClass || "text-ink"}`}
      >
        {value}
      </div>
      {note ? <div className="text-[13px] text-faint mt-2.5">{note}</div> : null}
    </Card>
  );
}
