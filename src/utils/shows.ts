import { getCollection, type CollectionEntry } from 'astro:content';
import { getTicketUrl } from '@data/venue';
import { hasPublicPage, isActiveSeason } from '@utils/seasons';
import { getNextShowing, isOff, runEndsAt, type SaleStatus, type Showing } from '@utils/showings';
import { effectiveStatus, getStatusFromDates, getTicketState, pickCurrent, type TicketState } from '@utils/schedule';

export type { TicketState };

export type ShowEntry = CollectionEntry<'shows'> | CollectionEntry<'archivedShows'>;
export type EventEntry = CollectionEntry<'events'> | CollectionEntry<'archivedEvents'>;

/** URL segment for an entry. Archived entries sit in a season folder ("2024/frozen"); the URL never had it. */
export const pageSlug = (entry: { id: string }): string => entry.id.split('/').at(-1)!;

/** Live entries plus archived ones, minus an archived entry whose URL a newer production reuses. */
function withArchive<L extends { id: string }, A extends { id: string }>(live: L[], archived: A[]): (L | A)[] {
  const taken = new Set(live.map(pageSlug));
  return [...live, ...archived.filter((entry) => !taken.has(pageSlug(entry)))];
}

/** Every show that has its own page, past seasons included. */
export async function getShowsWithPages(): Promise<ShowEntry[]> {
  const live = await getCollection('shows', ({ data }) => !data.draft && hasPublicPage(data.season));
  return withArchive(live, await getCollection('archivedShows', ({ data }) => !data.draft));
}

/** Every event that has its own page, past seasons included. */
export async function getEventsWithPages(): Promise<EventEntry[]> {
  const live = await getCollection('events', ({ data }) => !data.draft && hasPublicPage(data.season));
  return withArchive(live, await getCollection('archivedEvents', ({ data }) => !data.draft));
}

export const showShowings = (show: ShowEntry): Showing[] =>
  show.data.runDates.map(({ date, time, label, accessibilityTag, status }) => ({ date, time, label, accessibilityTag, status }));

export const eventShowings = (event: EventEntry): Showing[] =>
  event.data.showDates.flatMap((sd) =>
    sd.times && sd.times.length > 0
      ? sd.times.map(({ time, label, accessibilityTag, status }) => ({ date: sd.date, time, label, accessibilityTag, status }))
      : [{ date: sd.date }]
  );

export const isShow = (entry: ShowEntry | EventEntry): entry is ShowEntry => 'runDates' in entry.data;

/** The show's or event's own page. */
export const entryHref = (entry: ShowEntry | EventEntry): string =>
  `/${isShow(entry) ? 'shows' : 'events'}/${pageSlug(entry)}/`;

export interface Sale {
  /** Every announced performance, cancelled and postponed ones included. */
  showings: Showing[];
  /** What a ticket button may do. */
  state: TicketState;
  /** Set when the production as a whole is sold out, postponed or cancelled. */
  status?: SaleStatus;
  /** "Now Playing", "Upcoming" or "Past", from the dates alone. */
  dateStatus: 'upcoming' | 'current' | 'past';
  /** Its Ludus page when ludusShowId is set, otherwise the ticket box on /tickets/. */
  ticketUrl: string;
  /** ISO instant the run ends, after which the browser hides ticket buttons. */
  expires?: string;
}

/** Everything a page needs to decide how to sell, label or stop selling a production. */
export function getSale(entry: ShowEntry | EventEntry, today: Date = new Date()): Sale {
  const showings = isShow(entry) ? showShowings(entry) : eventShowings(entry);
  const status = effectiveStatus(entry.data.saleStatus, showings, today);
  return {
    showings,
    status,
    state: getTicketState(
      {
        hasDates: showings.length > 0,
        onSaleDate: entry.data.ticketsOnSaleDate,
        allShowingsPast: getNextShowing(showings, today).isPast,
        status,
      },
      today
    ),
    dateStatus: getStatusFromDates(showings.map((s) => s.date), today),
    ticketUrl: getTicketUrl(entry.data.ludusShowId),
    expires: runEndsAt(showings),
  };
}

/** True when a production can lead the homepage or /tickets/: at least one performance is going ahead. */
export function isGoingAhead(entry: ShowEntry | EventEntry, today: Date = new Date()): boolean {
  const { status } = getSale(entry, today);
  return status !== 'cancelled' && status !== 'postponed';
}

/**
 * The production featured on /tickets: playing now, else the soonest dated upcoming one (this
 * season or next), else null. Drafts and cancelled shows are skipped. Never falls back to a past
 * show (TIX-01).
 */
export async function getCurrentShow(today: Date = new Date()) {
  const shows = await getCollection('shows', ({ data }) => !data.draft && isActiveSeason(data.season, today));
  return pickCurrent(
    shows
      .filter((show) => isGoingAhead(show, today))
      .map((show) => ({ item: show, dates: showShowings(show).filter((s) => !isOff(s)).map((s) => s.date) })),
    today
  );
}
