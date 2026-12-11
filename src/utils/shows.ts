import { getCollection, type CollectionEntry } from 'astro:content';
import { isBuildableSeason } from '@utils/seasons';
import { venueToday } from '@utils/showings';
import { getStatusFromDates, pickCurrent } from '@utils/schedule';

export { getStatusFromDates };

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

/**
 * The production featured on /tickets: playing now, else the soonest dated upcoming one (this
 * season or next), else null. Drafts are skipped. Never falls back to a past show (TIX-01).
 */
export async function getCurrentShow(today: Date = new Date()) {
  const shows = await getCollection('shows', ({ data }) => !data.draft && isBuildableSeason(data.season, today));
  return pickCurrent(
    shows.map((show) => ({ item: show, dates: show.data.runDates.map((rd) => rd.date) })),
    today
  );
}
