# Data Inventory

This inventory is based on static code review (2026-12-07). Netlify dashboard settings and Ludus account settings were **not inspected** and are marked UNKNOWN.

**How to read the Legal basis column.** It shows the GDPR-style basis for reference only; GDPR is not applicable (see [LEGAL_REQUIREMENTS.md](LEGAL_REQUIREMENTS.md)). Retention and deletion are **OWNER CONFIRMATION REQUIRED** throughout.

## Collection mechanisms

| # | Mechanism | Data collected | Purpose | Where collected | Stored at | Third-party recipients | Legal basis (ref.) | Retention | Deletion | Disclosure needed | Risks |
|---|---|---|---|---|---|---|---|---|---|---|---|
| D1 | Contact form `contact-inquiry` | Name, email, message (all required). Netlify also likely records IP and user agent (suspected). | Answer inquiries | `src/pages/contact.astro:61-107` | Netlify Forms dashboard, plus notification email to UNKNOWN recipients | Netlify (processor) | Legitimate interest / request | UNKNOWN (Netlify keeps it until deleted) | Manual, in the Netlify UI | Notice at the form; privacy policy | Free-text messages may contain sensitive data. Inbox security. |
| D2 | Rental form `rental-inquiry` | Name\*, email\*, phone, organization, event type, preferred and alternate dates, attendance, duration, needs, message\* (\* = required) | Quote and schedule rentals | `src/pages/rentals.astro:94-240` | Netlify Forms plus email | Netlify | Pre-contract request | UNKNOWN | Manual | Notice; privacy policy (**currently omitted**) | Not disclosed |
| D3 | Newsletter signup (Ludus widget) | Rendered by Ludus; probably email and maybe name (unverified) | Show announcements | `src/components/NewsletterSignup.astro`, `LudusSubscribeWidget.astro:36` (homepage) | Ludus CRM | Ludus | Consent | UNKNOWN | Unsubscribe link (Ludus) | Privacy policy must name Ludus | Opt-in wording controlled by Ludus |
| D4 | Audition-interest form (Ludus form 21792) | UNKNOWN fields; used for adults **and** Junior OPTP (ages 6–18) | Casting | Link: `siteSettings.yaml:2`, `auditions.astro:66,77` | Ludus CRM | Ludus | Request / consent; parental consent for minors | UNKNOWN | UNKNOWN | Children's privacy section; parent/guardian gating | **Minors' data** |
| D5 | SignUpGenius (Steel Magnolias auditions) | Set by SignUpGenius | Audition slots | `shows/steel-magnolias.yaml:38` (link) | SignUpGenius | SignUpGenius | — | Their policy | Their tools | Name in policy | Undisclosed processor |
| D6 | Tickets and memberships | Purchaser identity and payment details | Sales | Ludus widget (`tickets.astro:153`) and links | Ludus and its payment processor | Ludus | Contract | Ludus | Ludus | Name in policy | PCI handled by Ludus |
| D7 | Donations | Donor identity and payment details | Fundraising | `donate.yaml:1` (Ludus donate.php); Cash App `$OPTP1981`; checks by mail | Ludus; Cash App / treasurer | Ludus, Block (Cash App) | Contract / gift | UNKNOWN (IRS records) | — | Name in policy; donor-receipt practice | Cash App goes to an individual treasurer |
| D8 | Email and phone (mailto/tel) | Whatever the user sends | Correspondence | Footer, contact, etc. | `optp1981@gmail.com` (Google) | Google | — | UNKNOWN | Manual | Policy | Shared mailbox access control |
| D9 | Web server and hosting logs | IP, user agent, URL, referrer | Hosting and security | Netlify (implicit) | Netlify | Netlify | Legitimate interest | Netlify defaults (UNKNOWN) | — | Policy | — |
| D10 | Third-party page loads | IP, user agent, referrer; possibly Ludus cookies and GA4 (suspected) | Ticket and newsletter widgets; map | Ludus scripts (homepage, /tickets/); OpenStreetMap iframe (contact, visit, show and event pages) | Ludus, OSM Foundation, possibly Google | Ludus, OSM, Google (if GA4 is set in Ludus) | — | Their policies | — | Policy and cookie notice | See [COOKIE_INVENTORY.md](COOKIE_INVENTORY.md) |
| D11 | CMS editors | GitHub identity, OAuth token, `oauth_state` cookie | Content editing | `/admin`, `netlify/functions/*` | GitHub; editor browser storage | GitHub, unpkg (script CDN) | Legitimate interest | Session | Revoke the GitHub authorization | Internal | SEC-01/03/04 |
| D12 | Published people data | Board names and roles (12); performer names; photos of minors | Organizational information | `src/content/team`, `events/*`, `junior-optp.jpg` | Public site and **the GitHub repo** (public or private: UNKNOWN) | Public | Consent / release | Until removed | Edit content and rebuild; git history keeps copies | Releases | Publicity rights; minors |

**Not present** (confirmed absent from site code):
- accounts and authentication for visitors;
- file uploads by visitors;
- user-generated content;
- analytics, ad identifiers, session replay or chat;
- AI integrations that collect personal data. astro-webmcp exposes only page metadata to in-browser agents.
- localStorage, sessionStorage, IndexedDB, and visitor cookies.

## Data minimization recommendations

- **Rental form:** phone, attendance and duration are already optional. Mark optional fields clearly, and don't add more fields.
- **Contact and rental forms:** add a short note such as "Please don't include sensitive personal information."
- **Netlify Forms:** set a retention routine, for example deleting submissions 12 months after the inquiry is resolved. Restrict notification recipients to role addresses.
- **Audition form:** collect only what casting needs. For under-18s, the parent or guardian submits. Don't collect date of birth unless it's needed (an age range may be enough).
- **Public pages:** avoid pairing minors' full names with photos.

## Privacy-rights workflow (current state)

- There are no self-service rights tools, and none should be promised.
- Under the US baseline, OPTP has no statutory rights-request duty at its scale. Recommended practice: handle access, correction and deletion requests by email to a designated contact within a stated time. Newsletter unsubscribe goes through Ludus.
- The draft privacy policy describes **only** these manual mechanisms.
