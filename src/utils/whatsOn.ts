import { getCollection, type CollectionEntry } from 'astro:content';
import { getCurrentSeason, getNextSeason } from '@utils/seasons';
import { comesUpAt, getNextShowing, toUtcInstant, venueToday, type Showing } from '@utils/showings';
import { entryHref, getSale, isGoingAhead, isShow } from '@utils/shows';
import { isCarriedOver, soonestFirst, startsInSeason } from '@utils/schedule';

export type WhatsOnItem =
  | { kind: 'show'; entry: CollectionEntry<'shows'> }
  | { kind: 'event'; entry: CollectionEntry<'events'> };

function firstDate(item: WhatsOnItem): string | undefined {
  return item.kind === 'show' ? item.entry.data.runDates[0]?.date : item.entry.data.showDates[0]?.date;
}

function lastDate(item: WhatsOnItem): string | undefined {
  return item.kind === 'show' ? item.entry.data.runDates.at(-1)?.date : item.entry.data.showDates.at(-1)?.date;
}

function isPast(item: WhatsOnItem, todayStr: string): boolean {
  const last = lastDate(item);
  return last !== undefined && last < todayStr;
}

/** By next performance. One whose last performance has begun leads for the rest of the day; undated ones are last. */
const listOrder = (item: WhatsOnItem): string =>
  comesUpAt(getSale(item.entry).showings) ?? lastDate(item) ?? '9999-12-31';

async function getSeasonItems(season: string): Promise<WhatsOnItem[]> {
  const [shows, events] = await Promise.all([
    getCollection('shows', ({ data }) => !data.draft && data.season === season),
    getCollection('events', ({ data }) => !data.draft && data.season === season),
  ]);

  return [
    ...shows.map((entry): WhatsOnItem => ({ kind: 'show', entry })),
    ...events.map((entry): WhatsOnItem => ({ kind: 'event', entry })),
  ];
}

/** Announced in an earlier season but never dated (or postponed): not performed, so still to come. */
async function getCarriedOverItems(season: string): Promise<WhatsOnItem[]> {
  const [shows, events] = await Promise.all([
    getCollection('shows', ({ data }) => !data.draft && data.saleStatus !== 'cancelled' && isCarriedOver(data.season, data.runDates.map((d) => d.date), season)),
    getCollection('events', ({ data }) => !data.draft && data.saleStatus !== 'cancelled' && isCarriedOver(data.season, data.showDates.map((d) => d.date), season)),
  ]);
  return [
    ...shows.map((entry): WhatsOnItem => ({ kind: 'show', entry })),
    ...events.map((entry): WhatsOnItem => ({ kind: 'event', entry })),
  ];
}

async function getDisplaySeasonItems(season: string): Promise<WhatsOnItem[]> {
  const [own, following, carriedOver] = await Promise.all([
    getSeasonItems(season),
    getSeasonItems(String(Number(season) + 1)),
    getCarriedOverItems(season),
  ]);
  return [...own, ...following.filter((item) => startsInSeason(firstDate(item), season)), ...carriedOver];
}

export interface WhatsOnGroups {
  /** Upcoming/current shows and events (including TBA), soonest first, TBA last. */
  upcoming: WhatsOnItem[];
  /** Shows and events from this season that have already closed, most recently past first. */
  past: WhatsOnItem[];
}

/**
 * Merges the `shows` and `events` collections for a given season (default:
 * current) into upcoming and past groups, each date-sorted.
 */
export async function getWhatsOnGroups(season: string = getCurrentSeason()): Promise<WhatsOnGroups> {
  const items = await getDisplaySeasonItems(season);
  const todayStr = venueToday();

  const upcoming = items
    .filter((item) => !isPast(item, todayStr))
    .sort((a, b) => listOrder(a).localeCompare(listOrder(b)));

  const past = items
    .filter((item) => isPast(item, todayStr))
    .sort((a, b) => (lastDate(b) ?? '').localeCompare(lastDate(a) ?? ''));

  return { upcoming, past };
}

/**
 * The next N shows/events with a performance still to come, from this season and next, soonest first,
 * for the homepage, /tickets and teasers. Next season is included so that in late December a
 * January production still appears as "next" (audit CON-01).
 */
