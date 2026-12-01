/**
 * Converts a displayed price such as "$1,800.00" into a number (1800).
 * Removes currency symbols and thousands separators so assertions do not
 * depend on how the store formats money.
 */
export function parsePrice(text: string | null): number {
  if (!text) throw new Error('Price text was empty');
  const cleaned = text.replace(/[^0-9.,-]/g, '').replace(/,/g, '');
  const value = Number.parseFloat(cleaned);
  if (Number.isNaN(value)) {
    throw new Error(`Could not parse a price from "${text}"`);
  }
  return value;
}

/** Rounds to 2 decimals to avoid floating point noise (e.g. 0.1 + 0.2). */
export function roundMoney(value: number): number {
  return Math.round(value * 100) / 100;
}
