import type { ImageMetadata } from 'astro';
import { getImage } from 'astro:assets';
import { getTicketUrl, OPTP_NAME, THEATRE_NAME } from '@data/venue';
import { buildEventSchema, type PostalAddressInput } from '@utils/schema';
import { entryHref, getSale, isShow, type EventEntry, type ShowEntry } from '@utils/shows';
import { getNextShowing, isOff, remaining, toVenueIsoString, type Showing } from '@utils/showings';

/**
 * The poster as link previews and search engines should fetch it: a JPEG of sensible size. The
 * uploaded originals are PNGs of up to 3 MB, which some apps refuse to preview.
 */
export async function getShareImage(image?: ImageMetadata): Promise<string | undefined> {
  return image && (await getImage({ src: image, width: Math.min(1000, image.width), format: 'jpg', quality: 80 })).src;
}

/**
 * Search data for a production, one schema.org event per performance. Google is told tickets are
 * available only when they are on sale, the performance has not passed, and the production has its
 * own Ludus page to back the claim. Postponed and cancelled performances say so.
 */
export async function buildProductionSchemas(
  entry: ShowEntry | EventEntry,
  address: PostalAddressInput,
  /** Only the next performance, for pages that list several productions. */
  { nextOnly = false } = {}
): Promise<Record<string, unknown>[]> {
  const { data } = entry;
  const sale = getSale(entry);
  const show = isShow(entry);
  const postponed: Showing[] = show
    ? entry.data.postponedFrom
    : entry.data.postponedFrom.flatMap((d) => (d.times?.length ? d.times.map((t) => ({ ...t, date: d.date })) : [{ date: d.date }]));
  const imageUrl = await getShareImage(show ? entry.data.posterImage : entry.data.image);

  const all = sale.showings.length > 0 ? sale.showings : postponed;
  const ahead = remaining(all);
  // The same "next" the page shows: one with seats if there is one, and never a cancelled night first.
  const next = getNextShowing(all).next ?? ahead.find((s) => !isOff(s)) ?? ahead[0];
  const showings = nextOnly ? (next ? [next] : []) : all;

  return showings.map((showing) => {
    // Postponed or cancelled, for the production or the performance, outranks sold out. The editor's
    // own setting is used, not the status worked out from what is left, so performances that went
    // ahead are not marked cancelled along with the rest of a run.
    const whole = data.saleStatus;
    const status = whole && isOff({ status: whole }) ? whole : (showing.status ?? whole);
    const sellable = (sale.state === 'onSale' || sale.state === 'soldOut') && data.ludusShowId && ahead.includes(showing);
    return buildEventSchema({
      name: data.title,
      startDate: toVenueIsoString(showing) ?? showing.date,
      url: entryHref(entry),
      venueName: show ? entry.data.venue : THEATRE_NAME,
      venueAddress: address,
      performerName: show ? (entry.data.performingGroup ?? OPTP_NAME) : entry.data.host,
      description: show ? entry.data.synopsis : entry.data.description,
      imageUrl,
      status: status === 'postponed' || status === 'cancelled' ? status : undefined,
      offerUrl: sellable && status !== 'postponed' && status !== 'cancelled' ? getTicketUrl(data.ludusShowId) : undefined,
      offerAvailability: status === 'soldOut' ? 'SoldOut' : 'InStock',
      offerPrice: data.ticketPrice,
    });
  });
}
