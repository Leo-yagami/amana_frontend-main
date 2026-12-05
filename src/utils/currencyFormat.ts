/**
 * Formats monetary amounts in a compact, human-readable format
 * with reasonable significant figures (e.g. "ETB 1.25M", "ETB 450K", "ETB 850").
 */
export function formatCompactCurrency(amount?: number | null, currency = "ETB"): string {
  if (amount === undefined || amount === null || Number.isNaN(amount)) {
    return `${currency} 0`;
  }

  const isNegative = amount < 0;
  const absAmount = Math.abs(amount);

  let formatted = "";
  if (absAmount >= 1_000_000_000) {
    const value = absAmount / 1_000_000_000;
    formatted = `${cleanSigFigs(value, 2)}B`;
  } else if (absAmount >= 1_000_000) {
    const value = absAmount / 1_000_000;
    formatted = `${cleanSigFigs(value, 2)}M`;
  } else if (absAmount >= 1_000) {
    const value = absAmount / 1_000;
    formatted = `${cleanSigFigs(value, 1)}K`;
  } else {
    formatted = Math.round(absAmount).toLocaleString();
  }

  const prefix = isNegative ? `-${currency} ` : `${currency} `;
  return `${prefix}${formatted}`;
}

function cleanSigFigs(val: number, maxDecimals: number): string {
  const fixed = val.toFixed(maxDecimals);
  return fixed.replace(/\.?0+$/, "");
}
