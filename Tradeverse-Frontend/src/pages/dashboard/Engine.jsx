import { Card, CardHead, Chip } from "../../components/ui/Card";
import LogPanel from "../../components/LogPanel";
import ConvictionDial from "../../components/charts/ConvictionDial";

const SLIDER_DEFS = [
  { key: "sentiment", label: "News sentiment", color: "#f2a93b" },
  { key: "rsi", label: "RSI momentum", color: "#5b8def" },
  { key: "ma", label: "Moving average", color: "#9a6ff0" },
];

export default function Engine({
  activeSymbol,
  weights,
  setters, // { sentiment, rsi, ma } → setter fns taking 0..1
  lastSignal,
  isAlgoRunning,
  onExecute,
  logs,
}) {
  const total = weights.sentiment + weights.rsi + weights.ma || 1;
  const pct = {
    sentiment: Math.round((weights.sentiment / total) * 100),
    rsi: Math.round((weights.rsi / total) * 100),
    ma: Math.round((weights.ma / total) * 100),
  };

  const eff = lastSignal?.effectiveWeights;

  const factorCards = [
    {
      label: "FinBERT sentiment",
      value: eff ? `${Math.round(eff.sentiment * 100)}%` : "—",
      color: "#35c08e",
      width: eff ? eff.sentiment * 100 : 0,
      desc: "effective weight applied to headline sentiment from Pinecone memory",
      delay: 0.12,
    },
    {
      label: "RSI momentum",
      value: eff ? `${Math.round(eff.rsi * 100)}%` : "—",
      color: "#f2a93b",
      width: eff ? eff.rsi * 100 : 0,
      desc: "effective weight applied to the 14-day RSI momentum factor",
      delay: 0.2,
    },
    {
      label: "Trend · 50-SMA",
      value: eff ? `${Math.round(eff.ma * 100)}%` : "—",
      color: "#9a6ff0",
      width: eff ? eff.ma * 100 : 0,
      desc: "effective weight applied to the moving-average trend factor",
      delay: 0.28,
    },
  ];

  return (
    <div className="flex flex-wrap gap-[18px]">
      {/* ── conviction + weights ──────────────────────────────────── */}
      <Card delay={0.04} className="flex-[1_1_340px] flex flex-col p-[22px]">
        <CardHead
          title={`Conviction · ${activeSymbol}`}
          chip={<Chip tone="amber">ensemble v5</Chip>}
          className="!mb-2.5"
        />
        <div className="flex justify-center pt-2.5 pb-1">
          <ConvictionDial
            signal={lastSignal?.signal}
            confidence={lastSignal?.confidence || 0}
            isRunning={isAlgoRunning}
            width={220}
          />
        </div>

        <div className="mt-4 flex flex-col gap-3.5">
          {SLIDER_DEFS.map(({ key, label }) => (
            <div key={key}>
              <label className="flex justify-between text-[12.5px] text-mut mb-[7px]">
                <span>{label}</span>
                <span className="font-mono text-fg">{pct[key]}%</span>
              </label>
              <input
                type="range"
                min="0"
                max="100"
                value={Math.round(weights[key] * 100)}
                onChange={(e) => setters[key](Number(e.target.value) / 100)}
              />
            </div>
          ))}
          <div className="h-1.5 rounded-md overflow-hidden flex mt-0.5">
            {SLIDER_DEFS.map(({ key, color }) => (
              <span
                key={key}
                className="transition-[flex] duration-400 ease-out"
                style={{ flex: pct[key], background: color }}
              />
            ))}
          </div>
        </div>

        <button
          onClick={onExecute}
          disabled={isAlgoRunning}
          className="mt-5 w-full h-11 rounded-[10px] border-0 bg-gradient-to-r from-amber to-amber2 text-[#1a1206] font-semibold text-sm tracking-[0.04em] font-sans transition-all duration-200 hover:brightness-110 hover:shadow-[0_6px_24px_rgba(242,169,59,0.28)] active:scale-[0.98] disabled:opacity-55 disabled:cursor-wait cursor-pointer"
        >
          {isAlgoRunning ? "Asking the engine…" : "Run strategy"}
        </button>
        <div className="mt-[13px] font-mono text-[11px] text-dim text-center">
          risk sizing{" "}
          <b className="text-mut font-medium">
            {lastSignal ? `${lastSignal.riskPct}% of capital` : "—"}
          </b>{" "}
          · regime can override weights
        </div>
      </Card>

      {/* ── factor cards + log ────────────────────────────────────── */}
      <section className="flex-[1.6_1_420px] min-w-0 flex flex-col gap-[18px]">
        <div className="grid grid-cols-[repeat(auto-fit,minmax(190px,1fr))] gap-[18px]">
          {factorCards.map((f) => (
            <Card key={f.label} delay={f.delay} className="p-5 hover:border-edge2">
              <div className="text-xs font-semibold tracking-[0.08em] uppercase text-mut">
                {f.label}
              </div>
              <div
                className="font-mono text-[26px] font-bold mt-2.5 mb-1"
                style={{ color: f.color }}
              >
                {f.value}
              </div>
              <div className="text-xs text-dim leading-normal">{f.desc}</div>
              <div className="h-1 rounded bg-edge overflow-hidden mt-3.5">
                <span
                  className="block h-full rounded anim-grow"
                  style={{ width: `${f.width}%`, background: f.color, "--d": `${f.delay + 0.3}s` }}
                />
              </div>
            </Card>
          ))}
        </div>

        {lastSignal && (
          <Card delay={0.32} className="px-4 py-3 font-mono text-[11.5px] text-mut leading-relaxed">
            last run · regime <span className="text-blue">{lastSignal.regime}</span> · signal{" "}
            <span
              className={
                lastSignal.signal?.includes("BUY")
                  ? "text-up"
                  : lastSignal.signal?.includes("SELL")
                    ? "text-down"
                    : "text-amber"
              }
            >
              {lastSignal.signal}
            </span>{" "}
            · confidence {lastSignal.confidence}% · risk {lastSignal.riskPct}%
            {lastSignal.elapsedMs != null && (
              <span className="opacity-60"> · {(lastSignal.elapsedMs / 1000).toFixed(1)}s</span>
            )}
          </Card>
        )}

        <LogPanel
          logs={logs}
          title="Execution log"
          delay={0.36}
          className="flex-1 min-h-[300px]"
          height="h-full min-h-[220px]"
        />
      </section>
    </div>
  );
}
