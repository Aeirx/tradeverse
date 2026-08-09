/**
 * Categorical palette for allocation segments, and the cash slice.
 *
 * These are CSS variable references rather than literal hex, so the donut
 * re-themes with the rest of the app. They must be applied through a `style`
 * property (`style={{ stroke: color }}`) — SVG presentation attributes do
 * not resolve var().
 */
export const DONUT_COLORS = [
  "var(--tv-seg-1)",
  "var(--tv-seg-2)",
  "var(--tv-seg-3)",
  "var(--tv-seg-4)",
  "var(--tv-seg-5)",
  "var(--tv-seg-6)",
];

export const CASH_COLOR = "var(--tv-seg-cash)";
