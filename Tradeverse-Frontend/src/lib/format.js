/** Currency formatter: fmtUsd(-1234.5) → "−$1,234.50" */
export function fmtUsd(n) {
  if (n === null || n === undefined || Number.isNaN(Number(n))) return "—";
  const v = Number(n);
  return (
    (v < 0 ? "−$" : "$") +
    Math.abs(v).toLocaleString(undefined, {
      minimumFractionDigits: 2,
      maximumFractionDigits: 2,
    })
  );
}

/** Signed currency: fmtUsdSigned(12.3) → "+$12.30" */
export function fmtUsdSigned(n) {
  if (n === null || n === undefined || Number.isNaN(Number(n))) return "—";
  return (Number(n) >= 0 ? "+" : "") + fmtUsd(n);
}

/** Signed percent: fmtPct(-1.234) → "−1.23%" */
export function fmtPct(n, digits = 2) {
  if (n === null || n === undefined || Number.isNaN(Number(n))) return "—";
  const v = Number(n);
  return (v < 0 ? "−" : "+") + Math.abs(v).toFixed(digits) + "%";
}
