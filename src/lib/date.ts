/**
 * Parse a canonical calendar date without JavaScript's silent rollover of
 * impossible dates (for example, February 30 becomes March 2).
 * Rendering and RSS publication must agree on the exact UTC day.
 */
export function parseNewsDate(value: string): Date {
  if (!/^\d{4}-(0[1-9]|1[0-2])-(0[1-9]|[12]\d|3[01])$/.test(value)) {
    throw new RangeError("Invalid news publication date: " + value);
  }
  const date = new Date(value + "T00:00:00.000Z");
  if (!Number.isFinite(date.valueOf()) ||
      date.toISOString().slice(0, 10) !== value) {
    throw new RangeError("Invalid news publication date: " + value);
  }
  return date;
}

/** Display dates independently of the build runner's locale or timezone. */
export function formatNewsDate(value: string): string {
  return new Intl.DateTimeFormat("en-GB", {
    day: "numeric",
    month: "long",
    year: "numeric",
    timeZone: "UTC",
  }).format(parseNewsDate(value));
}
