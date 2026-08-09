import { Activity, Cpu, Gauge, Wallet } from "lucide-react";
import { Card, CardHead, Chip, PageHeader, StatCard } from "../../components/ui/Card";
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
  const loading = balance === null;

  const regime = lastSignal?.regime || null;
  const aiOnline = aiHealth.status === "online";
  const aiChecking = aiHealth.status === "checking";

  return (
    <div>
      <PageHeader
        eyebrow="Paper portfolio · live session"
        lead="Markets are open,"
        accent={`${username || "trader"}.`}
        aside={
          <Chip
            tone={regime ? "mint" : "stone"}
            className="!text-[11.5px] !px-4 !py-[9px] flex items-center gap-2"
          >
            {regime ? `regime · ${regime.toLowerCase()}` : "regime · run engine"}
          </Chip>
        }
      />

      {/* stat cards */}
      <div className="grid grid-cols-[repeat(auto-fit,minmax(238px,1fr))] gap-4">
        <StatCard
          delay={0.08}
          label="Net worth"
          icon={Wallet}
          tone="peach"
          value={loading ? "…" : fmtUsd(net * k)}
          note={
            <>
              cash + {posCount} position{posCount === 1 ? "" : "s"}
              {spent > 0 && (
                <>
                  {" · "}
                  <span className={unreal >= 0 ? "text-up" : "text-down"}>{fmtPct(unrealPct)}</span>
                </>
              )}
            </>
          }
        />
        <StatCard
          delay={0.15}
          label="Unrealized P&L"
          icon={Activity}
          tone="mint"
          value={loading ? "…" : fmtUsdSigned(unreal * k)}
          valueClass={unreal >= 0 ? "text-up" : "text-down"}
          note={`across ${posCount} open position${posCount === 1 ? "" : "s"}`}
        />
        <StatCard
          delay={0.22}
          label="AI engine"
          icon={Cpu}
          tone="sky"
          value={<span className="text-[24px] leading-tight block">Pinecone · FinBERT</span>}
          note={
            <span className="flex items-center gap-2">
              <span
                aria-hidden="true"
                className={`w-1.5 h-1.5 rounded-full ${aiOnline ? "bg-up" : aiChecking ? "bg-accent" : "bg-down"}`}
              />
              {aiOnline ? "online" : aiChecking ? "checking…" : "offline"}
              {aiHealth.lastCheck
                ? ` · ${aiHealth.lastCheck.toLocaleTimeString("en-US", { hour12: false })}`
                : ""}
            </span>
          }
        />
        <StatCard
          delay={0.29}
          label="Market regime"
          icon={Gauge}
          tone="stone"
          value={regime || "Unknown"}
          note={
            lastSignal
              ? `last read from ${lastSignal.symbol} · risk ${lastSignal.riskPct}%`
              : "run the engine to detect the regime"
          }
        />
      </div>

      {/* equity + conviction */}
      <div className="flex flex-wrap gap-4 mt-4">
        <Card delay={0.38} className="flex-[2_1_520px] flex flex-col p-[26px]">
          <CardHead title="Portfolio equity" chip={<Chip>30 days · marked to paper</Chip>} />
          <div className="flex-1 relative min-h-[300px] mt-1">
            <EquityChart netWorth={net || null} />
          </div>
        </Card>

        <Card delay={0.46} className="flex-[1_1_300px] flex flex-col p-[26px]">
          <CardHead title="Conviction" chip={<Chip>ensemble v5</Chip>} />
          <div className="flex justify-center pt-[22px] pb-1.5">
            <ConvictionDial
              signal={lastSignal?.signal}
              confidence={lastSignal?.confidence || 0}
              isRunning={isAlgoRunning}
              width={200}
            />
          </div>
          <div className="font-mono text-[11.5px] text-faint text-center">
            risk sizing · {lastSignal ? `${lastSignal.riskPct}% of capital` : "—"}
          </div>
          <button
            type="button"
            onClick={onOpenEngine}
            className="mt-auto w-full h-[50px] border-0 cursor-pointer rounded-full bg-ink text-card text-[11.5px] font-bold tracking-[0.14em] uppercase transition-[background-color,color,box-shadow,transform] duration-200 hover:bg-accent hover:text-white hover:shadow-[0_10px_26px_var(--tv-accent-soft)] active:scale-[0.97]"
          >
            Open AI engine
          </button>
        </Card>
      </div>

      <LogPanel logs={logs} title="Recent activity" delay={0.54} className="mt-4" height="h-[132px]" />
    </div>
  );
}
