import { X } from "lucide-react";
import { PAGES } from "../../constants/nav";

export default function Sidebar({ page, onNavigate, onLogout, isOpen, onClose, username }) {
  const initials = (username || "Trader")
    .split(/\s+/)
    .map((w) => w[0])
    .join("")
    .slice(0, 2)
    .toUpperCase();

  return (
    <>
      {/* mobile overlay */}
      {isOpen && (
        <div
          className="fixed inset-0 bg-black/55 backdrop-blur-sm z-40 lg:hidden"
          onClick={onClose}
        />
      )}

      <aside
        className={`w-[222px] shrink-0 border-r border-line flex flex-col px-3.5 pt-[22px] pb-[18px] gap-1 bg-[rgba(13,16,24,0.92)] backdrop-blur
          fixed inset-y-0 left-0 z-50 transition-transform duration-300
          ${isOpen ? "translate-x-0" : "-translate-x-full"}
          lg:static lg:translate-x-0 lg:bg-[rgba(13,16,24,0.7)]`}
      >
        <div className="flex items-start justify-between px-3">
          <div>
            <div className="font-display italic font-[420] text-[22px] text-fg pb-1.5">
              Trade
              <b className="not-italic font-[560] text-amber">verse</b>
            </div>
            <div className="font-mono text-[10px] tracking-[0.2em] uppercase text-dim pb-[18px]">
              quant terminal v5
            </div>
          </div>
          <button
            onClick={onClose}
            className="lg:hidden p-1 text-dim hover:text-fg transition-colors"
            aria-label="Close menu"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        {PAGES.map((item) => {
          const { id, label, Icon } = item;
          const active = page === id;
          return (
            <button
              key={id}
              onClick={() => onNavigate(id)}
              className={`flex items-center gap-3 w-full text-left px-3 py-2.5 rounded-[10px] font-sans text-[13.5px] tracking-[0.02em] border transition-colors duration-200 cursor-pointer
                ${active ? "bg-hover border-edge text-fg" : "bg-transparent border-transparent text-mut hover:text-fg hover:bg-[#12161f]"}`}
            >
              <Icon
                className={`h-[15px] w-[15px] shrink-0 transition-colors duration-200 ${active ? "text-amber" : "text-dim"}`}
              />
              <span className="whitespace-nowrap">{label}</span>
            </button>
          );
        })}

        <div className="mt-auto flex flex-col gap-3.5">
          <div className="border border-line rounded-[10px] px-3.5 py-3 bg-panel2">
            <div className="font-mono text-[10px] tracking-[0.18em] uppercase text-dim mb-1.5">
              Paper session
            </div>
            <div className="text-[12.5px] text-mut leading-normal">
              No real money.
              <br />
              No real regrets.
            </div>
          </div>
          <div className="flex items-center gap-2.5 px-1">
            <div className="w-8 h-8 rounded-full bg-gradient-to-br from-amber to-[#b86a18] grid place-items-center font-mono text-xs font-bold text-[#16100a]">
              {initials}
            </div>
            <div className="flex-1 min-w-0">
              <div className="text-[13px] font-semibold text-fg truncate">{username || "Trader"}</div>
              <div className="text-[11px] text-dim">paper trader</div>
            </div>
            <button
              onClick={onLogout}
              className="bg-transparent border-0 text-dim text-[12.5px] font-sans hover:text-down transition-colors duration-200 cursor-pointer"
            >
              Exit
            </button>
          </div>
        </div>
      </aside>
    </>
  );
}
