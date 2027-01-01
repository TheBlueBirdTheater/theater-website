// Pure scheduling rules (no astro:content), so scripts/test-show-dates.mjs can test them with
// plain Node. shows.ts and whatsOn.ts wrap these with the content collections.
import { addDays, comesUpAt, isOff, remaining, venueToday, type SaleStatus, type Showing } from './showings.ts';

export type DateStatus = 'upcoming' | 'current' | 'past';

/** An entry reads as "Now Playing" when its next date is at most this many days away. */
export const CURRENT_WINDOW_DAYS = 14;

/**
 * Display status from today's date and a sorted list of "YYYY-MM-DD" dates, rather than a
 * hand-maintained field. Shared by shows (runDates) and events (showDates). It looks at the next
 * date, so an event with dates months apart is not "Now Playing" in between.
 */
export function getStatusFromDates(dates: string[], today: Date = new Date()): DateStatus {
  if (dates.length === 0) return 'upcoming';

  // Plain "YYYY-MM-DD" strings compare correctly; "today" is the venue's (Eastern) date.
  const todayStr = venueToday(today);
  const next = dates.find((date) => date >= todayStr);
  if (!next) return 'past';
  return todayStr >= addDays(next, -CURRENT_WINDOW_DAYS) ? 'current' : 'upcoming';
}

/**
 * Productions with a performance still to come, soonest first, by their next performance and not
 * their opening one. Past and undated productions are left out (audit TIX-01: the old fallback
 * featured the season's first show, which could have closed months ago).
 */
export function soonestFirst<T>(items: { item: T; showings: Showing[] }[], now: Date = new Date()): T[] {
  return items
    .map(({ item, showings }) => ({ item, at: comesUpAt(showings, now) }))
    .filter((entry): entry is { item: T; at: string } => entry.at !== undefined)
    .sort((a, b) => a.at.localeCompare(b.at))
    .map(({ item }) => item);
}

/**
 * Seasons are calendar years, and pages list entries by season, so an entry's season must be
 * the year of its last date (audit CON-01: an August 2027 event filed under 2026 showed up as
 * "next" with nothing in between). For a run that crosses New Year that is the later year: only
 * the current and next seasons are built, so filing it under the earlier year would take its
 * page down on January 1, mid-run (audit CMS-02). Undated (TBA) entries can't be checked.
 */
export function seasonMatchesDates(season: string, dates: string[]): boolean {
  if (dates.length === 0) return true;
  const latest = dates.reduce((max, d) => (d > max ? d : max));
  return latest.slice(0, 4) === season;
}

export type TicketState = 'onSale' | 'upcoming' | 'past' | 'unannounced' | 'unconfirmed' | SaleStatus;

/** Words for an editor-set status, on badges, in date lists and in place of the ticket button. */
export const SALE_STATUS_LABEL: Record<SaleStatus, string> = {
  soldOut: 'Sold Out',
  postponed: 'Postponed',
  cancelled: 'Cancelled',
};

/**
 * The status of a whole production: what the editor set for it, or what its remaining
 * performances add up to (every one sold out, or none going ahead). Otherwise undefined.
 */
export function effectiveStatus(
  status: SaleStatus | undefined,
  showings: Showing[],
  today: Date = new Date()
): SaleStatus | undefined {
  if (status) return status;
  const ahead = remaining(showings, today);
  if (ahead.length === 0) return undefined;
  const playing = ahead.filter((s) => !isOff(s));
  if (playing.length === 0) return ahead.some((s) => s.status === 'postponed') ? 'postponed' : 'cancelled';
  return playing.every((s) => s.status === 'soldOut') ? 'soldOut' : undefined;
}

/**
 * The one place that decides what a ticket button may do. 'unannounced' (no dates yet) and 'past'
 * never show a button; 'upcoming' shows "on sale {date}"; a status an editor set replaces the
 * button with that word; only 'onSale' links out. 'unconfirmed' means nothing says tickets exist yet
 * (no price, Ludus number or on-sale date), so the site promises none.
 */
export function getTicketState(
  opts: { hasDates: boolean; onSaleDate?: string; allShowingsPast: boolean; status?: SaleStatus; hasTicketInfo?: boolean },
  today: Date = new Date()
): TicketState {
  if (opts.status === 'cancelled' || opts.status === 'postponed') return opts.status;
  if (!opts.hasDates) return 'unannounced';
  if (opts.allShowingsPast) return 'past';
  if (opts.status) return opts.status;
  if (opts.onSaleDate && venueToday(today) < opts.onSaleDate) return 'upcoming';
  return opts.hasTicketInfo === false ? 'unconfirmed' : 'onSale';
}

/**
 * True for an entry announced in an earlier season that never got dates. It has not been
 * performed, so it stays with what is coming up and is never listed in the archive.
 */
export function isCarriedOver(season: string, dates: string[], currentSeason: string): boolean {
  return dates.length === 0 && Number(season) < Number(currentSeason);
}

/** Dates that change what a production's pages and listings show. */
export interface ScheduleEntry {
  /** Performance (or event) dates, "YYYY-MM-DD". */
  dates: string[];
  ticketsOnSaleDate?: string;
  /** Audition and callback dates, which drop off /auditions/ once past. */
  auditionDates?: string[];
}

/**
 * Every venue date on which a fresh build would differ from yesterday's (audit OPS-02), for the
 * scheduled rebuild (.github/workflows/scheduled-rebuild.yml): the start of each "Now Playing"
 * window, the day tickets go on sale, the day after each performance or audition (the next
 * performance, "past" status and listings move on), and January 1 of the following year (the
 * season and copyright year roll over). Sorted, unique, and never before `from`.
 */
export function rebuildDates(entries: ScheduleEntry[], from: string): string[] {
  const out = new Set<string>([`${Number(from.slice(0, 4)) + 1}-01-01`]);
  for (const entry of entries) {
    [...entry.dates].sort().forEach((date, i, sorted) => {
      const windowStart = addDays(date, -CURRENT_WINDOW_DAYS);
      if (i === 0 || windowStart > sorted[i - 1]) out.add(windowStart);
    });
    if (entry.ticketsOnSaleDate) out.add(entry.ticketsOnSaleDate);
    for (const d of [...entry.dates, ...(entry.auditionDates ?? [])]) out.add(addDays(d, 1));
  }
  return [...out].filter((d) => d > from).sort();
}

/**
 * True when a build made on `builtOn` is stale on `today`: a rebuild date falls after the build
 * and on or before today. Catching up this way means a skipped or failed day is not lost.
 */
export function isRebuildDue(schedule: { builtOn: string; rebuildOn: string[] }, today: string): boolean {
  return schedule.rebuildOn.some((d) => d > schedule.builtOn && d <= today);
}

/**
 * A run that crosses New Year is filed under its last date's year (CMS-02), i.e. next season,
 * but it is playing in this one. Listings for a season therefore also take next-season entries
 * whose first date falls in this season's year.
 */
export function startsInSeason(firstDateStr: string | undefined, season: string): boolean {
  return firstDateStr?.slice(0, 4) === season;
}
