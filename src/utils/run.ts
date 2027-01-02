import { formatDate, formatDateRange, formatEventDates, formatTime } from '@utils/dates';
import { CURRENT_WINDOW_DAYS } from '@utils/schedule';
import { getSale, isShow, type EventEntry, type ShowEntry } from '@utils/shows';
import { addDays, getNextShowing, isOff, remaining, venueToday, type Showing } from '@utils/showings';

const weekday = (date: string) =>
  new Intl.DateTimeFormat('en-US', { weekday: 'long', timeZone: 'UTC' }).format(new Date(`${date}T00:00:00Z`));

export interface RunSummary {
  /** The whole run ("December 10–13, 2026"), or null when only one day is left. */
  range: string | null;
  /** The next performance: "Tuesday, August 3, 2027", without the year when the range gives it. */
  day: string;
  /** "at 7:00 PM", or "" while the time is not set. */
  at: string;
  /** Start time of the next performance, e.g. "7:00 PM". */
  time?: string;
  /** Every remaining date, sorted, one per day. */
  days: string[];
  /** True once the run has opened, except during a long gap before its next date. */
  started: boolean;
}

/** The dates a visitor needs first: when the next performance is, and how long the run lasts. */
export function summarizeRun(entry: ShowEntry | EventEntry, today: Date = new Date()): RunSummary | null {
  const todayStr = venueToday(today);
  const playing = getSale(entry, today).showings.filter((s) => !isOff(s));
  const ahead = remaining(playing, today);
  if (ahead.length === 0) return null;

  const next = getNextShowing(ahead, today).next ?? ahead[0];
  const days = [...new Set(ahead.map((s) => s.date))];
  const allDays = [...new Set(playing.map((s) => s.date))].map((date) => ({ date }));
  const day = formatDate(next.date);
  const time = next.time ? formatTime(next.time) : undefined;

  return {
    range: days.length > 1 ? (isShow(entry) ? formatDateRange(allDays) : formatEventDates(allDays)) : null,
    day: `${weekday(next.date)}, ${days.length > 1 ? day.replace(/, \d{4}$/, '') : day}`,
    at: time ? `at ${time}` : '',
    time,
    days,
    started: playing[0].date <= todayStr && next.date <= addDays(todayStr, CURRENT_WINDOW_DAYS),
  };
}

/** Dates as listed on cards and in "Coming up": the run or days, without cancelled performances. */
export function listedDates(entry: ShowEntry | EventEntry): string {
  const { showings } = getSale(entry);
  // A production that is entirely cancelled keeps its dates, next to the word "Cancelled".
  const playing = showings.some((s) => !isOff(s)) ? showings.filter((s) => !isOff(s)) : showings;
  const days = [...new Set(playing.map((s) => s.date))].map((date) => ({ date }));
  return isShow(entry) ? formatDateRange(days) : formatEventDates(days);
}

/** One performance in words: "Saturday, March 20 at 7:30 PM". */
export const showingLabel = ({ date, time }: Showing): string =>
  `${weekday(date)}, ${formatDate(date).replace(/, \d{4}$/, '')}${time ? ` at ${formatTime(time)}` : ', time to be announced'}`;

/** Performances still to come and going ahead, soonest first. */
export const upcomingShowings = (entry: ShowEntry | EventEntry, today: Date = new Date()): Showing[] =>
  remaining(getSale(entry, today).showings, today)
    .filter((s) => !isOff(s))
    .sort((a, b) => `${a.date}${a.time ?? '99'}`.localeCompare(`${b.date}${b.time ?? '99'}`));

/**
 * Remaining performances that are sold out while others still have seats, so nobody is sent to the
 * seller to find out. Empty when the whole run is sold out: the status already says that.
 */
export function soldOutShowings(entry: ShowEntry | EventEntry, today: Date = new Date()): Showing[] {
  const ahead = upcomingShowings(entry, today);
  const gone = ahead.filter((s) => s.status === 'soldOut');
  return gone.length < ahead.length ? gone : [];
}

/** "Sold out: Saturday, March 20", with the time only when that day has another performance; "" when none. */
export function soldOutLine(entry: ShowEntry | EventEntry, today: Date = new Date()): string {
  const gone = soldOutShowings(entry, today);
  if (gone.length === 0) return '';
  if (gone.length > 2) return `${gone.length} performances are sold out`;
  const ahead = upcomingShowings(entry, today);
  return `Sold out: ${gone
    .map((s) => (ahead.filter((a) => a.date === s.date).length > 1 ? showingLabel(s) : showingLabel(s).replace(/( at |, time).*$/, '')))
    .join('; ')}`;
}
