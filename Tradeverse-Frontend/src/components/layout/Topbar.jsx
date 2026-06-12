import { Menu } from "lucide-react";
import { useClock } from "../../hooks/useClock";
import { fmtUsd } from "../../lib/format";

export default function Topbar({ title, balance, onOpenMenu }) {
  const clock = useClock();

  return (
    <header className="flex items-center gap-4 px-4 sm:px-7 py-[13px] border-b border-line shrink-0">
      <button
        onClick={onOpenMenu}
        className="lg:hidden text-mut hover:text-fg transition-colors -ml-1"
        aria-label="Open menu"
      >
        <Menu className="h-5 w-5" />
      </button>

      <span className="font-mono text-[11px] tracking-[0.22em] uppercase text-dim truncate">
        {title}
      </span>

      <span className="ml-auto font-mono text-[12.5px] text-mut hidden sm:flex items-center gap-2">
        <span className="inline-block w-[7px] h-[7px] rounded-full bg-up anim-pulse-soft" />
        NYSE · live · {clock}
      </span>

      <span className="flex items-baseline gap-2 px-3.5 py-[7px] border border-edge rounded-[9px] bg-panel ml-auto sm:ml-0">
        <span className="text-[10.5px] tracking-[0.14em] uppercase text-dim whitespace-nowrap hidden xs:inline sm:inline">
          Buying power
        </span>
        <span className="font-mono font-bold text-[15px] text-up tabular-nums">
          {balance !== null ? fmtUsd(balance) : "…"}
        </span>
      </span>
    </header>
  );
}
