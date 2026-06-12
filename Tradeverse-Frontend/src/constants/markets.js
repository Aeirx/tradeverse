// Shared market constants. Single source of truth for symbol lists used by
// the bot panel, the watchlist, the ticker tape, and the dashboard's
// default targets.

export const ALL_TARGETS = [
  "AAPL",
  "MSFT",
  "TSLA",
  "NVDA",
  "AMZN",
  "META",
  "GOOGL",
  "AMD",
  "COIN",
];

// `base` is a decorative fallback price + change% used by the ticker tape /
// watchlist before a live quote has been fetched. Live prices (from
// /trades/price/:symbol) always take precedence wherever available.
export const POPULAR_STOCKS = [
  { symbol: "AAPL", name: "Apple Inc.", base: 189.77, chg: -0.42 },
  { symbol: "MSFT", name: "Microsoft Corp.", base: 428.1, chg: 0.61 },
  { symbol: "TSLA", name: "Tesla Inc.", base: 248.42, chg: 1.3 },
  { symbol: "NVDA", name: "NVIDIA Corp.", base: 891.2, chg: 2.91 },
  { symbol: "AMZN", name: "Amazon.com Inc.", base: 186.33, chg: 0.18 },
  { symbol: "META", name: "Meta Platforms", base: 512.74, chg: -1.04 },
  { symbol: "GOOGL", name: "Alphabet Inc.", base: 176.92, chg: 0.44 },
  { symbol: "NFLX", name: "Netflix Inc.", base: 667.81, chg: -0.21 },
  { symbol: "AMD", name: "Advanced Micro Devices", base: 162.05, chg: 1.72 },
  { symbol: "INTC", name: "Intel Corp.", base: 31.44, chg: -2.1 },
  { symbol: "COIN", name: "Coinbase Global", base: 236.41, chg: 3.55 },
  { symbol: "SPY", name: "S&P 500 ETF Trust", base: 548.2, chg: 0.36 },
];

/** Friendly company name for a symbol (falls back to the symbol itself). */
export function nameFor(symbol) {
  return POPULAR_STOCKS.find((s) => s.symbol === symbol)?.name || symbol;
}
