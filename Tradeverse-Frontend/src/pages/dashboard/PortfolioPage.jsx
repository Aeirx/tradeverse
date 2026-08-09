import { Card, CardHead, Chip, PageHeader } from "../../components/ui/Card";
import DonutChart from "../../components/charts/DonutChart";
import Sparkline from "../../components/charts/Sparkline";
import { DONUT_COLORS, CASH_COLOR } from "../../lib/palette";
import { useCountUp } from "../../hooks/useCountUp";
import { nameFor } from "../../constants/markets";
import { fmtUsd, fmtUsdSigned } from "../../lib/format";

export default function PortfolioPage({ balance, portfolio, livePrices }) {
  const k = useCountUp();

  const holdings = (portfolio || [])
    .filter((h) => h.stockSymbol && Number(h.quantity) > 0)
    .map((h) => {
      const shares = Number(h.quantity);
      const avg = Number(h.averagePrice || 0);
      const live = livePrices[h.stockSymbol] != null ? Number(livePrices[h.stockSymbol]) : null;
      const value = live != null ? shares * live : shares * avg;
      const pnl = live != null ? (live - avg) * shares : null;
      const pnlPct = live != null && avg > 0 ? (live / avg - 1) * 100 : null;
      return { symbol: h.stockSymbol, shares, avg, live, value, pnl, pnlPct };
    });

  const invested = holdings.reduce((a, h) => a + h.value, 0);
  const unreal = holdings.reduce((a, h) => a + (h.pnl ?? 0), 0);
  const cash = balance ?? 0;
  const net = cash + invested;
  const loading = balance === null;

  const segments = [
    ...holdings.map((h, i) => ({
      label: h.symbol,
      value: h.value,
      color: DONUT_COLORS[i % DONUT_COLORS.length],
    })),
    { label: "Cash", value: cash, color: CASH_COLOR },
  ];

  const stat = (label, value, delay, valueClass = "text-ink") => (
    <Card delay={delay} className="min-w-0 px-6 py-[22px]">
      <div className="text-[13px] text-muted">{label}</div>
      <div
        className={`text-[clamp(26px,2.6vw,34px)] font-medium tracking-[-0.035em] mt-2.5 tabular-nums ${valueClass}`}
      >
        {value}
      </div>
    </Card>
  );

  return (
    <div>
      <PageHeader
        eyebrow="Holdings · live session"
        lead="Everything you own,"
        accent="in one glance."
      />

      <div className="grid grid-cols-[repeat(auto-fit,minmax(215px,1fr))] gap-4">
        {stat("Invested", loading ? "…" : fmtUsd(invested * k), 0.06)}
        {stat("Cash", loading ? "…" : fmtUsd(cash * k), 0.12)}
        {stat(
          "Unrealized P&L",
          loading ? "…" : fmtUsdSigned(unreal * k),
          0.18,
          unreal >= 0 ? "text-up" : "text-down"
        )}
        {stat("Open positions", loading ? "…" : holdings.length, 0.24)}
      </div>

      <div className="flex flex-wrap gap-4 mt-4">
        {/* allocation donut */}
        <Card delay={0.32} className="flex-[1_1_300px] p-[26px]">
          <CardHead title="Allocation" chip={<Chip>incl. cash</Chip>} className="!mb-1.5" />
          <div
            className="relative grid place-items-center py-3.5"
            style={{ opacity: 0, animation: "fadein .9s .5s ease forwards" }}
          >
            <DonutChart segments={segments} />
            <div className="absolute text-center">
              <div className="font-mono text-base font-bold tabular-nums text-ink">
                {loading ? "…" : fmtUsd(net)}
              </div>
              <div className="text-[10px] tracking-[0.16em] uppercase text-faint mt-1">
                net worth
              </div>
            </div>
          </div>
          <div className="flex flex-col gap-[11px] mt-4">
            {segments.map((s, i) => (
              <div key={i} className="flex items-center gap-[11px] text-[13px]">
                <span
                  className="w-[9px] h-[9px] rounded-[3px] shrink-0"
                  style={{ background: s.color }}
                />
                <span className="text-ink">{s.label}</span>
                <span className="ml-auto font-mono text-faint">
                  {net > 0 ? ((s.value / net) * 100).toFixed(1) : "0.0"}%
                </span>
              </div>
            ))}
          </div>
        </Card>

        {/* holdings table */}
        <Card delay={0.4} className="flex-[2_1_480px] p-[26px] overflow-x-auto">
          <CardHead
            title="Holdings"
            chip={<Chip>{loading ? "loading…" : `${fmtUsd(invested)} invested`}</Chip>}
            className="!mb-[18px]"
          />
          {holdings.length === 0 ? (
            <p className="text-muted text-[13px]">
              Your book is empty. Place a trade on the Markets desk to begin.
            </p>
          ) : (
            <div className="min-w-[620px]">
              <div className="grid grid-cols-[1.6fr_.6fr_.9fr_.9fr_1.4fr_.8fr] gap-x-3 pb-3 border-b border-line text-[10.5px] tracking-[0.14em] uppercase text-faint">
                <span>Asset</span>
                <span>Shares</span>
                <span>Avg</span>
                <span>Live</span>
                <span>Return</span>
                <span>7 days</span>
              </div>
              {holdings.map((h) => (
                <div
                  key={h.symbol}
                  className="grid grid-cols-[1.6fr_.6fr_.9fr_.9fr_1.4fr_.8fr] gap-x-3 items-center py-[15px] border-b border-line-soft tabular-nums transition-colors duration-200 hover:bg-subtle"
                >
                  <span>
                    <span className="block font-medium text-[14.5px] tracking-[-0.01em] text-ink">
                      {h.symbol}
                    </span>
                    <span className="block text-[11.5px] text-faint truncate">
                      {nameFor(h.symbol)}
                    </span>
                  </span>
                  <span className="font-mono text-[13px] text-ink">{h.shares}</span>
                  <span className="font-mono text-[13px] text-faint">{fmtUsd(h.avg)}</span>
                  <span className="font-mono text-[13px] text-ink">
                    {h.live != null ? fmtUsd(h.live) : "…"}
                  </span>
                  <span
                    className={`font-mono text-[13px] ${h.pnl == null ? "text-faint" : h.pnl >= 0 ? "text-up" : "text-down"}`}
                  >
                    {h.pnl != null ? `${fmtUsdSigned(h.pnl)} (${h.pnlPct.toFixed(1)}%)` : "—"}
                  </span>
                  <Sparkline symbol={h.symbol} up={(h.pnl ?? 0) >= 0} width={70} height={24} />
                </div>
              ))}
            </div>
          )}
        </Card>
      </div>
    </div>
  );
}
