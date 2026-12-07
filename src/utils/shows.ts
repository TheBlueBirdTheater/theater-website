import { getCollection, type CollectionEntry } from 'astro:content';
import { getCurrentSeason } from '@utils/seasons';
import { addDays, venueToday } from '@utils/showings';

const CURRENT_WINDOW_DAYS = 14;

/**
 * Derives a display status from today's date and a sorted list of date strings, rather
 * than trusting a hand-maintained field — an entry shouldn't read as "Now Playing" until
 * it's within CURRENT_WINDOW_DAYS of opening. Shared by shows (runDates) and events (showDates).
 */
export function getStatusFromDates(dates: string[], today: Date = new Date()): 'upcoming' | 'current' | 'past' {
  if (dates.length === 0) return 'upcoming';

  // Plain "YYYY-MM-DD" strings compare correctly; "today" is the venue's (Eastern) date.
  const todayStr = venueToday(today);
  const currentWindowStart = addDays(dates[0], -CURRENT_WINDOW_DAYS);

  if (todayStr > dates[dates.length - 1]) return 'past';
  if (todayStr >= currentWindowStart) return 'current';
  return 'upcoming';
}

export function getShowStatus(
  show: CollectionEntry<'shows'>,
  today: Date = new Date()
): 'upcoming' | 'current' | 'past' {
  return getStatusFromDates(
    show.data.runDates.map((rd) => rd.date),
    today
  );
}

export function getEventStatus(
  event: CollectionEntry<'events'>,
  today: Date = new Date()
): 'upcoming' | 'current' | 'past' {
  return getStatusFromDates(
    event.data.showDates.map((sd) => sd.date),
    today
  );
}

export type TicketState = 'onSale' | 'upcoming' | 'past';

/**
 * Whether a "Get Tickets" button should link out, show an "on sale {date}" label, or be hidden
 * because the last showing has passed. Evaluated at build time, like getShowStatus.
 */
export function getTicketState(
  opts: { onSaleDate?: string; allShowingsPast: boolean },
  today: Date = new Date()
): TicketState {
  if (opts.allShowingsPast) return 'past';
  if (opts.onSaleDate && venueToday(today) < opts.onSaleDate) return 'upcoming';
  return 'onSale';
}

export async function getCurrentShow() {
  const currentSeason = getCurrentSeason();
  const shows = (await getCollection('shows')).filter((show) => show.data.season === currentSeason);
  const withStatus = shows.map((show) => ({ show, status: getShowStatus(show) }));

  const current = withStatus.find((s) => s.status === 'current');
  if (current) return current.show;

  const nextUpcoming = withStatus
    .filter((s) => s.status === 'upcoming' && s.show.data.runDates.length > 0)
    .sort((a, b) => a.show.data.runDates[0].date.localeCompare(b.show.data.runDates[0].date));

  return nextUpcoming[0]?.show ?? shows[0];
}
