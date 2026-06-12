import { useEffect, useRef } from "react";

/**
 * TradingView advanced-chart embed, themed to the terminal palette.
 * Recreated whenever symbol or interval changes.
 */
export default function TradingChart({ symbol, interval = "D" }) {
  const container = useRef();

  useEffect(() => {
    // 1. Wipe the old chart out completely
    container.current.innerHTML = "";

    // 2. Build the new chart with the requested symbol + interval
    const script = document.createElement("script");
    script.src =
      "https://s3.tradingview.com/external-embedding/embed-widget-advanced-chart.js";
    script.type = "text/javascript";
    script.async = true;
    script.innerHTML = `
      {
        "autosize": true,
        "symbol": "NASDAQ:${symbol}",
        "interval": "${interval}",
        "timezone": "Etc/UTC",
        "theme": "dark",
        "style": "1",
        "locale": "en",
        "enable_publishing": false,
        "backgroundColor": "rgba(17, 21, 29, 1)",
        "gridColor": "rgba(34, 42, 55, 0.4)",
        "hide_top_toolbar": true,
        "hide_legend": false,
        "save_image": false,
        "container_id": "tradingview_widget_${symbol}"
      }`;
    container.current.appendChild(script);
  }, [symbol, interval]);

  return (
    <div
      className="tradingview-widget-container"
      ref={container}
      style={{ height: "100%", width: "100%" }}
    ></div>
  );
}
