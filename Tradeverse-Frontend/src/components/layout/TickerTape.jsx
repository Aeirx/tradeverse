import { POPULAR_STOCKS } from "../../constants/markets";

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
    <div
      className="border-t border-line-strong overflow-hidden whitespace-nowrap transition-colors duration-500"
      aria-hidden="true"
    >
      <div className="inline-flex py-2 anim-tape">
        {loop.map((t, i) => (
          <span key={i} className="font-mono text-[11.5px] text-faint mr-10">
            <b className="text-ink font-medium mr-2">{t.symbol}</b>
            {t.price.toFixed(2)}{" "}
            <span className={t.chg >= 0 ? "text-up" : "text-down"}>
              {t.chg >= 0 ? "▲" : "▼"}
              {Math.abs(t.chg).toFixed(2)}%
            </span>
          </span>
        ))}
      </div>
    </div>
  );
}
