import { Card, Chip, PageHeader } from "../../components/ui/Card";
import LogPanel from "../../components/LogPanel";
import { ALL_TARGETS } from "../../constants/markets";
import { fmtUsd } from "../../lib/format";

export default function Autopilot({
  isBotActive,
  setIsBotActive,
  botTargets,
  toggleBotTarget,
  maxCapital,
  setMaxCapital,
  stopLoss,
  setStopLoss,
  takeProfit,
  setTakeProfit,
  balance,
  logs,
}) {
  const status = isBotActive ? "scanning targets" : "standing by";

  // The cap only ever trims a position — the engine's risk % of buying power
  // is what actually sizes it. Spell that out so the two aren't confused.
  const affordable = Math.min(Number(maxCapital), Math.max(0, Number(balance ?? 0)));

  const sliders = [
    {
      label: "Max capital / trade",
      value: maxCapital,
      display: `$${Number(maxCapital).toLocaleString()}`,
      min: 100,
      max: 10000,
      step: 100,
      onChange: setMaxCapital,
      hint:
        balance == null
          ? "ceiling only — the engine's risk % of buying power sets the real size"
          : `ceiling only — the engine's risk % of your ${fmtUsd(balance)} buying power sets the real size (max ${fmtUsd(affordable)}/trade)`,
    },
    {
      label: "Stop loss",
      value: stopLoss,
      display: `−${stopLoss}%`,
      min: 1,
      max: 50,
      step: 1,
      onChange: setStopLoss,
    },
    {
      label: "Take profit",
      value: takeProfit,
      display: `+${takeProfit}%`,
      min: 1,
      max: 100,
      step: 1,
      onChange: setTakeProfit,
    },
  ];

  return (
    <div>
      <PageHeader
        eyebrow="Unattended execution"
        lead="Let it watch"
        accent="while you don't."
      />

      <div className="flex flex-wrap gap-4">
        {/* ── bot config ────────────────────────────────────────────── */}
        <Card
          delay={0.08}
          className={`flex-[1.4_1_420px] p-[26px] relative overflow-hidden transition-colors duration-500 ${isBotActive ? "!border-accent" : ""}`}
        >
          {/* radar sweep while armed */}
          <div
            aria-hidden="true"
            className={`absolute left-0 right-0 h-2/5 pointer-events-none transition-opacity duration-500 anim-sweep ${isBotActive ? "opacity-100" : "opacity-0"}`}
          />

          <div className="flex items-center justify-between gap-3.5 relative">
            <div>
              <h2 className="text-[22px] font-medium tracking-[-0.03em] m-0 text-ink">Auto-pilot</h2>
              <span
                className={`font-mono text-[11px] tracking-[0.16em] uppercase ${isBotActive ? "text-accent" : "text-faint"}`}
              >
                {status}
              </span>
            </div>
            <button
              type="button"
              onClick={() => setIsBotActive(!isBotActive)}
              role="switch"
              aria-checked={isBotActive}
              aria-label="Toggle auto-pilot"
              className={`w-14 h-[31px] rounded-full border-0 relative shrink-0 cursor-pointer transition-colors duration-300 ${isBotActive ? "bg-accent" : "bg-[var(--tv-toggle-off)]"}`}
            >
              <span
                className={`absolute top-[3.5px] w-6 h-6 rounded-full bg-white shadow-[0_2px_6px_rgba(0,0,0,0.2)] transition-[left] duration-300 [transition-timing-function:cubic-bezier(.5,0,.2,1.4)] ${isBotActive ? "left-[28.5px]" : "left-[3.5px]"}`}
              />
            </button>
          </div>

          {/* target chips */}
          <div className="flex flex-wrap gap-2 mt-[22px] mb-6 relative">
            {ALL_TARGETS.map((sym) => {
              const on = botTargets.includes(sym);
              return (
                <button
                  key={sym}
                  type="button"
                  onClick={() => toggleBotTarget(sym)}
                  aria-pressed={on}
                  className={`font-mono text-[11.5px] px-3.5 py-[7px] rounded-full border cursor-pointer transition-[color,border-color,background-color,transform] duration-200 hover:border-accent active:scale-[0.94] ${on ? "border-ink bg-ink text-card" : "border-line-strong bg-transparent text-muted"}`}
                >
                  {sym}
                </button>
              );
            })}
          </div>

          {/* sliders */}
          <div className="flex flex-col gap-4 relative">
            {sliders.map((s) => (
              <div key={s.label}>
                <label className="flex justify-between text-[13px] text-muted mb-[9px]">
                  <span>{s.label}</span>
                  <span className="font-mono text-ink">{s.display}</span>
                </label>
                <input
                  type="range"
                  min={s.min}
                  max={s.max}
                  step={s.step}
                  aria-label={s.label}
                  value={s.value}
                  onChange={(e) => s.onChange(Number(e.target.value))}
                />
                {s.hint ? (
                  <p className="mt-2 mb-0 text-[11.5px] leading-snug text-faint">{s.hint}</p>
                ) : null}
              </div>
            ))}
          </div>

          {/* guardrails */}
          <div className="mt-6 px-[18px] py-4 border border-line rounded-[14px] bg-subtle font-mono text-[11.5px] text-muted leading-[1.75] relative transition-colors duration-500">
            guardrails · max ${Number(maxCapital).toLocaleString()} per trade · stop −{stopLoss}% ·
            target +{takeProfit}%
            <br />
            <span className="text-faint">
              orders route to the paper book only · auto-pilot never exceeds buying power ·
              when risk sizing lands below one share, it buys a single share if that still
              fits the cap
            </span>
          </div>
        </Card>

        {/* ── decision feed ─────────────────────────────────────────── */}
        <LogPanel
          logs={logs.length ? logs : ["> Flip the switch to start scanning your targets."]}
          title="Decision feed"
          chip={status}
          chipTone="panel"
          delay={0.16}
          className="flex-[1_1_320px] min-h-[500px]"
          height="h-full min-h-[380px]"
        />
      </div>
    </div>
  );
}
