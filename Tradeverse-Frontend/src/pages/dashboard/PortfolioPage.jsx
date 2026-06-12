import { Card, CardHead, Chip } from "../../components/ui/Card";
import DonutChart from "../../components/charts/DonutChart";
import { DONUT_COLORS } from "../../lib/palette";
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
    { label: "Cash", value: cash, color: "#2c3543" },
  ];

  const stat = (label, value, delay, valueClass = "text-fg") => (
    <Card delay={delay} className="flex-[1_1_210px] px-[22px] py-5">
      <div className="text-xs font-semibold tracking-[0.08em] uppercase text-mut">{label}</div>
      <div className={`font-mono text-[clamp(19px,1.8vw,24px)] font-bold mt-2 tabular-nums ${valueClass}`}>
        {value}
      </div>
    </Card>
  );

  return (
    <div className="flex flex-wrap gap-[18px]">
      {stat("Invested", loading ? "…" : fmtUsd(invested * k), 0.04)}
      {stat("Cash", loading ? "…" : fmtUsd(cash * k), 0.1)}
      {stat(
        "Unrealized P&L",
        loading ? "…" : fmtUsdSigned(unreal * k),
        0.16,
        unreal >= 0 ? "text-up" : "text-down"
      )}
      {stat("Open positions", loading ? "…" : holdings.length, 0.22)}

      {/* allocation donut */}
      <Card delay={0.3} className="flex-[1_1_280px] p-[22px]">
        <CardHead title="Allocation" chip={<Chip>incl. cash</Chip>} className="!mb-2" />
        <div
          className="relative grid place-items-center py-2"
          style={{ opacity: 0, animation: "fadein .8s .5s ease forwards" }}
        >
          <DonutChart segments={segments} />
          <div className="absolute text-center">
            <div className="font-mono text-[17px] font-bold tabular-nums text-fg">
              {loading ? "…" : fmtUsd(net)}
            </div>
            <div className="font-mono text-[10px] tracking-[0.18em] uppercase text-dim mt-[3px]">
              net worth
            </div>
          </div>
        </div>
        <div className="flex flex-col gap-[9px] mt-3.5">
          {segments.map((s, i) => (
            <div key={i} className="flex items-center gap-2.5 text-[12.5px]">
              <span className="w-[9px] h-[9px] rounded-[3px] shrink-0" style={{ background: s.color }} />
              <span className="text-fg font-medium">{s.label}</span>
              <span className="ml-auto font-mono text-mut">
                {net > 0 ? ((s.value / net) * 100).toFixed(1) : "0.0"}%
              </span>
            </div>
          ))}
        </div>
      </Card>

      {/* holdings table */}
      <Card delay={0.38} className="flex-[2_1_460px] p-[22px]">
        <CardHead
          title="Holdings"
          chip={<Chip>{loading ? "loading…" : `${fmtUsd(invested)} invested`}</Chip>}
        />
        {holdings.length === 0 ? (
          <p className="text-mut text-[13px] italic font-display">
            Your vault is empty. Execute a trade on the Markets desk to begin.
          </p>
        ) : (
          <div className="overflow-x-auto">
            <div className="min-w-[560px]">
              <div className="grid grid-cols-[1.5fr_.6fr_.9fr_.9fr_1.5fr_1fr] gap-x-2.5 pb-[11px] border-b border-edge font-mono text-[10.5px] tracking-[0.16em] uppercase text-dim">
                <span>Asset</span>
                <span>Shares</span>
                <span>Avg</span>
                <span>Live</span>
                <span>Return</span>
                <span>Weight</span>
              </div>
              {holdings.map((h, i) => (
                <div
                  key={h.symbol}
                  className="grid grid-cols-[1.5fr_.6fr_.9fr_.9fr_1.5fr_1fr] gap-x-2.5 items-center py-[13px] border-b border-row tabular-nums transition-colors duration-150 hover:bg-white/[0.018]"
                >
                  <span>
                    <span className="block font-semibold text-sm text-fg">{h.symbol}</span>
                    <span className="block text-[11.5px] text-dim truncate">{nameFor(h.symbol)}</span>
                  </span>
                  <span className="font-mono text-[13px] text-fg">{h.shares}</span>
                  <span className="font-mono text-[13px] text-mut">{fmtUsd(h.avg)}</span>
                  <span className="font-mono text-[13px] text-fg">
                    {h.live != null ? fmtUsd(h.live) : "…"}
                  </span>
                  <span
                    className={`font-mono text-[13px] ${h.pnl == null ? "text-dim" : h.pnl >= 0 ? "text-up" : "text-down"}`}
                  >
                    {h.pnl != null
                      ? `${fmtUsdSigned(h.pnl)} (${h.pnlPct.toFixed(1)}%)`
                      : "—"}
                  </span>
                  <span>
                    <span className="block h-1 rounded bg-edge overflow-hidden">
                      <span
                        className="block h-full bg-amber rounded anim-grow"
                        style={{
                          width: `${invested > 0 ? ((h.value / invested) * 100).toFixed(1) : 0}%`,
                          "--d": `${0.5 + i * 0.08}s`,
                        }}
                      />
                    </span>
                  </span>
                </div>
              ))}
            </div>
          </div>
        )}
      </Card>
    </div>
  );
}
