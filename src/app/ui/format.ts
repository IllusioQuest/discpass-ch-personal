/** `1 concept`, `3 concepts`. */
export function plural(n: number, word: string, pluralWord = `${word}s`): string {
  return `${n} ${n === 1 ? word : pluralWord}`;
}

const MONTHS = [
  'January',
  'February',
  'March',
  'April',
  'May',
  'June',
  'July',
  'August',
  'September',
  'October',
  'November',
  'December',
] as const;

const ISO_DATE = /^(\d{4})-(\d{2})-(\d{2})$/;

/**
 * Formats `YYYY-MM-DD` as e.g. `16 September 2026`.
 *
 * Deliberately string-only: `Date` parses a date-only ISO string as UTC and
 * then renders it in the viewer's timezone, which silently shifts the day for
 * anyone west of Greenwich. Session dates are calendar dates, not instants.
 */
export function formatIsoDate(iso: string, monthStyle: 'long' | 'short' = 'long'): string {
  const match = ISO_DATE.exec(iso);
  if (!match) {
    return iso;
  }
  const [, year, month, day] = match;
  const name = MONTHS[Number(month) - 1];
  if (!name) {
    return iso;
  }
  return `${Number(day)} ${monthStyle === 'short' ? name.slice(0, 3) : name} ${year}`;
}
