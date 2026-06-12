import { POPULAR_STOCKS } from "../../constants/markets";
import { fmtPct } from "../../lib/format";

/**
 * Scrolling ticker tape. Prices fall back to decorative baseline values and
 * are overridden by live quotes wherever we have them; the change% column is
 * indicative only (the price API returns spot prices, not daily deltas).
 */
export default function TickerTape({ livePrices = {} }) {
  const items = POPULAR_STOCKS.map(({ symbol, base, chg }) => {
    const live = livePrices[symbol];
    return {
      symbol,
      price: live != null ? Number(live) : base,
      chg,
    };
  });

  // duplicated so translateX(-50%) loops seamlessly
  const loop = [...items, ...items];

  return (
    <div className="border-b border-line overflow-hidden whitespace-nowrap shrink-0" aria-hidden="true">
      <div className="inline-flex py-[9px] anim-tape">
        {loop.map((t, i) => (
          <span key={i} className="font-mono text-[12.5px] text-mut mr-[42px]">
            <b className="text-fg font-medium mr-2">{t.symbol}</b>
            {t.price.toFixed(2)}{" "}
            <span className={t.chg >= 0 ? "text-up" : "text-down"}>
              {t.chg >= 0 ? "▲" : "▼"}
              {fmtPct(Math.abs(t.chg)).replace("+", "")}
            </span>
          </span>
        ))}
      </div>
    </div>
  );
}
