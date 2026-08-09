import { useState } from "react";
import { Search } from "lucide-react";
import { Card, CardHead, Chip, PageHeader } from "../../components/ui/Card";
import Sparkline from "../../components/charts/Sparkline";
import TradingChart from "../../components/TradingChart";
import { POPULAR_STOCKS } from "../../constants/markets";
import { fmtUsd, fmtPct } from "../../lib/format";

const TIMEFRAMES = [
  { label: "1D", interval: "D" },
  { label: "1W", interval: "W" },
  { label: "1M", interval: "M" },
  { label: "1Y", interval: "12M" },
];

// Sample headlines illustrating the FinBERT pipeline (presentation only —
// live headline scoring happens inside the AI service during predict calls).
const SAMPLE_HEADLINES = [
  {
    text: "NVIDIA beats on data-center revenue; full-year guidance raised",
    meta: "Reuters · NVDA",
    score: 0.86,
  },
  {
    text: "Fed minutes signal patience on rate cuts through the summer",
    meta: "Bloomberg · SPY",
    score: -0.12,
  },
  {
    text: "Tesla Berlin output hits record ahead of Q2 delivery report",
    meta: "FT · TSLA",
    score: 0.54,
  },
  {
    text: "Coinbase faces renewed scrutiny over staking products",
    meta: "WSJ · COIN",
    score: -0.61,
  },
];

function sentimentTone(score) {
  if (score >= 0.4) return { chip: "mint", bar: "var(--tv-up)", label: "bullish" };
  if (score <= -0.4) return { chip: "bear", bar: "var(--tv-down)", label: "bearish" };
  return { chip: "stone", bar: "var(--tv-faint)", label: "neutral" };
}

