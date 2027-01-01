import { getCollection, type CollectionEntry } from 'astro:content';
import { getSale, type EventEntry, type ShowEntry } from '@utils/shows';
import { getNextShowing, runEndsAt, toUtcInstant, type Showing } from '@utils/showings';

/** Internal page linked to when a show/event hasn't set up its real sign-up process yet. */
export const SIGN_UP_PLACEHOLDER_URL = '/auditions/sign-up-soon/';

export type AuditionData = NonNullable<CollectionEntry<'shows'>['data']['auditions']>;

export interface AuditionListing {
  title: string;
  /** Dedicated /auditions/[slug] page for this listing. */
  href: string;
  /** The show's or event's own detail page. */
  entryHref: string;
  auditionDates: { date: string; time: string; location?: string }[];
  callbackDate?: string;
  requirements?: string[];
  signUpUrl?: string;
  contactEmail?: string;
  notes?: string;
  /** True when audition dates haven't been announced yet. */
  tba: boolean;
}

function toShowings(auditions: AuditionData): Showing[] {
  return [
    ...(auditions.auditionDates ?? []).map((d) => ({ date: d.date, time: d.time })),
    ...(auditions.callbackDate ? [{ date: auditions.callbackDate }] : []),
  ];
}

/**
 * True while a production is taking auditions: not closed by an editor, its audition dates (and any
 * callback) have not all passed, and the production itself is neither over nor cancelled. The last
 * rule closes auditions whose dates were never filled in.
 */
export function isAuditionActive(entry: ShowEntry | EventEntry, now: Date = new Date()): boolean {
  const { auditions } = entry.data;
  if (!auditions || auditions.closed) return false;
  const { state } = getSale(entry, now);
  if (state === 'past' || state === 'cancelled') return false;
  return !getNextShowing(toShowings(auditions), now).isPast;
}

/** ISO instant the last audition or callback ends; the browser hides sign-up buttons after it. */
export const auditionsEndAt = (auditions: AuditionData): string | undefined => runEndsAt(toShowings(auditions));

/** Instant of the soonest upcoming audition date, or Infinity for TBA entries (so they sort last). */
function nextAuditionInstant(auditions: AuditionData, now: Date): number {
  const dated = (auditions.auditionDates ?? []).map((d) => ({ date: d.date, time: d.time }));
  const { next } = getNextShowing(dated, now);
  return next ? (toUtcInstant(next)?.getTime() ?? Infinity) : Infinity;
}

function toListing(
  entry: CollectionEntry<'shows'> | CollectionEntry<'events'>,
  kind: 'shows' | 'events',
  now: Date
): { listing: AuditionListing; sortKey: number; active: boolean } | null {
  const auditions = entry.data.auditions;
  if (!auditions) return null;
  const { auditionDates, ...rest } = auditions;
  return {
    listing: {
      ...rest,
      title: entry.data.title,
      href: `/auditions/${entry.id}/`,
      entryHref: `/${kind}/${entry.id}/`,
      auditionDates: auditionDates ?? [],
      tba: !auditionDates || auditionDates.length === 0,
    },
    sortKey: nextAuditionInstant(auditions, now),
    active: isAuditionActive(entry, now),
  };
}

/** Every show/event currently auditioning (dates not yet passed), soonest audition date first, TBA entries last. */
export async function getAuditioningNow(now: Date = new Date()): Promise<AuditionListing[]> {
  const [shows, events] = await Promise.all([
    getCollection('shows', ({ data }) => !data.draft),
    getCollection('events', ({ data }) => !data.draft),
  ]);
  return [...shows.map((s) => toListing(s, 'shows', now)), ...events.map((e) => toListing(e, 'events', now))]
    .filter((x): x is { listing: AuditionListing; sortKey: number; active: boolean } => x !== null && x.active)
    .sort((a, b) => a.sortKey - b.sortKey)
    .map((x) => x.listing);
}
