import { useEffect, useRef } from "react";
import { useTheme } from "../context/useTheme";

const CHART_SKIN = {
  light: { theme: "light", background: "rgba(255, 255, 255, 1)", grid: "rgba(230, 227, 221, 0.7)" },
  dark: { theme: "dark", background: "rgba(23, 25, 30, 1)", grid: "rgba(43, 47, 55, 0.7)" },
};

/**
 * TradingView advanced-chart embed, skinned to the active theme.
 * Recreated whenever symbol, interval or theme changes.
 */
export default function TradingChart({ symbol, interval = "D" }) {
  const container = useRef(null);
  const { theme } = useTheme();

  useEffect(() => {
    const node = container.current;
    if (!node) return;

    const skin = CHART_SKIN[theme] || CHART_SKIN.light;

    // 1. Wipe the old chart out completely
    node.innerHTML = "";

    // 2. Build the new chart with the requested symbol + interval
    const script = document.createElement("script");
    script.src = "https://s3.tradingview.com/external-embedding/embed-widget-advanced-chart.js";
    script.type = "text/javascript";
    script.async = true;
    script.innerHTML = JSON.stringify({
      autosize: true,
      symbol: `NASDAQ:${symbol}`,
      interval,
      timezone: "Etc/UTC",
      theme: skin.theme,
      style: "1",
      locale: "en",
      enable_publishing: false,
      backgroundColor: skin.background,
      gridColor: skin.grid,
      hide_top_toolbar: true,
      hide_legend: false,
      save_image: false,
      container_id: `tradingview_widget_${symbol}`,
    });
    node.appendChild(script);

    // Tear the embed down on unmount so the third-party bootstrap script
    // can't touch a detached container mid-load.
    return () => {
      node.innerHTML = "";
    };
  }, [symbol, interval, theme]);

  return (
    <div
      className="tradingview-widget-container"
      ref={container}
      style={{ height: "100%", width: "100%" }}
    />
  );
}
