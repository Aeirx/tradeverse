import { useState } from "react";
import { Search } from "lucide-react";
import { Card, CardHead, Chip } from "../../components/ui/Card";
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
  if (score >= 0.4) return { color: "#35c08e", label: "bullish" };
  if (score <= -0.4) return { color: "#e25c5c", label: "bearish" };
  return { color: "#f2a93b", label: "neutral" };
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
    <div className="flex flex-wrap gap-[18px]">
      {/* ── watchlist ─────────────────────────────────────────────── */}
      <Card delay={0.05} className="flex-[1_1_300px] p-[18px]">
        <CardHead
          title="Watchlist"
          chip={<Chip>{POPULAR_STOCKS.length} symbols</Chip>}
          className="px-2.5 pt-1 !mb-3"
        />
        <form onSubmit={submitSearch} className="relative mb-2 px-0.5">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-3.5 w-3.5 text-dim" />
          <input
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search ticker…"
            className="w-full bg-panel2 border border-line rounded-[9px] pl-9 pr-3 py-2 text-[12.5px] uppercase font-mono text-fg placeholder:normal-case placeholder:font-sans placeholder:text-dim focus:outline-none focus:border-edge2 transition-colors"
          />
        </form>
        <div className="flex flex-col max-h-[520px] overflow-y-auto">
          {POPULAR_STOCKS.map(({ symbol, name, base, chg }) => {
            const live = livePrices[symbol];
            const active = activeSymbol === symbol;
            return (
              <button
                key={symbol}
                onClick={() => setActiveSymbol(symbol)}
                className={`flex items-center gap-2.5 w-full border-0 p-2.5 cursor-pointer text-left rounded-[9px] transition-colors duration-150 ${active ? "bg-hover" : "bg-transparent hover:bg-hover"}`}
              >
                <span className="flex-1 min-w-0">
                  <span className="block text-fg font-semibold text-[13.5px] font-sans">{symbol}</span>
                  <span className="block text-dim text-[11px] font-sans truncate">{name}</span>
                </span>
                <Sparkline symbol={symbol} up={chg >= 0} />
                <span className="text-right shrink-0">
                  <span className="block font-mono text-[12.5px] text-fg tabular-nums">
                    {(live != null ? Number(live) : base).toFixed(2)}
                  </span>
                  <span className={`block font-mono text-[11px] ${chg >= 0 ? "text-up" : "text-down"}`}>
                    {chg >= 0 ? "▲ " : "▼ "}
                    {Math.abs(chg).toFixed(2)}%
                  </span>
                </span>
              </button>
            );
          })}
        </div>
      </Card>

      {/* ── chart + trade ticket ──────────────────────────────────── */}
      <Card delay={0.12} className="flex-[2.2_1_460px] min-h-[480px] flex flex-col p-[22px]">
        <div className="flex items-baseline gap-3.5 flex-wrap">
          <span className="font-display text-[30px] font-[560] text-fg">{activeSymbol}</span>
          <span
            className={`font-mono text-[21px] font-bold tabular-nums ${chg >= 0 ? "text-up" : "text-down"}`}
          >
            {livePrice != null ? fmtUsd(livePrice) : "…"}
          </span>
          <span className={`font-mono text-[12.5px] ${chg >= 0 ? "text-up" : "text-down"}`}>
            {baseRow ? `${chg >= 0 ? "▲" : "▼"} ${fmtPct(chg)}` : "live quote"}
          </span>
          <span className="ml-auto flex gap-1">
            {TIMEFRAMES.map(({ label, interval }) => {
              const on = tf === interval;
              return (
                <button
                  key={interval}
                  onClick={() => setTf(interval)}
                  className={`border rounded-[7px] font-mono text-[11.5px] px-[9px] py-1 transition-colors duration-150 cursor-pointer hover:text-amber ${on ? "border-edge2 bg-hover text-amber" : "border-transparent bg-transparent text-dim"}`}
                >
                  {label}
                </button>
              );
            })}
          </span>
        </div>

        <div className="flex-1 mt-4 relative min-h-[300px] overflow-hidden rounded-[10px] border border-line">
          <TradingChart symbol={activeSymbol} interval={tf} />
        </div>

        <div className="flex items-center gap-3 mt-[18px] pt-[18px] border-t border-edge flex-wrap">
          <span className="flex items-center border border-edge2 rounded-[9px] overflow-hidden">
            <button
              onClick={() => setTradeQuantity(Math.max(1, qty - 1))}
              className="w-[34px] h-[38px] bg-hover border-0 text-mut text-base hover:text-fg transition-colors cursor-pointer"
            >
              −
            </button>
            <input
              value={tradeQuantity}
              onChange={(e) => setTradeQuantity(e.target.value.replace(/[^0-9]/g, ""))}
              inputMode="numeric"
              className="w-[58px] h-[38px] bg-transparent border-0 text-fg text-center font-mono text-[14.5px] outline-none"
            />
            <button
              onClick={() => setTradeQuantity(qty + 1)}
              className="w-[34px] h-[38px] bg-hover border-0 text-mut text-base hover:text-fg transition-colors cursor-pointer"
            >
              +
            </button>
          </span>
          <button
            onClick={onBuy}
            disabled={livePrice == null || qty < 1}
            className="border-0 rounded-[9px] px-[22px] h-[38px] font-semibold text-[13.5px] tracking-[0.03em] bg-up text-[#07130e] font-sans transition-[transform,box-shadow] duration-150 hover:shadow-[0_0_22px_rgba(53,192,142,0.35)] active:scale-[0.97] disabled:opacity-50 disabled:cursor-not-allowed cursor-pointer"
          >
            Buy {activeSymbol}
          </button>
          <button
            onClick={onSell}
            disabled={livePrice == null || qty < 1}
            className="border border-down/50 rounded-[9px] px-[22px] h-[38px] font-semibold text-[13.5px] tracking-[0.03em] bg-transparent text-down font-sans transition-[background,transform] duration-150 hover:bg-down/10 active:scale-[0.97] disabled:opacity-50 disabled:cursor-not-allowed cursor-pointer"
          >
            Sell
          </button>
          <span className="font-mono text-[11.5px] text-dim ml-auto">
            {estCost != null ? `est. cost ${fmtUsd(estCost)}` : "fetching quote…"}
          </span>
        </div>
        <div
          className={`font-mono text-[11.5px] mt-2.5 min-h-4 ${fillNote?.err ? "text-down" : "text-dim"}`}
        >
          {fillNote?.text || ""}
        </div>
      </Card>

      {/* ── sentiment ─────────────────────────────────────────────── */}
      <Card delay={0.2} className="flex-[1_1_100%] p-[22px]">
        <CardHead
          title="Headline sentiment · FinBERT"
          chip={<Chip tone="amber">sample scoring</Chip>}
        />
        <div className="grid grid-cols-[repeat(auto-fit,minmax(220px,1fr))] gap-3.5">
          {SAMPLE_HEADLINES.map((h, i) => {
            const tone = sentimentTone(h.score);
            const width = Math.round(Math.abs(h.score) * 100);
            return (
              <div
                key={i}
                className="border border-line rounded-[11px] p-4 bg-panel2 transition-colors duration-200 hover:border-edge2"
              >
                <div className="text-[13.5px] leading-[1.45] font-medium text-fg">{h.text}</div>
                <div className="font-mono text-[11px] text-dim mt-2.5 mb-3">{h.meta}</div>
                <div className="h-1 rounded bg-edge overflow-hidden">
                  <span
                    className="block h-full rounded anim-grow"
                    style={{ width: `${width}%`, background: tone.color, "--d": `${0.4 + i * 0.1}s` }}
                  />
                </div>
                <div className="font-mono text-[11px] mt-[7px]" style={{ color: tone.color }}>
                  {h.score >= 0 ? "+" : "−"}
                  {Math.abs(h.score).toFixed(2)} {tone.label}
                </div>
              </div>
            );
          })}
        </div>
      </Card>
    </div>
  );
}