export async function getUpcomingWhatsOn(count: number): Promise<WhatsOnItem[]> {
  const items = (await Promise.all([getCurrentSeason(), getNextSeason()].map(getSeasonItems))).flat();
  return soonestFirst(items.map((item) => ({ item, showings: getSale(item.entry).showings }))).slice(0, count);
}

/** The soonest upcoming production with a performance going ahead, for the homepage's opening section and /tickets/. */
export async function getFeaturedWhatsOn(): Promise<WhatsOnItem | undefined> {
  return (await getUpcomingWhatsOn(50)).find((item) => isGoingAhead(item.entry));
}

/** True when at least one coming show or event can be bought now. Decides how loud the ticket prompts are. */
export async function hasTicketsOnSale(): Promise<boolean> {
  return (await getUpcomingWhatsOn(50)).some(({ entry }) => getSale(entry).state === 'onSale');
}

/** Announced shows and events with no dates yet, from any season up to the next one. */
export async function getUndatedWhatsOn(): Promise<WhatsOnItem[]> {
  const season = getCurrentSeason();
  const items = await Promise.all([getSeasonItems(season), getSeasonItems(getNextSeason()), getCarriedOverItems(season)]);
  return items.flat().filter((item) => firstDate(item) === undefined && item.entry.data.saleStatus !== 'cancelled');
}

/**
 * Posters for the homepage wall: everything already performed in the newest season that has at least three
 * posters, latest first, five at most. Undefined when no season has three.
 */
export async function getPosterWall(): Promise<{ season: string; items: WhatsOnItem[] } | undefined> {
  const today = venueToday();
  const current = Number(getCurrentSeason());
  for (const season of [current, current - 1, current - 2].map(String)) {
    const items = (await getSeasonItems(season))
      .filter((item) => isPast(item, today) && item.entry.data.saleStatus !== 'cancelled')
      .filter(({ entry }) => (isShow(entry) ? entry.data.posterImage : entry.data.image) !== undefined)
      .sort((a, b) => lastDate(b)!.localeCompare(lastDate(a)!))
      .slice(0, 5);
    if (items.length >= 3) return { season, items };
  }
  return undefined;
}

export interface SiteWideNextShowing {
  next: Showing;
  showTitle: string;
  showHref: string;
  kind: 'show' | 'event';
  ticketUrl?: string;
  ticketPrice?: string;
  /** ISO instant the run ends. */
  expires?: string;
}

/**
 * Finds the single soonest upcoming showing across every show and event in a
 * season — for the countdown banner on the shows listing page, which isn't
 * tied to one show's or event's own page.
 */
export async function getNextShowingSiteWide(season: string = getCurrentSeason()): Promise<SiteWideNextShowing | null> {
  const following = String(Number(season) + 1); // cross-year runs, see startsInSeason
  const [shows, events] = await Promise.all([
    getCollection('shows', ({ data }) => !data.draft && (data.season === season || (data.season === following && startsInSeason(data.runDates[0]?.date, season)))),
    getCollection('events', ({ data }) => !data.draft && (data.season === season || (data.season === following && startsInSeason(data.showDates[0]?.date, season)))),
  ]);

  let best: SiteWideNextShowing | null = null;
  let bestAt = Infinity;

  for (const entry of [...shows, ...events]) {
    const sale = getSale(entry);
    if (sale.status === 'cancelled' || sale.status === 'postponed') continue;
    const { next } = getNextShowing(sale.showings);
    const at = next && toUtcInstant(next)?.getTime();
    if (!next || at === undefined || at === null || at >= bestAt) continue;

    bestAt = at;
    best = {
      next,
      showTitle: entry.data.title,
      showHref: entryHref(entry),
      kind: entry.collection === 'shows' ? 'show' : 'event',
      // No button before the on-sale date (the banner has no room for an "on sale" label).
      ticketUrl: sale.state === 'onSale' ? sale.ticketUrl : undefined,
      ticketPrice: entry.data.ticketPrice,
      expires: sale.expires,
    };
  }

  return best;
}
