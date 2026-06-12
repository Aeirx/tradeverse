import { Card, Chip } from "../../components/ui/Card";
import LogPanel from "../../components/LogPanel";
import { ALL_TARGETS } from "../../constants/markets";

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
  logs,
}) {
  const status = isBotActive ? "scanning targets" : "standing by";

  const sliders = [
    {
      label: "Max capital / trade",
      value: maxCapital,
      display: `$${Number(maxCapital).toLocaleString()}`,
      min: 100,
      max: 10000,
      step: 100,
      onChange: setMaxCapital,
    },
    {
      label: "Stop loss",
      value: stopLoss,
      display: `${stopLoss}%`,
      min: 1,
      max: 50,
      step: 1,
      onChange: setStopLoss,
    },
    {
      label: "Take profit",
      value: takeProfit,
      display: `${takeProfit}%`,
      min: 1,
      max: 100,
      step: 1,
      onChange: setTakeProfit,
    },
  ];

  return (
    <div className="flex flex-wrap gap-[18px]">
      {/* ── bot config ────────────────────────────────────────────── */}
      <Card
        delay={0.04}
        className={`flex-[1.4_1_400px] p-[22px] relative overflow-hidden transition-colors duration-500 ${isBotActive ? "!border-amber/40" : ""}`}
      >
        {/* scanline overlay while active */}
        <div
          className={`absolute inset-0 rounded-[14px] pointer-events-none transition-opacity duration-500 anim-scan ${isBotActive ? "opacity-100" : "opacity-0"}`}
        />

        <div className="flex items-center justify-between mb-2">
          <h2 className="text-[13px] font-semibold tracking-[0.08em] uppercase text-mut m-0">
            Auto-pilot
          </h2>
          <button
            onClick={() => setIsBotActive(!isBotActive)}
            aria-label="Toggle auto-pilot"
            className={`w-[46px] h-[25px] rounded-full border-0 relative transition-colors duration-250 cursor-pointer ${isBotActive ? "bg-amber" : "bg-edge2"}`}
          >
            <span
              className={`absolute top-[3px] w-[19px] h-[19px] rounded-full transition-all duration-250 ${isBotActive ? "left-6 bg-[#1a1206]" : "left-[3px] bg-[#9aa3b2]"}`}
            />
          </button>
        </div>
        <span
          className={`font-mono text-[11px] tracking-[0.22em] uppercase ${isBotActive ? "text-amber" : "text-dim"}`}
        >
          {status}
        </span>

        {/* target chips */}
        <div className="flex flex-wrap gap-[7px] mt-4 mb-5 relative">
          {ALL_TARGETS.map((sym) => {
            const on = botTargets.includes(sym);
            return (
              <button
                key={sym}
                onClick={() => toggleBotTarget(sym)}
                className={`font-mono text-[11.5px] px-[11px] py-[5px] rounded-full border transition-colors duration-200 cursor-pointer hover:border-amber hover:text-fg
                  ${on ? "border-amber/50 bg-amber/10 text-amber" : "border-edge2 bg-transparent text-mut"}`}
              >
                {sym}
              </button>
            );
          })}
        </div>

        {/* sliders */}
        <div className="flex flex-col gap-3.5 relative">
          {sliders.map((s) => (
            <div key={s.label}>
              <label className="flex justify-between text-[12.5px] text-mut mb-[7px]">
                <span>{s.label}</span>
                <span className="font-mono text-fg">{s.display}</span>
              </label>
              <input
                type="range"
                min={s.min}
                max={s.max}
                step={s.step}
                value={s.value}
                onChange={(e) => s.onChange(Number(e.target.value))}
              />
            </div>
          ))}
        </div>

        {/* guardrails */}
        <div className="mt-5 px-4 py-3.5 border border-line rounded-[11px] bg-panel2 font-mono text-[11.5px] text-mut leading-[1.7] relative">
          guardrails · max ${Number(maxCapital).toLocaleString()} per trade · stop −{stopLoss}% ·
          target +{takeProfit}%
          <br />
          <span className="text-dim">
            orders route to the paper book only · auto-pilot never exceeds buying power
          </span>
        </div>
      </Card>

      {/* ── decision feed ─────────────────────────────────────────── */}
      <LogPanel
        logs={
          logs.length
            ? logs
            : ["> Flip the switch to start scanning your targets."]
        }
        title="Decision feed"
        chip={status}
        chipTone={isBotActive ? "amber" : "neutral"}
        delay={0.14}
        className="flex-[1_1_300px] min-h-[480px]"
        height="h-full min-h-[380px]"
      />
    </div>
  );
}
