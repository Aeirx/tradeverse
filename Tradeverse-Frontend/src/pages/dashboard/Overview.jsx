import { Card, CardHead, Chip } from "../../components/ui/Card";
import LogPanel from "../../components/LogPanel";
import ConvictionDial from "../../components/charts/ConvictionDial";
import EquityChart from "../../components/charts/EquityChart";
import { useCountUp } from "../../hooks/useCountUp";
import { fmtUsd, fmtUsdSigned, fmtPct } from "../../lib/format";

export default function Overview({
  username,
  balance,
  portfolio,
  livePrices,
  aiHealth,
  lastSignal,
  isAlgoRunning,
  logs,
  onOpenEngine,
}) {
  const k = useCountUp();

  const invested = (portfolio || []).reduce((sum, h) => {
    const lp = livePrices[h.stockSymbol];
    return lp && h.quantity ? sum + Number(lp) * Number(h.quantity) : sum;
  }, 0);
  const spent = (portfolio || []).reduce(
    (sum, h) => sum + Number(h.averagePrice || 0) * Number(h.quantity || 0),
    0
  );
  const unreal = invested - spent;
  const unrealPct = spent > 0 ? (unreal / spent) * 100 : 0;
  const net = (balance ?? 0) + invested;
  const posCount = (portfolio || []).filter((h) => h.stockSymbol && h.quantity > 0).length;

  const regime = lastSignal?.regime || null;
  const aiOnline = aiHealth.status === "online";
  const aiChecking = aiHealth.status === "checking";

  return (
    <div>
      {/* page header */}
      <div className="flex items-end justify-between flex-wrap gap-3.5 mb-[26px] anim-rise" style={{ "--d": "0.02s" }}>
        <div>
          <span className="font-mono text-[11px] tracking-[0.22em] uppercase text-dim">
            Paper portfolio · Live session
          </span>
          <h1 className="font-display font-normal text-[clamp(26px,3.4vw,36px)] leading-[1.1] mt-2 mb-0 text-fg">
            Markets are open, <em className="text-amber">{username || "trader"}.</em>
          </h1>
        </div>
        <Chip tone={regime ? "up" : "neutral"} className="!text-[11.5px] !px-3 !py-[5px]">
          {regime ? `regime · ${regime.toLowerCase()}` : "regime · run engine"}
        </Chip>
      </div>

      {/* stat cards */}
      <div className="grid grid-cols-[repeat(auto-fit,minmax(225px,1fr))] gap-[18px]">
        <Card delay={0.08} className="p-[22px] relative hover:border-edge2">
          <CardHead
            title="Net worth"
            chip={
              <Chip tone={unreal >= 0 ? "up" : "down"}>
                {spent > 0 ? fmtPct(unrealPct) : "—"}
              </Chip>
            }
          />
          <div className="font-mono text-[clamp(20px,1.9vw,27px)] font-bold tabular-nums tracking-[-0.02em] text-fg">
            {balance === null ? "…" : fmtUsd(net * k)}
          </div>
          <div className="text-[12.5px] text-mut mt-[5px]">
            cash + <b className="font-semibold">{posCount} position{posCount === 1 ? "" : "s"}</b>
          </div>
          <svg width="92" height="34" viewBox="0 0 92 34" className="absolute right-[18px] bottom-4 opacity-90">
            <path
              d="M0 28 L12 24 24 26 36 18 48 20 60 12 72 14 84 6 92 8 V34 H0 Z"
              fill="#35c08e"
              opacity="0.12"
              style={{ opacity: 0, animation: "fadein 1s .8s ease forwards" }}
            />
            <path
              d="M0 28 L12 24 24 26 36 18 48 20 60 12 72 14 84 6 92 8"
              fill="none"
              stroke="#35c08e"
              strokeWidth="1.6"
              strokeLinecap="round"
              style={{ strokeDasharray: 200, strokeDashoffset: 200, animation: "drawline 1.4s .5s ease forwards" }}
            />
          </svg>
        </Card>

        <Card delay={0.15} className="p-[22px] relative hover:border-edge2">
          <CardHead title="Unrealized P&L" chip={<Chip tone="up">live</Chip>} />
          <div
            className={`font-mono text-[clamp(20px,1.9vw,27px)] font-bold tabular-nums tracking-[-0.02em] ${unreal >= 0 ? "text-up" : "text-down"}`}
          >
            {balance === null ? "…" : fmtUsdSigned(unreal * k)}
          </div>
          <div className="text-[12.5px] text-mut mt-[5px]">
            across <b className="font-semibold">{posCount} open position{posCount === 1 ? "" : "s"}</b>
          </div>
          <svg width="92" height="34" viewBox="0 0 92 34" className="absolute right-[18px] bottom-4 opacity-90">
            <path
              d="M0 22 L14 25 26 19 40 21 52 13 64 17 78 9 92 11"
              fill="none"
              stroke="#35c08e"
              strokeWidth="1.6"
              strokeLinecap="round"
              style={{ strokeDasharray: 200, strokeDashoffset: 200, animation: "drawline 1.4s .65s ease forwards" }}
            />
          </svg>
        </Card>

        <Card delay={0.22} className="p-[22px] relative hover:border-edge2">
          <CardHead
            title="AI engine"
            chip={
              <Chip tone={aiOnline ? "up" : aiChecking ? "amber" : "down"}>
                {aiOnline ? "online" : aiChecking ? "checking" : "offline"}
              </Chip>
            }
          />
          <div className="font-mono text-[17px] font-bold pt-1.5 tracking-[-0.01em] text-fg">
            Pinecone · FinBERT
          </div>
          <div className="text-[12.5px] text-mut mt-[5px]">
            {aiHealth.lastCheck ? (
              <>
                last check{" "}
                <b className="font-semibold">
                  {aiHealth.lastCheck.toLocaleTimeString("en-US", { hour12: false })}
                </b>
              </>
            ) : (
              "first check in flight…"
            )}
          </div>
        </Card>

        <Card delay={0.29} className="p-[22px] relative hover:border-edge2">
          <CardHead title="Market regime" chip={<Chip>SPY / VIX</Chip>} />
          <div className="font-display italic font-[420] text-[25px] pt-0.5 text-fg">
            {regime || "Unknown"}
          </div>
          <div className="text-[12.5px] text-mut mt-[5px]">
            {lastSignal
              ? `last read from ${lastSignal.symbol} · risk ${lastSignal.riskPct}%`
              : "run the engine to detect the regime"}
          </div>
        </Card>
      </div>

      {/* equity + conviction + activity */}
      <div className="flex flex-wrap gap-[18px] mt-[18px]">
        <Card delay={0.38} className="flex-[2_1_480px] min-h-[380px] flex flex-col p-[22px]">
          <CardHead title="Portfolio equity · 30 days" chip={<Chip>marked to paper</Chip>} className="!mb-2" />
          <div className="flex-1 relative min-h-[280px]">
            <EquityChart netWorth={net || null} />
          </div>
        </Card>

        <Card delay={0.46} className="flex-[1_1_280px] flex flex-col p-[22px]">
          <CardHead title="Conviction" chip={<Chip tone="amber">ensemble v5</Chip>} className="!mb-2.5" />
          <div className="flex justify-center pt-3.5 pb-1">
            <ConvictionDial
              signal={lastSignal?.signal}
              confidence={lastSignal?.confidence || 0}
              isRunning={isAlgoRunning}
              width={190}
            />
          </div>
          <div className="font-mono text-[11px] text-dim text-center mt-1.5">
            risk sizing{" "}
            <b className="text-mut font-medium">
              {lastSignal ? `${lastSignal.riskPct}% of capital` : "—"}
            </b>
          </div>
          <button
            onClick={onOpenEngine}
            className="mt-auto w-full h-11 rounded-[10px] border-0 relative overflow-hidden bg-gradient-to-r from-amber to-amber2 text-[#1a1206] font-semibold text-sm tracking-[0.04em] font-sans transition-[filter,box-shadow,transform] duration-200 hover:brightness-110 hover:shadow-[0_6px_24px_rgba(242,169,59,0.28)] active:scale-[0.98] cursor-pointer"
          >
            Open AI engine →
          </button>
        </Card>

        <LogPanel
          logs={logs}
          title="Recent activity"
          delay={0.54}
          className="flex-[1_1_100%]"
          height="h-[120px]"
        />
      </div>
    </div>
  );
}
