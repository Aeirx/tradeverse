import { Card, CardHead, Chip, PageHeader } from "../../components/ui/Card";
import LogPanel from "../../components/LogPanel";
import ConvictionDial from "../../components/charts/ConvictionDial";

const SLIDER_DEFS = [
  { key: "sentiment", label: "News sentiment", bar: "var(--tv-accent)" },
  { key: "rsi", label: "RSI momentum", bar: "var(--tv-ink)" },
  { key: "ma", label: "Moving average", bar: "var(--tv-faint)" },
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
      color: "var(--tv-up)",
      textClass: eff ? "text-up" : "text-faint",
      width: eff ? eff.sentiment * 100 : 0,
      desc: "effective weight applied to headline sentiment from Pinecone memory",
      delay: 0.16,
    },
    {
      label: "RSI momentum",
      value: eff ? `${Math.round(eff.rsi * 100)}%` : "—",
      color: "var(--tv-accent)",
      textClass: eff ? "text-accent" : "text-faint",
      width: eff ? eff.rsi * 100 : 0,
      desc: "effective weight applied to the 14-day RSI momentum factor",
      delay: 0.24,
    },
    {
      label: "Trend · 50-SMA",
      value: eff ? `${Math.round(eff.ma * 100)}%` : "—",
      color: "var(--tv-ink)",
      textClass: eff ? "text-ink" : "text-faint",
      width: eff ? eff.ma * 100 : 0,
      desc: "effective weight applied to the moving-average trend factor",
      delay: 0.32,
    },
  ];

  return (
    <div>
      <PageHeader
        eyebrow={`Ensemble v5 · ${activeSymbol}`}
        lead="A second opinion,"
        accent="every second."
      />

      <div className="flex flex-wrap gap-4">
        {/* ── conviction + weights ──────────────────────────────────── */}
        <Card delay={0.08} className="flex-[1_1_350px] flex flex-col p-[26px]">
          <CardHead title="Conviction" chip={<Chip>ensemble v5</Chip>} className="!mb-0" />
          <div className="flex justify-center pt-[18px] pb-1">
            <ConvictionDial
              signal={lastSignal?.signal}
              confidence={lastSignal?.confidence || 0}
              isRunning={isAlgoRunning}
              width={230}
            />
          </div>

          <div className="mt-3.5 flex flex-col gap-4">
            {SLIDER_DEFS.map(({ key, label }) => (
              <div key={key}>
                <label className="flex justify-between text-[13px] text-muted mb-[9px]">
                  <span>{label}</span>
                  <span className="font-mono text-ink">{pct[key]}%</span>
                </label>
                <input
                  type="range"
                  min="0"
                  max="100"
                  aria-label={label}
                  value={Math.round(weights[key] * 100)}
                  onChange={(e) => setters[key](Number(e.target.value) / 100)}
                />
              </div>
            ))}
            <div className="h-[7px] rounded-[7px] overflow-hidden flex gap-0.5">
              {SLIDER_DEFS.map(({ key, bar }) => (
                <span
                  key={key}
                  className="rounded-[7px] transition-[flex,background-color] duration-[450ms] ease-out"
                  style={{ flex: pct[key], background: bar }}
                />
              ))}
            </div>
          </div>

          <button
            type="button"
            onClick={onExecute}
            disabled={isAlgoRunning}
            className="mt-6 w-full h-[50px] border-0 cursor-pointer rounded-full bg-ink text-card text-[11.5px] font-bold tracking-[0.14em] uppercase transition-[background-color,color,box-shadow,transform,opacity] duration-200 hover:bg-accent hover:text-white hover:shadow-[0_10px_26px_var(--tv-accent-soft)] active:scale-[0.97] disabled:opacity-55 disabled:cursor-wait disabled:hover:bg-ink disabled:hover:text-card disabled:hover:shadow-none"
          >
            {isAlgoRunning ? "Asking the engine…" : "Run strategy"}
          </button>
          <div className="mt-3.5 font-mono text-[11px] text-faint text-center">
            risk sizing {lastSignal ? `${lastSignal.riskPct}% of capital` : "—"} · regime can
            override weights
          </div>
        </Card>

        {/* ── factor cards + log ────────────────────────────────────── */}
        <section className="flex-[1.6_1_430px] min-w-0 flex flex-col gap-4">
          <div className="grid grid-cols-[repeat(auto-fit,minmax(185px,1fr))] gap-4">
            {factorCards.map((f) => (
              <Card key={f.label} delay={f.delay} lift className="p-[22px]">
                <div className="text-[13px] text-muted">{f.label}</div>
                <div
                  className={`text-[32px] font-medium tracking-[-0.035em] mt-3 mb-2 ${f.textClass}`}
                >
                  {f.value}
                </div>
                <div className="text-[12.5px] text-faint leading-normal">{f.desc}</div>
                <div className="h-[3px] rounded bg-line overflow-hidden mt-4">
                  <span
                    className="block h-full rounded anim-grow"
                    style={{ width: `${f.width}%`, background: f.color, "--d": `${f.delay + 0.3}s` }}
                  />
                </div>
              </Card>
            ))}
          </div>

          {lastSignal && (
            <Card delay={0.36} className="px-5 py-3.5 font-mono text-[11.5px] text-muted leading-relaxed">
              last run · regime <span className="text-ink">{lastSignal.regime}</span> · signal{" "}
              <span
                className={
                  lastSignal.signal?.includes("BUY")
                    ? "text-up"
                    : lastSignal.signal?.includes("SELL")
                      ? "text-down"
                      : "text-accent"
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
            delay={0.4}
            className="flex-1 min-h-[320px]"
            height="h-full min-h-[220px]"
          />
        </section>
      </div>
    </div>
  );
}
