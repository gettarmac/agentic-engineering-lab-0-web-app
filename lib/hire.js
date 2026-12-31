/**
 * The rules of the hire counter. Nothing in this file touches the server, a
 * file or the clock: each function takes plain values and returns plain
 * values, so every rule can be tested on its own.
 *
 * Money is whole cents. Dates are "YYYY-MM-DD" strings.
 */

/** How long a hire runs when the customer does not say. */
export const DEFAULT_HIRE_DAYS = 7;

const DAY_MS = 24 * 60 * 60 * 1000;

function toUtc(date) {
  const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(date);
  if (!match) throw new Error(`not a date: ${date}`);
  return Date.UTC(Number(match[1]), Number(match[2]) - 1, Number(match[3]));
}

/** Whole days from one date to another; negative when `to` is the earlier one. */
export function daysBetween(from, to) {
  return Math.round((toUtc(to) - toUtc(from)) / DAY_MS);
}

export function addDays(date, days) {
  return new Date(toUtc(date) + days * DAY_MS).toISOString().slice(0, 10);
}

/** A hire is due back a week after it goes out unless the customer asks for longer. */
export function defaultDueDate(startDate) {
  return addDays(startDate, DEFAULT_HIRE_DAYS);
}

/**
 * What the customer owes for the days the item was out. The counter's rule:
 * you pay for at least one day, and a return dated before the hire started is
 * a mistake at the counter, not a free hire.
 */
export function hireTotal(hire, returnedDate) {
  const days = daysBetween(hire.startDate, returnedDate);
  if (days < 0) throw new Error("returned before the hire started");
  return Math.max(1, days) * hire.dailyRateCents;
}

/** Cents to the string the receipt prints: 1250 becomes "$12.50". */
export function formatMoney(cents) {
  return `$${(cents / 100).toFixed(2)}`;
}
