import { useEffect, useRef } from "react";
import { Card, CardHead, Chip } from "./ui/Card";

/**
 * Map a log line to a terminal colour by content (logs are plain strings).
 * The panel is dark in both themes, so these are fixed hues rather than
 * theme tokens.
 */
function lineColor(log) {
  if (log.includes("ERROR") || log.includes("REJECTED") || log.includes("🔥") || log.includes("🛑"))
    return "#ef7a63";
  if (log.includes("SIGNAL") || log.includes("📊") || log.includes("⚠️") || log.includes("⏳"))
    return "#f0a35a";
  if (log.includes("✅") || log.includes("SUCCESS") || log.includes("FILLED")) return "#4fc48e";
  if (log.includes("Awaiting") || log.includes("initialized") || log.includes("⏸") || log.includes("⏭"))
    return "var(--tv-panel-faint)";
  return "var(--tv-panel-log)";
}

/**
 * Terminal-style log panel (tail -f look). Auto-scrolls to the newest line.
 */
export default function LogPanel({
  logs,
  title = "Execution log",
  chip = "tail -f",
  chipTone = "panel",
  height = "h-[300px]",
  className = "",
  delay = 0.36,
}) {
  const scrollRef = useRef(null);

  useEffect(() => {
    if (scrollRef.current) scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
  }, [logs]);

  return (
    <Card terminal delay={delay} className={`p-[26px] font-mono flex flex-col ${className}`}>
      <CardHead terminal title={title} chip={<Chip tone={chipTone}>{chip}</Chip>} className="!mb-[18px]" />
      <div
        ref={scrollRef}
        className={`flex-1 min-h-0 ${height} overflow-y-auto text-[12.5px] leading-[1.9] [scrollbar-width:thin]`}
      >
        {logs.map((log, i) => (
          <p key={i} className="m-0 whitespace-pre-wrap anim-lfade" style={{ color: lineColor(log) }}>
            {log}
          </p>
        ))}
        <span className="inline-block w-[7px] h-[13px] bg-[#4fc48e] align-[-2px] anim-cursor" />
      </div>
    </Card>
  );
}
