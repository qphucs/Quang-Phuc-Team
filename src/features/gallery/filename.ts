/**
 * Reads the capture time from a file name that starts with a Unix timestamp
 * (e.g. "1796481646543_..._abc.jpg": milliseconds, or "1796481646_..." seconds).
 * Returns null when the name has no usable timestamp prefix.
 */
export function takenAtFromFileName(name: string): Date | null {
  const match = /^(\d{10}|\d{13})(?=\D)/.exec(name);
  if (!match) return null;
  const digits = match[1];
  const ms = digits.length === 13 ? Number(digits) : Number(digits) * 1000;
  const date = new Date(ms);
  return Number.isNaN(date.getTime()) ? null : date;
}
