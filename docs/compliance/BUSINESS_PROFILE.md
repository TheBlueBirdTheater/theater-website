# Business Profile

Key to the Status column:
- **VERIFIED-IN-REPO**: stated in the repo and treated as confirmed by the project's branding notes.
- **CLAIMED**: stated in the repo but not independently verified.
- **UNKNOWN / OWNER CONFIRMATION REQUIRED**: not established.

| Fact | Value | Source | Status |
|---|---|---|---|
| Website name | Blue Bird Theatre | `src/data/venue.ts:13` | VERIFIED-IN-REPO |
| Production domain | `optp.org` (fallback), `bluebirdtheater.netlify.app` (CMS) | `src/data/site-url.ts:8`; `public/admin/config.yml:8` | **OWNER CONFIRMATION REQUIRED** |
| Legal name | Orangeburg Part-Time Players | `venue.ts:7` | CLAIMED: confirm the exact registered name |
| Entity type / tax status | "501(c)(3) nonprofit" | `donate.yaml:7`, `privacy.mdx:24` | **CLAIMED**: confirm IRS determination and EIN |
| SC corporate / charity registration | — | — | **UNKNOWN** |
| Website owner vs developer | Owner OPTP; developer West Dev Pro (assumed) | — | **OWNER CONFIRMATION REQUIRED** (code ownership and licence) |
| Jurisdiction | South Carolina (Orangeburg) | `contact.yaml:3-7` | VERIFIED-IN-REPO (state) |
| Street address | 1141 Russell Street, Orangeburg, SC 29115 | `contact.yaml` | VERIFIED-IN-REPO |
| Mailing address | P.O. Box 1291, Orangeburg, SC 29116 | `contact.yaml:10` | VERIFIED-IN-REPO |
| Phone / email | 803-536-5454 / optp1981@gmail.com | `contact.yaml:1-2` | VERIFIED-IN-REPO |
| Privacy contact | None designated (general Gmail) | `privacy.mdx:49` | **OWNER CONFIRMATION REQUIRED** |
| Target regions | Local SC audience; no international targeting found | content | CLAIMED |
| Audience / ages | General and family; Junior OPTP ages 6–18 | `extras.yaml:7` | VERIFIED-IN-REPO: **minors are a core audience** |
| Products and services | Tickets, memberships/season tickets, donations, sponsorships, venue rentals, auditions, volunteering | content | VERIFIED-IN-REPO |
| Revenue / advertising | Tickets, donations, sponsorships, rentals; no ads | content | VERIFIED-IN-REPO |
| Accounts | None on the site (editors use GitHub) | code | VERIFIED-IN-REPO |
| Payments | All via Ludus; Cash App to the treasurer; mailed checks | `donate.yaml` | VERIFIED-IN-REPO |
| User-generated content | None | code | VERIFIED-IN-REPO |
| Processors | Netlify, Ludus, Google (Gmail; GA via Ludus?), OpenStreetMap, SignUpGenius, Block (Cash App), GitHub, Facebook (links) | code | Partly; see the questions below |
| Retention / deletion | — | — | **UNKNOWN** |
| Existing contracts / policies | Privacy and terms pages are boilerplate | `src/pages/*.mdx` | VERIFIED-IN-REPO |

## Owner questionnaire

Please answer all of these in one pass. Each answer unblocks the finding shown in brackets.

### Entity and fundraising
1. What is the exact legal name and entity type, and what is the EIN? Can you provide an IRS determination letter? A link to the IRS Tax Exempt Organization Search result also works. [LEG-02]
2. Is OPTP registered with the SC Secretary of State as a charity, or does it file the annual exemption notice? What is its approximate annual gross revenue? Does it use any paid solicitors, or pay anyone more than $500 a year? [LEG-03]
3. Do the Patron and sponsor tiers, or any gala or ticket packages, include goods or services? If so, what is their fair-market value? [LEG-02]
4. Does Ludus send donation receipts? Does it send a reminder before each recurring gift renews, and can donors cancel at any time? [CPN-02]

### Domain and contacts
5. What is the final production domain? [INF-01]
6. Who is the privacy and legal contact? Is there a role mailbox, or could one be created? [INF-02]

### Data and processors
7. Is Google Analytics 4 or a Meta Pixel configured in Ludus (Settings → Advanced)? Is Netlify Analytics turned on? [CON-01] **Answered 2026-12-07:** no GA or Meta Pixel, on the site or on the Ludus ticketing pages. Only Google Fonts. *Netlify Analytics: still unanswered.*
8. What does the Ludus newsletter widget collect, and what does its opt-in and unsubscribe wording say? [D3]
9. What does Ludus form 21792 collect? Do minors fill it in themselves? Is any parental consent collected? [PRV-01]
10. Who receives Netlify form notifications? How long are submissions kept, and who has access to the Netlify account? [D1/D2]
11. Is the GitHub repo `TheBlueBirdTheater/theater-website` public? [D12]
12. Does OPTP or Ludus ever sell, rent or share contact lists? [LEG-01]

### People and images
13. Are there signed media releases for the minors in `junior-optp.jpg` and for any named performers? Is any named performer a minor? [IP-01]
14. Who holds the rights to the logo, the photos and each poster? Is the *Frozen* art from MTI's licensed pack, and what credit does it require? How was the sing-along poster made? [IP-02]
15. Is the sing-along event at 6:00 PM (as on the poster) or 7:00 PM (as in the site data)? Can the "U.S. Cultural Ambassador" title be verified? [CPN-02]

### Policies and agreements
16. What is OPTP's ticket refund, exchange and cancellation policy, and how much is the Ludus fee? [LEG-04, CPN-01]
17. What accessibility features does the venue actually have (wheelchair seating, assistive listening, ASL)? [LEG-05]
18. Should rental terms be published (deposit, cancellation, insurance)? [LEG-04]
19. Is there a written agreement between West Dev Pro and OPTP? It should cover ownership of the code, hosting, maintenance and data roles. [CLIENT_HANDOFF]
