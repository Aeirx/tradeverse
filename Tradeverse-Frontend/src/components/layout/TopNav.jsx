import { LogOut } from "lucide-react";
import { PAGES } from "../../constants/nav";
import { useClock } from "../../hooks/useClock";
import { fmtUsd } from "../../lib/format";
import Logo from "../ui/Logo";
import ThemeToggle from "../ui/ThemeToggle";
import TickerTape from "./TickerTape";

function initialsOf(name) {
  return (name || "Trader")
    .split(/\s+/)
    .filter(Boolean)
    .map((w) => w[0])
    .join("")
    .slice(0, 2)
    .toUpperCase();
}

/**
 * Sticky top chrome: brand, page rail, live clock, theme switch, buying
 * power, primary CTA and the account cluster — with the ticker tape docked
 * underneath. Replaces the old sidebar + topbar pair.
 */
export default function TopNav({ page, onNavigate, onNewOrder, onLogout, balance, username, livePrices }) {
  const clock = useClock();

  return (
    <header className="sticky top-0 z-30 bg-[var(--tv-header)] backdrop-blur-[14px] border-b border-line-strong transition-colors duration-500">
      <div className="max-w-[1320px] mx-auto px-4 sm:px-7 py-3.5 flex items-center gap-4 lg:gap-7 flex-wrap">
        <Logo className="shrink-0" />

        <nav
          aria-label="Dashboard sections"
          className="flex items-center gap-1 min-w-0 overflow-x-auto no-scrollbar order-3 w-full lg:order-none lg:w-auto"
        >
          {PAGES.map(({ id, label }) => {
            const active = page === id;
            return (
              <button
                key={id}
                type="button"
                onClick={() => onNavigate(id)}
                aria-current={active ? "page" : undefined}
                className={`flex items-center gap-[7px] shrink-0 px-3 py-2 rounded-lg border-0 bg-transparent cursor-pointer text-[11.5px] font-medium tracking-[0.14em] uppercase transition-colors duration-200 hover:text-ink hover:bg-hover ${active ? "text-ink" : "text-faint"}`}
              >
                <span
                  aria-hidden="true"
                  className={`w-[5px] h-[5px] rounded-full bg-accent transition-[opacity,transform] duration-200 ${active ? "opacity-100 scale-100" : "opacity-0 scale-[0.4]"}`}
                />
                <span className="whitespace-nowrap">{label}</span>
              </button>
            );
          })}
        </nav>

        <div className="ml-auto flex items-center gap-3 sm:gap-3.5">
          <span className="hidden md:flex items-center gap-[7px] font-mono text-[11.5px] text-muted whitespace-nowrap">
            <span aria-hidden="true" className="w-1.5 h-1.5 rounded-full bg-up anim-pulse-soft" />
            {clock}
          </span>

          <ThemeToggle />

          <span className="text-right leading-tight whitespace-nowrap">
            <span className="block text-[9.5px] tracking-[0.16em] uppercase text-faint">
              Buying power
            </span>
            <span className="block font-mono text-[14.5px] font-bold tabular-nums text-ink">
              {balance === null || balance === undefined ? "…" : fmtUsd(balance)}
            </span>
          </span>

          <button
            type="button"
            onClick={onNewOrder}
            className="hidden sm:block border-0 cursor-pointer bg-ink text-card rounded-full px-[22px] py-3 text-[11.5px] font-bold tracking-[0.14em] uppercase whitespace-nowrap transition-[transform,background-color,color,box-shadow] duration-200 hover:bg-accent hover:text-white hover:shadow-[0_8px_22px_var(--tv-accent-soft)] active:scale-[0.96]"
          >
            New order
          </button>

          <span className="flex items-center gap-2">
            <span
              title={username || "Trader"}
              className="w-8 h-8 rounded-full bg-stone text-ink grid place-items-center font-mono text-[11px] font-bold shrink-0 transition-colors duration-500"
            >
              {initialsOf(username)}
            </span>
            <button
              type="button"
              onClick={onLogout}
              aria-label="Sign out"
              title="Sign out"
              className="grid place-items-center w-8 h-8 rounded-full border-0 bg-transparent cursor-pointer text-faint transition-colors duration-200 hover:text-down hover:bg-hover"
            >
              <LogOut className="h-[15px] w-[15px]" />
            </button>
          </span>
        </div>
      </div>

      <TickerTape livePrices={livePrices} />
    </header>
  );
}
