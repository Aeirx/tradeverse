import { useCallback, useEffect, useMemo, useState } from "react";
import { ThemeContext } from "./ThemeContext";

const STORAGE_KEY = "tv_theme";
const DARK_QUERY = "(prefers-color-scheme: dark)";

function readStored() {
  try {
    const saved = localStorage.getItem(STORAGE_KEY);
    return saved === "light" || saved === "dark" ? saved : null;
  } catch {
    return null; // private mode / storage disabled
  }
}

function systemTheme() {
  return window.matchMedia?.(DARK_QUERY).matches ? "dark" : "light";
}

/**
 * Resolved light/dark theme.
 *
 * The stored choice wins; without one we follow the OS and keep following it
 * live. The pre-paint script in index.html applies a stored theme before
 * first paint, so this provider never causes a flash — it only keeps the
 * `data-theme` attribute and React state in sync.
 */
export function ThemeProvider({ children }) {
  const [theme, setTheme] = useState(() => readStored() || systemTheme());
  const [isExplicit, setIsExplicit] = useState(() => readStored() !== null);

  // Reflect state onto <html> so the CSS token blocks switch.
  useEffect(() => {
    document.documentElement.setAttribute("data-theme", theme);
  }, [theme]);

  // Follow the OS only while the user hasn't made an explicit choice.
  useEffect(() => {
    if (isExplicit) return;
    const mq = window.matchMedia?.(DARK_QUERY);
    if (!mq) return;
    const onChange = (e) => setTheme(e.matches ? "dark" : "light");
    mq.addEventListener("change", onChange);
    return () => mq.removeEventListener("change", onChange);
  }, [isExplicit]);

  const toggleTheme = useCallback(() => {
    setTheme((prev) => {
      const next = prev === "dark" ? "light" : "dark";
      try {
        localStorage.setItem(STORAGE_KEY, next);
      } catch {
        /* ignore — the theme still applies for this session */
      }
      return next;
    });
    setIsExplicit(true);
  }, []);

  const value = useMemo(
    () => ({ theme, isDark: theme === "dark", toggleTheme }),
    [theme, toggleTheme]
  );

  return <ThemeContext.Provider value={value}>{children}</ThemeContext.Provider>;
}
