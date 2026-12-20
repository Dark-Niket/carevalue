/**
 * Format a numeric value as Indian Rupees (INR), rounded to whole rupees by default.
 */
export function formatINR(amount: number): string {
  if (!Number.isFinite(amount)) {
    return '₹0';
  }
  return new Intl.NumberFormat('en-IN', {
    style: 'currency',
    currency: 'INR',
    maximumFractionDigits: 0,
  }).format(Math.round(amount));
}

/**
 * Format hours per day cleanly (e.g. 4 -> "4 hrs/day", 1.5 -> "1.5 hrs/day").
 */
export function formatHours(hours: number): string {
  if (!Number.isFinite(hours)) {
    return '0 hrs/day';
  }
  const rounded = Number.isInteger(hours) ? hours : Number(hours.toFixed(2));
  return `${rounded} ${rounded === 1 ? 'hr' : 'hrs'}/day`;
}

/**
 * Format coverage months cleanly (e.g. 15.29 -> "15.3 months" or "15.29 months").
 */
export function formatCoverageMonths(months: number | null): string {
  if (months === null || !Number.isFinite(months)) {
    return 'Not calculable';
  }
  const formatted = months.toFixed(2);
  return `${formatted} ${months === 1 ? 'month' : 'months'}`;
}
