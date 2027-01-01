/** Set by an editor on a whole production or on one performance. Blank means it is going ahead and the dates decide. */
export type SaleStatus = 'soldOut' | 'postponed' | 'cancelled';

export interface Showing {
  date: string;
  /** HH:MM 24-hour. Undefined means the time for this date is still TBA. */
  time?: string;
  label?: string;
  /** e.g. "ASL-Interpreted", "Sensory-Friendly" — an accommodation specific to this performance. */
  accessibilityTag?: string;
  status?: SaleStatus;
}

/** True when a performance will not happen on its listed date. */
export const isOff = (showing: { status?: SaleStatus }): boolean =>
  showing.status === 'cancelled' || showing.status === 'postponed';

export interface NextShowingResult {
  next: Showing | null;
  isPast: boolean;
}

const VENUE_TIME_ZONE = 'America/New_York';

/** Reads the current UTC offset (minutes, e.g. -240 for EDT) for `date` in `VENUE_TIME_ZONE`. */
function venueOffsetMinutes(date: Date): number {
  const offsetName = new Intl.DateTimeFormat('en-US', {
    timeZone: VENUE_TIME_ZONE,
    timeZoneName: 'longOffset',
  })
    .formatToParts(date)
    .find((part) => part.type === 'timeZoneName')?.value;

  const match = offsetName?.match(/GMT([+-])(\d{2}):(\d{2})/);
  if (!match) return -300; // fall back to standard time (EST) if the runtime can't resolve it
  const sign = match[1] === '-' ? -1 : 1;
  return sign * (Number(match[2]) * 60 + Number(match[3]));
}

/**
 * Resolves a showing's wall-clock date/time (always America/New_York — this is a single
 * South Carolina venue) to the true UTC instant, correcting for DST on that specific date
 * rather than "today." Returns null for TBA showings (no time), which have no fixed instant.
 */
export function toUtcInstant(showing: Showing): Date | null {
  if (!showing.time) return null;
  return venueWallClockToUtc(showing.date, showing.time);
}

/**
 * The UTC instant of a venue wall-clock moment (`date` "YYYY-MM-DD", `time` "HH:mm" or
 * "HH:mm:ss"), using the venue's offset on that date, independent of the build machine's zone.
 */
export function venueWallClockToUtc(date: string, time: string): Date {
  const [hours, minutes, seconds = 0] = time.split(':').map(Number);
  const [year, month, day] = date.split('-').map(Number);

  // Treat the wall-clock numbers as if they were UTC just to ask "what's the venue's
  // offset around this date" — then shift by that offset to get the real UTC instant.
  const approxUtc = new Date(Date.UTC(year, month - 1, day, hours, minutes, seconds));
  const offsetMinutes = venueOffsetMinutes(approxUtc);
  return new Date(approxUtc.getTime() - offsetMinutes * 60000);
}

/**
 * The calendar date ("YYYY-MM-DD") it is at the venue at `now`. Build servers run in UTC,
 * where the date rolls over at 7–8 PM Eastern; every "is it past / on sale yet / which
 * season" comparison against content dates must use this instead of the machine's date.
 */
export function venueToday(now: Date = new Date()): string {
  const parts = new Intl.DateTimeFormat('en-US', {
    timeZone: VENUE_TIME_ZONE,
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
  }).formatToParts(now);
  const get = (type: string) => parts.find((part) => part.type === type)?.value ?? '';
  return `${get('year')}-${get('month')}-${get('day')}`;
}

/** Calendar-date arithmetic on "YYYY-MM-DD" strings (no time zone involved). */
export function addDays(date: string, days: number): string {
  const d = new Date(`${date}T00:00:00Z`);
  d.setUTCDate(d.getUTCDate() + days);
  return d.toISOString().slice(0, 10);
}

function formatOffset(minutes: number): string {
  const sign = minutes <= 0 ? '-' : '+';
  const abs = Math.abs(minutes);
  const hh = String(Math.floor(abs / 60)).padStart(2, '0');
  const mm = String(abs % 60).padStart(2, '0');
  return `${sign}${hh}:${mm}`;
}

/**
 * Renders a showing's wall-clock date/time as a full offset-aware ISO 8601 string
 * (e.g. "2026-09-11T19:30:00-04:00"), suitable for JSON-LD `startDate`. Returns null
 * for TBA showings (no time) — callers should fall back to a date-only string.
 */
export function toVenueIsoString(showing: Showing): string | null {
  if (!showing.time) return null;
  const [hours, minutes] = showing.time.split(':').map(Number);
  const [year, month, day] = showing.date.split('-').map(Number);
  const approxUtc = new Date(Date.UTC(year, month - 1, day, hours, minutes));
  const offsetMinutes = venueOffsetMinutes(approxUtc);
  return `${showing.date}T${showing.time}:00${formatOffset(offsetMinutes)}`;
}

function toDateTime(showing: Showing, endOfDay = false): Date {
  return venueWallClockToUtc(showing.date, showing.time ?? (endOfDay ? '23:59:59' : '00:00:00'));
}

/**
 * ISO instant after which a run is over, for hiding ticket buttons in the browser if the site has
 * not been rebuilt since. Undated entries have none.
 */
export function runEndsAt(showings: Showing[]): string | undefined {
  if (showings.length === 0) return undefined;
  return new Date(Math.max(...showings.map((showing) => toDateTime(showing, true).getTime()))).toISOString();
}

/** Performances that have not started. One with no time yet counts until the end of its day. */
export const remaining = (showings: Showing[], now: Date = new Date()): Showing[] =>
  showings.filter((showing) => toDateTime(showing, true).getTime() >= now.getTime());

/**
 * When a production next comes up, as a sortable ISO instant: its next performance that is going
 * ahead, or the next planned one if none is. Undefined when it is undated or nothing is left.
 */
export function comesUpAt(showings: Showing[], now: Date = new Date()): string | undefined {
  const ahead = remaining(showings, now);
  const going = ahead.filter((showing) => !isOff(showing));
  return (going.length > 0 ? going : ahead).map((showing) => toDateTime(showing, true).toISOString()).sort()[0];
}

/**
 * Finds the next upcoming showing to count down to, and whether the whole run has ended. Cancelled
 * and postponed performances are never "next"; a sold-out one is only when no other has seats.
 * TBA showings (no time) are never a countdown target — there's no specific instant to
 * count down to — but they still count toward `isPast` via that date's end-of-day cutoff.
 */
export function getNextShowing(showings: Showing[], now: Date = new Date()): NextShowingResult {
  if (showings.length === 0) return { next: null, isPast: false };

  const upcomingTimed = showings
    .filter((showing) => showing.time && !isOff(showing))
    .map((showing) => ({ showing, at: toDateTime(showing) }))
    .sort((a, b) => a.at.getTime() - b.at.getTime())
    .filter(({ at }) => at.getTime() >= now.getTime());
  const nextUp = upcomingTimed.find(({ showing }) => showing.status !== 'soldOut') ?? upcomingTimed[0];

  const lastCutoff = Math.max(...showings.map((showing) => toDateTime(showing, true).getTime()));

  return {
    next: nextUp?.showing ?? null,
    isPast: now.getTime() > lastCutoff,
  };
}
