/**
 * The rules of the Save the date card, kept apart from the drawing so they can be tested: the month
 * as a calendar (Sunday first, as Indian wall calendars print it), and the path the heart takes, hopping
 * from date to date as if looking for the day before it settles on it.
 */

import type { Invitation } from '@/lib/invitation';

/**
 * The town, from the end of the address ("Dhayari, Pune" gives "Pune"). The app's Save the date form
 * asks only for the town, which it sends as the venue with no address, so that is used as it is.
 */
export function townOf(invitation: Pick<Invitation, 'venueName' | 'venueAddress'>): string {
  const parts = invitation.venueAddress.split(',').map((part) => part.trim()).filter(Boolean);
  if (parts.length === 0) return invitation.venueName.trim();
  return parts.length > 1 ? parts[parts.length - 2]! : parts[0]!;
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

export type MonthGrid = {
  year: number;
  /** 0 for January. */
  month: number;
  monthName: string;
  /** The day of the wedding, 1 to 31. */
  day: number;
  /** Weeks of seven cells, Sunday first; null where the month has no day. */
  weeks: Array<Array<number | null>>;
};

/** The month of a `YYYY-MM-DD` day, laid out as a calendar page, or null for anything else. */
export function monthGrid(iso: string): MonthGrid | null {
  const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(iso);
  if (!match) return null;
  const year = Number(match[1]);
  const month = Number(match[2]) - 1;
  const day = Number(match[3]);
  const days = new Date(Date.UTC(year, month + 1, 0)).getUTCDate();
  if (month < 0 || month > 11 || day < 1 || day > days) return null;
  const lead = new Date(Date.UTC(year, month, 1)).getUTCDay();
  const cells: Array<number | null> = [...Array.from({ length: lead }, () => null), ...Array.from({ length: days }, (_, i) => i + 1)];
  while (cells.length % 7 !== 0) cells.push(null);
  const weeks = Array.from({ length: cells.length / 7 }, (_, w) => cells.slice(w * 7, w * 7 + 7));
  return { year, month, monthName: MONTHS[month]!, day, weeks };
}

/** Where a day sits on the page: its week (row) and weekday (column). */
export function cellOf(grid: MonthGrid, day: number): { row: number; col: number } {
  for (let row = 0; row < grid.weeks.length; row += 1) {
    const col = grid.weeks[row]!.indexOf(day);
    if (col >= 0) return { row, col };
  }
  return { row: 0, col: 0 };
}

/**
 * The days the heart visits, ending on the wedding day: a few others first, never the same twice in a
 * row and never the day itself until the end, so the landing is the moment. The same date always gives
 * the same path (no randomness), so the server and the phone agree.
 */
export function heartPath(day: number, daysInMonth: number, hops = 6): number[] {
  const path: number[] = [];
  let seed = day * 7919 + daysInMonth * 104729;
  let last = 0;
  while (path.length < hops) {
    seed = (seed * 1103515245 + 12345) % 2147483648;
    const next = 1 + (seed % daysInMonth);
    if (next === day || next === last) continue;
    path.push(next);
    last = next;
  }
  return [...path, day];
}

/** How many days the month of a grid has. */
export function daysIn(grid: MonthGrid): number {
  return new Date(Date.UTC(grid.year, grid.month + 1, 0)).getUTCDate();
}
