import { useEffect, useRef } from "react";
import { Card, Chip } from "./ui/Card";

/** Map a log line to a terminal colour by content (logs are plain strings). */
function lineColor(log) {
  if (log.includes("ERROR") || log.includes("REJECTED") || log.includes("🔥") || log.includes("🛑"))
    return "#e25c5c";
  if (log.includes("SIGNAL") || log.includes("📊") || log.includes("⚠️") || log.includes("⏳"))
    return "#f2a93b";
  if (log.includes("✅") || log.includes("SUCCESS") || log.includes("FILLED")) return "#35c08e";
  if (log.includes("Awaiting") || log.includes("initialized") || log.includes("⏸") || log.includes("⏭"))
    return "#566070";
  return "#79c79e";
}

/**
 * Terminal-style log panel (tail -f look). Auto-scrolls to the newest line.
 */
export default function LogPanel({
  logs,
  title = "Execution log",
  chip = "tail -f",
  chipTone = "neutral",
  height = "h-[300px]",
  className = "",
  delay = 0.36,
}) {
  const scrollRef = useRef(null);

  useEffect(() => {
    if (scrollRef.current) scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
  }, [logs]);

  return (
    <Card terminal delay={delay} className={`p-[22px] font-mono flex flex-col ${className}`}>
      <div className="flex items-center justify-between mb-3.5">
        <h2 className="text-[13px] font-semibold tracking-[0.08em] uppercase text-[#5a6b5f] m-0 font-sans">
          {title}
        </h2>
        <Chip tone={chipTone}>{chip}</Chip>
      </div>
      <div
        ref={scrollRef}
        className={`flex-1 min-h-0 ${height} overflow-y-auto text-[12.5px] leading-[1.85] [scrollbar-width:thin]`}
      >
        {logs.map((log, i) => (
          <p
            key={i}
            className="m-0 whitespace-pre-wrap anim-lfade"
            style={{ color: lineColor(log) }}
          >
            {log}
          </p>
        ))}
        <span className="inline-block w-[7px] h-[13px] bg-termfg align-[-2px] anim-cursor" />
      </div>
    </Card>
  );
}
