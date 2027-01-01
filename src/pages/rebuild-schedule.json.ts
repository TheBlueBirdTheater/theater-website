import type { APIRoute } from 'astro';
import { getCollection, getEntry } from 'astro:content';
import { venueToday } from '@utils/showings';
import { rebuildDates, type ScheduleEntry } from '@utils/schedule';

/**
 * When this build was made, and the venue dates on which a new build would change the site
 * (audit OPS-02). Read once a week by .github/workflows/scheduled-rebuild.yml, which triggers a
 * Netlify build only when one of these dates has passed since `builtOn`, so date-driven content
 * ("Now Playing", past performances, on-sale buttons, the season and copyright year) stays
 * current without a deploy every day. Contains only dates already published on the site.
 */
// Every non-draft entry, not only buildable seasons: /auditions lists auditions from all of them
// (getAuditioningNow), and dates already past are dropped by rebuildDates anyway.
export const GET: APIRoute = async () => {
  const [shows, events] = await Promise.all([
    getCollection('shows', ({ data }) => !data.draft),
    getCollection('events', ({ data }) => !data.draft),
  ]);

  const auditionDates = (a?: { auditionDates?: { date: string }[]; callbackDate?: string }) => [
    ...(a?.auditionDates ?? []).map((d) => d.date),
    ...(a?.callbackDate ? [a.callbackDate] : []),
  ];

  const entries: ScheduleEntry[] = [
    ...shows.map(({ data }) => ({
      dates: data.runDates.map((d) => d.date),
      ticketsOnSaleDate: data.ticketsOnSaleDate,
      auditionDates: auditionDates(data.auditions),
    })),
    ...events.map(({ data }) => ({
      dates: data.showDates.map((d) => d.date),
      ticketsOnSaleDate: data.ticketsOnSaleDate,
      auditionDates: auditionDates(data.auditions),
    })),
  ];

  // Regular dates on the homepage list drop off after their "hide after" day, like auditions.
  const { data: homepage } = (await getEntry('homepage', 'homepage'))!;
  entries.push({ dates: [], auditionDates: homepage.comingUp.flatMap((d) => d.hideAfter ?? []) });

  const builtOn = venueToday();
  const body = { builtOn, rebuildOn: rebuildDates(entries, builtOn) };
  return new Response(JSON.stringify(body, null, 2) + '\n', {
    headers: { 'Content-Type': 'application/json; charset=utf-8' },
  });
};
