import { Moon, Sun } from "lucide-react";
import { useTheme } from "../../context/useTheme";

/** Sliding light/dark switch. Persists through <ThemeProvider>. */
export default function ThemeToggle({ className = "" }) {
  const { isDark, toggleTheme } = useTheme();

  return (
    <button
      type="button"
      onClick={toggleTheme}
      role="switch"
      aria-checked={isDark}
      aria-label="Switch colour theme"
      title={isDark ? "Switch to light" : "Switch to dark"}
      className={`relative w-[62px] h-8 shrink-0 rounded-full border border-line-strong bg-subtle cursor-pointer transition-colors duration-500 hover:border-accent ${className}`}
    >
      <Sun
        aria-hidden="true"
        className={`absolute top-1/2 -translate-y-1/2 left-2 h-3 w-3 text-faint transition-opacity duration-300 ${isDark ? "opacity-100" : "opacity-0"}`}
      />
      <Moon
        aria-hidden="true"
        className={`absolute top-1/2 -translate-y-1/2 right-2 h-3 w-3 text-faint transition-opacity duration-300 ${isDark ? "opacity-0" : "opacity-100"}`}
      />
      <span
        className={`absolute top-[3px] w-6 h-6 rounded-full bg-ink grid place-items-center text-card transition-[left,background-color] duration-[420ms] [transition-timing-function:cubic-bezier(.5,0,.2,1.35)] ${isDark ? "left-[35px]" : "left-[3px]"}`}
      >
        {isDark ? (
          <Moon aria-hidden="true" className="h-[13px] w-[13px]" />
        ) : (
          <Sun aria-hidden="true" className="h-[13px] w-[13px]" />
        )}
      </span>
    </button>
  );
}
