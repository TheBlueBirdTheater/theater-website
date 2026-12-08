# Cookie & Tracking Inventory

Method: static source review (2026-12-07). **No browser capture has been performed yet.** Every third-party row below is marked "Unverified" until someone runs a network and storage capture on a deploy preview (see [TEST_RESULTS.md](TEST_RESULTS.md)).

| Identifier | Provider | Purpose | Category | Domain | Expiry | Trigger | Associated data | Transfer implications | Consent needed (US baseline) | Source location | Verification |
|---|---|---|---|---|---|---|---|---|---|---|---|
| `oauth_state` | First party | CSRF state for CMS login | Strictly necessary | Site domain | 10 min (Max-Age=600); HttpOnly, Secure, SameSite=Lax | Editor visits `/auth` | Random UUID | None | No | `netlify/functions/auth.mts:23` | Confirmed in code |
| Decap CMS session (likely localStorage `decap-cms-user`) | First party (Decap bundle) | Editor login session | Strictly necessary (editors only) | Site domain | Until logout | Editor login | GitHub token | Token gives access to GitHub | No | Decap bundle (unpkg) | Suspected |
| Ludus subscribe widget script and any cookies it sets | Ludus | Newsletter signup form | Functional (if it carries analytics → Analytics) | `optp.ludus.com` | UNKNOWN | **/newsletter/ load only** (moved off the homepage, Phase B) | IP, UA, referrer; form data on submit | Third-party processor | Disclosure; consent only if analytics or ads are included (owner decision) | `LudusSubscribeWidget.astro`; `newsletter.astro` | Unverified |
| Ludus ticket widget script and cookies | Ludus | Ticket browsing and purchase | Functional / strictly necessary for a purchase the user requested | `optp.ludus.com` | UNKNOWN (Ludus docs say Apple devices may prompt to allow Ludus cookies) | **/tickets/ load** | IP, UA, cart | Third-party processor | Disclosure | `LudusWidget.astro`; `tickets.astro:153` | Unverified |
| GA4 events via Ludus (`_ga`, `_ga_*` if present) | Google, configured by Ludus | Ticket funnel analytics | Analytics | — | — | — | — | — | — | `docs/DEPLOYING.md:106-107` describes how to configure it | **Not present.** The owner checked on 2026-12-07 and found no GA or Meta Pixel on the site or the Ludus ticketing pages. Re-check whenever Ludus Advanced Settings change. |
| Google Fonts, loaded by Ludus | Google | Web fonts inside the Ludus pages and widgets | Functional | `fonts.googleapis.com`, `fonts.gstatic.com` | Not expected to set cookies | Ludus widget or page load | IP address, user agent, referrer (a normal web request) | Google | Disclosure only | Ludus-hosted; not in this repo | The owner observed it on 2026-12-07 |
| OpenStreetMap embed | OSM Foundation | Venue map | Functional | `www.openstreetmap.org`, tile servers | None set (expected) | Lazy load when scrolled near, on /contact/, /visit/, and show/event pages | IP, UA, referrer | OSMF (UK) | Disclosure (click-to-load is optional) | `src/components/VenueMap.astro:29-35` | Unverified |
| Self-hosted fonts | First party | Typography | Strictly necessary | Site | — | Every page | None | None | No | `public/fonts/` | Confirmed |
| Netlify edge and server logs | Netlify | Hosting | Strictly necessary | — | Netlify policy | Every request | IP, UA | Netlify | Disclosure | Platform | Not inspectable from repo |

**Confirmed absent from site code:**
- Google Tag Manager or gtag on site pages, GA, Meta Pixel, Microsoft Clarity;
- YouTube, Vimeo, Google Maps embeds (links only), reCAPTCHA;
- social widgets, chat, session replay, external fonts, server-side tracking.

## Determination

- **No consent-requiring technology is set by the site's own code.**
- Under the US baseline and OPTP's scale, no cookie banner is legally required, so **no banner was added**.
- Remaining dependencies:
  1. **Resolved (2026-12-07):** the owner confirmed that no GA4 or Meta Pixel is configured. The only Google requests are Google Fonts, loaded by Ludus. **No consent banner is needed (CON-01 Branch A).** Re-check whenever Ludus Advanced Settings change.
  2. *(Superseded; kept for the record.)* If GA or a pixel is ever enabled, choose one:
     - (a) accept disclosure-only under the US baseline, documented as an approved deviation from the privacy-first default; or
     - (b) adopt privacy-first opt-in. Gate the homepage newsletter widget behind a click ("Load signup form") or behind consent, and keep the ticket widget on /tickets/ as a user-initiated function, disclosed. A full consent manager would be implemented only then. The reusable toolkit implementation is planned in the agent-skills repo.
  3. **Recommended either way:** replace the homepage auto-loading newsletter widget with a link or click-to-load. This also improves performance.
  4. Disclose all of the above in the privacy policy (draft provided). A separate cookie policy isn't justified at this size; it is folded into the privacy policy.

## Limitations

- Cookies set by Ludus inside its own domain, and data already sent to Google through Ludus, can't be controlled from this site's code.
- Withdrawal of consent can't delete third-party cookies on other domains.
