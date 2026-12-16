export const DEFAULT_CURRENCY = "ZMW";

/**
 * Formats a numeric amount consistently using Zambian Kwacha (ZMW) by default.
 * Example: formatCurrency(28450) -> "ZMW 28,450.00"
 */
export function formatCurrency(
  amount: number,
  currency: string = DEFAULT_CURRENCY
): string {
  const safeAmount = Number.isFinite(amount) ? amount : 0;
  const formattedNumber = new Intl.NumberFormat("en-ZM", {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  }).format(safeAmount);
  return `${currency.toUpperCase()} ${formattedNumber}`;
}
