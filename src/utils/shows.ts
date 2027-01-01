import { getCollection, type CollectionEntry } from 'astro:content';
import { getTicketUrl } from '@data/venue';
import { hasPublicPage, isActiveSeason } from '@utils/seasons';
import { venueToday, type Showing } from '@utils/showings';
import { getStatusFromDates, getTicketState, pickCurrent, type TicketState } from '@utils/schedule';

export { getStatusFromDates, getTicketState, type TicketState };

export function getShowStatus(
  show: ShowEntry,
  today: Date = new Date()
): 'upcoming' | 'current' | 'past' {
  return getStatusFromDates(
    show.data.runDates.map((rd) => rd.date),
    today
  );
}

export function getEventStatus(
  event: EventEntry,
  today: Date = new Date()
): 'upcoming' | 'current' | 'past' {
  return getStatusFromDates(
    event.data.showDates.map((sd) => sd.date),
    today
  );
}

type ShowEntry = CollectionEntry<'shows'> | CollectionEntry<'archivedShows'>;
type EventEntry = CollectionEntry<'events'> | CollectionEntry<'archivedEvents'>;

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
  show.data.runDates.map(({ date, time, label, accessibilityTag }) => ({ date, time, label, accessibilityTag }));

export const eventShowings = (event: EventEntry): Showing[] =>
  event.data.showDates.flatMap((sd) =>
    sd.times && sd.times.length > 0
      ? sd.times.map(({ time, label, accessibilityTag }) => ({ date: sd.date, time, label, accessibilityTag }))
      : [{ date: sd.date }]
  );

/**
 * The offer link for a performance's search data, or undefined. Google is told tickets are "in
 * stock" only when they are on sale, the performance has not passed, and the production has its
 * own Ludus page to back the claim.
 */
export function getOfferUrl(state: TicketState, ludusShowId: string | undefined, date: string): string | undefined {
  return state === 'onSale' && ludusShowId && date >= venueToday() ? getTicketUrl(ludusShowId) : undefined;
}

/**
 * The production featured on /tickets: playing now, else the soonest dated upcoming one (this
 * season or next), else null. Drafts are skipped. Never falls back to a past show (TIX-01).
 */
export async function getCurrentShow(today: Date = new Date()) {
  const shows = await getCollection('shows', ({ data }) => !data.draft && isActiveSeason(data.season, today));
  return pickCurrent(
    shows.map((show) => ({ item: show, dates: show.data.runDates.map((rd) => rd.date) })),
    today
  );
}
