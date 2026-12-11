// Pure scheduling rules (no astro:content), so scripts/test-show-dates.mjs can test them with
// plain Node. shows.ts and whatsOn.ts wrap these with the content collections.
import { addDays, venueToday } from './showings.ts';

export type DateStatus = 'upcoming' | 'current' | 'past';

/** An entry reads as "Now Playing" from this many days before it opens. */
export const CURRENT_WINDOW_DAYS = 14;

/**
 * Display status from today's date and a sorted list of "YYYY-MM-DD" dates, rather than a
 * hand-maintained field. Shared by shows (runDates) and events (showDates).
 */
export function getStatusFromDates(dates: string[], today: Date = new Date()): DateStatus {
  if (dates.length === 0) return 'upcoming';

  // Plain "YYYY-MM-DD" strings compare correctly; "today" is the venue's (Eastern) date.
  const todayStr = venueToday(today);
  const currentWindowStart = addDays(dates[0], -CURRENT_WINDOW_DAYS);

  if (todayStr > dates[dates.length - 1]) return 'past';
  if (todayStr >= currentWindowStart) return 'current';
  return 'upcoming';
}

/**
 * The production to feature on /tickets: the one playing now, else the soonest dated upcoming
 * one, else null. Never a past production (audit TIX-01: the old fallback returned the
 * season's first show, which could have closed months ago).
 */
export function pickCurrent<T>(items: { item: T; dates: string[] }[], today: Date = new Date()): T | null {
  const withStatus = items.map((entry) => ({ ...entry, status: getStatusFromDates(entry.dates, today) }));
  const current = withStatus.find((entry) => entry.status === 'current' && entry.dates.length > 0);
  if (current) return current.item;
  const next = withStatus
    .filter((entry) => entry.status === 'upcoming' && entry.dates.length > 0)
    .sort((a, b) => a.dates[0].localeCompare(b.dates[0]))[0];
  return next?.item ?? null;
}

/**
 * Seasons are calendar years, and pages list entries by season, so an entry's season must be
 * the year of its first date (audit CON-01: an August 2027 event filed under 2026 showed up as
 * "next" with nothing in between). Undated (TBA) entries can't be checked.
 */
export function seasonMatchesDates(season: string, dates: string[]): boolean {
  if (dates.length === 0) return true;
  const earliest = dates.reduce((min, d) => (d < min ? d : min));
  return earliest.slice(0, 4) === season;
}
