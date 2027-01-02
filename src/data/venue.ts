import { getEntry } from 'astro:content';
import type { PostalAddressInput } from '@utils/schema';

export { SITE_URL } from './site-url';

// Orangeburg Part-Time Players — the resident volunteer troupe (a 501(c)(3) nonprofit)
// that operates the Blue Bird Theatre and performs most, but not all, shows there.
export const OPTP_NAME = 'Orangeburg Part-Time Players';
// The OPTP's youth program — performs its own summer season under the same theater.
export const JR_OPTP_NAME = 'Junior Orangeburg Part-Time Players';
export const THEATRE_NAME = 'Blue Bird Theatre';
// OPTP's Ludus ticketing account subdomain (https://optp.ludus.com) — used by LudusWidget.astro.
export { LUDUS_SUBDOMAIN } from './ludus-subdomain';
import { LUDUS_SUBDOMAIN } from './ludus-subdomain';

export interface VenueContact {
  phone: string;
  email: string;
  address: PostalAddressInput;
  mailingAddress?: string;
  mapLat?: number;
  mapLng?: number;
  socials: { platform: string; url: string }[];
}

/** Single source for venue phone/email/address — wraps the CMS-editable `contact` collection. */
export async function getVenueContact(): Promise<VenueContact> {
  const { data: contact } = (await getEntry('contact', 'contact'))!;

  return {
    phone: contact.phone,
    email: contact.email,
    address: {
      streetAddress: contact.address.line1,
      addressLocality: contact.address.city,
      addressRegion: contact.address.state,
      postalCode: contact.address.zip,
    },
    mailingAddress: contact.mailingAddress,
    mapLat: contact.mapLat,
    mapLng: contact.mapLng,
    socials: contact.socials,
  };
}

/** The ticket widget on the site's own /tickets/ page (the `#buy-online` block). */
export const SITE_TICKETS_URL = '/tickets/#buy-online';

/** True when a ticket link leaves the site for Ludus, so the button can say so. */
export const isLudusUrl = (url: string): boolean => url.includes('.ludus.com/');

/**
 * Authoritative ticket link for a show/event: its own Ludus show page when `ludusShowId` is
 * set (get this from the show's Ludus event page -> More -> Share -> Public Share Link),
 * otherwise the ticket widget on the site's own /tickets/ page. Never a raw third-party
 * fallback, so a show without a specific Ludus ID still lands where tickets can be bought,
 * with the box-office contact just below.
 */
export function getTicketUrl(ludusShowId?: string): string {
  return ludusShowId ? `https://${LUDUS_SUBDOMAIN}.ludus.com/${ludusShowId}` : SITE_TICKETS_URL;
}
