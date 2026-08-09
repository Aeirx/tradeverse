/**
 * Brand mark: a 2×2 block grid whose bottom-right tile carries the accent,
 * plus the lowercase wordmark. `size` scales the wordmark only.
 */
export default function Logo({ size = 20, showWordmark = true, className = "" }) {
  return (
    <span className={`flex items-center gap-2.5 ${className}`}>
      <span
        aria-hidden="true"
        className="grid items-end gap-[3px]"
        style={{ gridTemplateColumns: "9px 13px", gridTemplateRows: "9px 13px" }}
      >
        <span className="w-[9px] h-[9px] rounded-[2px] bg-ink transition-colors duration-500" />
        <span className="w-[13px] h-[9px] rounded-[2px] bg-ink transition-colors duration-500" />
        <span className="w-[9px] h-[13px] rounded-[2px] bg-ink transition-colors duration-500" />
        <span className="w-[13px] h-[13px] rounded-[3px] bg-accent" />
      </span>
      {showWordmark && (
        <span
          className="font-bold tracking-[-0.035em] text-ink leading-none"
          style={{ fontSize: size }}
        >
          tradeverse
        </span>
      )}
    </span>
  );
}
