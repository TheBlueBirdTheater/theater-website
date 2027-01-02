import { getEntry } from 'astro:content';
import { listedDates } from './run';
import { SALE_STATUS_LABEL } from './schedule';
import { venueToday } from './showings';
import { entryHref, getSale } from './shows';
import { getUndatedWhatsOn, getUpcomingWhatsOn } from './whatsOn';

export interface ComingUpRow {
  when: string;
  what: string;
  href?: string;
  /** Sold out, postponed. */
  status?: string;
}

/**
 * The year at a glance: upcoming and announced shows and events, then the regular dates from the homepage
 * entry. `performancesOnly` leaves out meetings and auditions, for pages about tickets.
 */
export async function getComingUp({ performancesOnly = false } = {}): Promise<ComingUpRow[]> {
  const { data: copy } = (await getEntry('homepage', 'homepage'))!;
  const today = venueToday();
  const productions = [...(await getUpcomingWhatsOn(8)), ...(await getUndatedWhatsOn())].map(({ entry }) => {
    const { status } = getSale(entry);
    return {
      when: listedDates(entry),
      what: entry.data.title,
      href: entryHref(entry),
      status: status && SALE_STATUS_LABEL[status],
    };
  });
  const regular = copy.comingUp
    .filter((entry) => (!entry.hideAfter || entry.hideAfter >= today) && (!performancesOnly || entry.performance))
    .map(({ when, what, href }) => ({ when, what, href }));
  // What people can come and see leads; standing dates such as board meetings follow.
  return [...productions, ...regular];
}