export default function Markets({
  activeSymbol,
  setActiveSymbol,
  livePrices,
  tradeQuantity,
  setTradeQuantity,
  onBuy,
  onSell,
  logs,
}) {
  const [search, setSearch] = useState("");
  const [tf, setTf] = useState("D");

  const livePrice = livePrices[activeSymbol] ?? null;
  const baseRow = POPULAR_STOCKS.find((s) => s.symbol === activeSymbol);
  const chg = baseRow?.chg ?? 0;
  const qty = Math.max(0, Number(tradeQuantity) || 0);
  const estCost = livePrice != null ? qty * Number(livePrice) : null;

  // Inline fill feedback — surface the most recent order-related log line.
  // (Plain derivation; the React Compiler memoizes this automatically.)
  let fillNote = null;
  for (let i = logs.length - 1; i >= 0; i--) {
    const l = logs[i];
    if (l.includes("SUCCESS") || l.includes("REJECTED") || l.includes("FILLED")) {
      fillNote = { text: l.replace(/^>\s*/, ""), err: l.includes("REJECTED") || l.includes("ERROR") };
      break;
    }
    if (l.includes("Executing")) {
      fillNote = { text: l.replace(/^>\s*/, ""), err: false };
      break;
    }
  }

  const submitSearch = (e) => {
    e.preventDefault();
    const sym = search.trim().toUpperCase();
    if (sym) {
      setActiveSymbol(sym);
      setSearch("");
    }
  };

  return (
    <div>
      <PageHeader eyebrow={`Live book · ${POPULAR_STOCKS.length} symbols`} lead="Trade the tape," accent="not the noise." />

      <div className="flex flex-wrap gap-4">
        {/* ── watchlist ─────────────────────────────────────────────── */}
        <Card delay={0.08} className="flex-[1_1_320px] p-[18px]">
          <CardHead
            title="Watchlist"
            chip={<Chip>7d</Chip>}
            titleClass="text-base"
            className="px-2.5 pt-2 !mb-3.5"
          />
          <form onSubmit={submitSearch} className="relative mb-2 px-0.5">
            <Search
              aria-hidden="true"
              className="absolute left-3.5 top-1/2 -translate-y-1/2 h-3.5 w-3.5 text-faint"
            />
            <input
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search ticker…"
              aria-label="Search ticker"
              className="w-full bg-subtle border border-line rounded-full pl-10 pr-4 py-2.5 text-[12.5px] uppercase font-mono text-ink placeholder:normal-case placeholder:font-sans placeholder:text-faint focus:outline-none focus:border-accent transition-colors duration-200"
            />
          </form>
          <div className="flex flex-col max-h-[560px] overflow-y-auto">
            {POPULAR_STOCKS.map(({ symbol, name, base, chg: rowChg }) => {
              const live = livePrices[symbol];
              const active = activeSymbol === symbol;
              return (
                <button
                  key={symbol}
                  type="button"
                  onClick={() => setActiveSymbol(symbol)}
                  className={`flex items-center gap-3 w-full border-0 p-[11px_10px] cursor-pointer text-left rounded-xl transition-colors duration-200 ${active ? "bg-hover" : "bg-transparent hover:bg-hover"}`}
                >
                  <span className="flex-1 min-w-0">
                    <span className="block text-ink font-medium text-sm tracking-[-0.01em]">
                      {symbol}
                    </span>
                    <span className="block text-faint text-[11.5px] truncate">{name}</span>
                  </span>
                  <Sparkline symbol={symbol} up={rowChg >= 0} />
                  <span className="text-right shrink-0">
                    <span className="block font-mono text-[12.5px] text-ink tabular-nums">
                      {(live != null ? Number(live) : base).toFixed(2)}
                    </span>
                    <span
                      className={`block font-mono text-[11px] ${rowChg >= 0 ? "text-up" : "text-down"}`}
                    >
                      {fmtPct(rowChg)}
                    </span>
                  </span>
                </button>
              );
            })}
          </div>
        </Card>

        {/* ── chart + trade ticket ──────────────────────────────────── */}
        <Card delay={0.15} className="flex-[2.2_1_470px] min-h-[520px] flex flex-col p-[26px]">
          <div className="flex items-baseline gap-4 flex-wrap">
            <span className="text-[32px] font-medium tracking-[-0.035em] text-ink">
              {activeSymbol}
            </span>
            <span
              className={`font-mono text-[20px] font-bold tabular-nums ${chg >= 0 ? "text-up" : "text-down"}`}
            >
              {livePrice != null ? fmtUsd(livePrice) : "…"}
            </span>
            <span className={`font-mono text-[12.5px] ${chg >= 0 ? "text-up" : "text-down"}`}>
              {baseRow ? fmtPct(chg) : "live quote"}
            </span>
            <span className="ml-auto flex gap-1.5">
              {TIMEFRAMES.map(({ label, interval }) => {
                const on = tf === interval;
                return (
                  <button
                    key={interval}
                    type="button"
                    onClick={() => setTf(interval)}
                    className={`border rounded-full font-mono text-[11.5px] px-[13px] py-1.5 cursor-pointer transition-colors duration-200 hover:border-accent ${on ? "border-ink bg-ink text-card" : "border-line-strong bg-transparent text-muted"}`}
                  >
                    {label}
                  </button>
                );
              })}
            </span>
          </div>

          <div className="flex-1 mt-5 relative min-h-[300px] overflow-hidden rounded-[14px] border border-line">
            <TradingChart symbol={activeSymbol} interval={tf} />
          </div>

          <div className="flex items-center gap-3 mt-6 pt-[22px] border-t border-line flex-wrap">
            <span className="flex items-center border border-line-strong rounded-full overflow-hidden bg-subtle transition-colors duration-500">
              <button
                type="button"
                onClick={() => setTradeQuantity(Math.max(1, qty - 1))}
                aria-label="Decrease quantity"
                className="w-[38px] h-11 bg-transparent border-0 text-muted text-[17px] hover:text-ink transition-colors duration-200 cursor-pointer"
              >
                −
              </button>
              <input
                value={tradeQuantity}
                onChange={(e) => setTradeQuantity(e.target.value.replace(/[^0-9]/g, ""))}
                inputMode="numeric"
                aria-label="Order quantity"
                className="w-14 h-11 bg-transparent border-0 text-ink text-center font-mono text-[15px] outline-none"
              />
              <button
                type="button"
                onClick={() => setTradeQuantity(qty + 1)}
                aria-label="Increase quantity"
                className="w-[38px] h-11 bg-transparent border-0 text-muted text-[17px] hover:text-ink transition-colors duration-200 cursor-pointer"
              >
                +
              </button>
            </span>
            <button
              type="button"
              onClick={onBuy}
              disabled={livePrice == null || qty < 1}
              className="border-0 cursor-pointer rounded-full px-[26px] h-11 text-[11.5px] font-bold tracking-[0.14em] uppercase bg-ink text-card transition-[transform,box-shadow,background-color,color] duration-200 hover:bg-up hover:text-white hover:shadow-[0_10px_24px_rgba(18,133,92,0.28)] active:scale-[0.97] disabled:opacity-50 disabled:cursor-not-allowed disabled:hover:bg-ink disabled:hover:text-card disabled:hover:shadow-none"
            >
              Buy {activeSymbol}
            </button>
            <button
              type="button"
              onClick={onSell}
              disabled={livePrice == null || qty < 1}
              className="border border-line-strong cursor-pointer rounded-full px-[26px] h-11 text-[11.5px] font-bold tracking-[0.14em] uppercase bg-transparent text-down transition-[background-color,border-color,transform] duration-200 hover:bg-soft-down hover:border-soft-down-line active:scale-[0.97] disabled:opacity-50 disabled:cursor-not-allowed"
            >
              Sell
            </button>
            <span className="font-mono text-[11.5px] text-faint ml-auto">
              {estCost != null ? `est. cost ${fmtUsd(estCost)}` : "fetching quote…"}
            </span>
          </div>
          <div
            className={`font-mono text-[11.5px] mt-3 min-h-4 ${fillNote?.err ? "text-down" : "text-faint"}`}
          >
            {fillNote?.text || ""}
          </div>
        </Card>

        {/* ── sentiment ─────────────────────────────────────────────── */}
        <Card delay={0.24} className="flex-[1_1_100%] p-[26px]">
          <CardHead
            title="Headline sentiment"
            chip={<Chip>FinBERT · sample scoring</Chip>}
            className="!mb-5"
          />
          <div className="grid grid-cols-[repeat(auto-fit,minmax(230px,1fr))] gap-3.5">
            {SAMPLE_HEADLINES.map((h, i) => {
              const tone = sentimentTone(h.score);
              const width = Math.round(Math.abs(h.score) * 100);
              return (
                <div
                  key={i}
                  className="border border-line rounded-[15px] p-[18px] bg-subtle transition-[transform,border-color,background-color] duration-300 hover:-translate-y-[3px] hover:border-line-strong"
                >
                  <Chip tone={tone.chip} className="!text-[10.5px] !px-[11px] !py-1 inline-block mb-3">
                    {h.score >= 0 ? "+" : "−"}
                    {Math.abs(h.score).toFixed(2)} {tone.label}
                  </Chip>
                  <div className="text-sm leading-[1.45] tracking-[-0.01em] text-ink">{h.text}</div>
                  <div className="font-mono text-[11px] text-faint mt-3 mb-[11px]">{h.meta}</div>
                  <div className="h-[3px] rounded bg-line overflow-hidden">
                    <span
                      className="block h-full rounded anim-grow"
                      style={{ width: `${width}%`, background: tone.bar, "--d": `${0.45 + i * 0.1}s` }}
                    />
                  </div>
                </div>
              );
            })}
          </div>
        </Card>
      </div>
    </div>
  );
}
