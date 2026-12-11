# 02: Competitive Research

Blue Bird Theatre / OPTP website maturation. Researched December 10, 2026.

## Method and limits

- 30 live sites loaded on December 10, 2026, by text extraction of the homepage (plus one deep show page: Omaha Community Playhouse, Noises Off). Scores below are based on what each homepage shows or links to directly. Show-level detail on deeper pages was not checked unless noted.
- Two aspirational sites (National Theatre, The Public Theater) returned only partial content because their pages are JavaScript-heavy. Treat those rows as low confidence.
- Did not load (blocked or no response): Aiken Community Playhouse (SC), Florence Little Theatre (SC), Ottawa Little Theatre (CA), Trustus Theatre (SC), Hobart Repertory (AU), Wellington Repertory, Dolphin Theatre and Hutt Repertory (all NZ). The Claude Code session should retry these in a real browser, especially the three South Carolina theatres.
- New Zealand coverage is one professional company only (The Court Theatre). That is a known gap.

## Headline findings

1. **The bar for community theatre sites is low, and Blue Bird is already above most of it.** Nearly every comparable site has placeholder links, stale copyright years, or a homepage that lists show titles with no dates. Examples: Barter Theatre shows the stock text "This is the description of the show. Usually 1-3 paragraphs." on every show card. Maddermarket's page title is still "Just another WordPress site." Sumter Little Theatre has its Audition and Volunteer links pointing to each other's pages. To stand out, Blue Bird mainly has to be complete, correct and current.
2. **Being correct is the real differentiator, so the stale-date problem is the biggest risk.** The most common failure across all 30 sites is out-of-date or contradictory information: date ranges with no year, reviews that describe the wrong show, footers saying 2018 or 2020. Blue Bird's known issues (no scheduled rebuild, an August 2027 "next" event, the "50+ productions" stat) are in exactly this category.
3. **Nobody in the comparable set embeds ticketing.** All 30 sites link out to their ticketing provider. That includes the three Ludus users found (Grand Rapids Civic Theatre, Station Theatre, Playhouse at McConnellstown). Grand Rapids Civic is Michigan's largest community theatre, is celebrating its centennial, and still links out to grct.ludus.com. **Correction (December 11, RES-01):** Blue Bird is the exception. Its `/tickets/` page already embeds the Ludus widget (`src/components/LudusWidget.astro`), so the embed fee may already apply to OPTP ticket sales. Check the Ludus account before treating it as a new purchase (see the Ludus section).
4. **Access information on each show is the clearest professional pattern a small theatre can copy.** The Old Vic, Shakespeare's Globe and the Lyric Belfast put access tags (captioned, audio described, signed, relaxed) on every show card. Omaha puts audio-described and relaxed performances, a specific content advisory and an age guide on each show page. None of this needs money, only a few CMS fields.
5. **Production history is where community theatres show what makes them distinctive, and few do it well.** Theatre Tallahassee ("Show History 1949-Present"), Des Moines (Playhouse Digital Archive), Grand Rapids (Digital Playbill Archive) and Stockport Garrick (Past Productions plus Archive) all treat their history as a feature. OPTP has 45 years and 150+ productions, and the current site turns that into a single stat.
6. **Donation pages are weak almost everywhere.** Only two sites show amounts on the homepage: Sumter ($5/$25/$50/$100, with one-time or monthly options) and the Old Vic (£10/£20/£50 buttons plus a plain statement of its funding gap). Only Barter prints an EIN. Almost no one explains what a gift pays for. A specific, honest giving page would put Blue Bird near the top of this group.

## Comparison table

Scores run from 1 to 5 and are based on homepage evidence. Rubric: Tix = ticket path; Show = detail on show cards or pages; Hist = season and archive; Inv = get involved (auditions, volunteering, youth); Give = giving; Visit = visit and access information; ID = sense of place and identity; Ed = editor burden (5 means light enough for volunteers to keep current).

| Site | Country | Type | Ticketing | Tix | Show | Hist | Inv | Give | Visit | ID | Ed |
|---|---|---|---|---|---|---|---|---|---|---|---|
| **Blue Bird (baseline)** | US | Community | Ludus widget embedded on /tickets/ | 4 | 3 | 1 | 3 | 2 | 4 | 4 | 4 |
| Town Theatre, Columbia SC | US | Community, historic | Arts People link-out | 3 | 1 | 3 | 3 | 2 | 2 | 3 | 2 |
| Footlight Players, Charleston SC | US | Community, historic (1931) | OvationTix, split paths | 2 | 1 | 3 | 2 | 2 | 3 | 3 | 3 |
| Sumter Little Theatre, SC | US | Community | TicketPeak link-out | 3 | 2 | 3 | 2 | 4 | 3 | 2 | 3 |
| Theatre Tallahassee, FL | US | Community (1949) | VBO link-out, 2 domains | 3 | 3 | 5 | 4 | 2 | 3 | 3 | 3 |
| Town & Gown Players, Athens GA | US | Community | ShowClix link-out | 3 | 3 | 2 | 4 | 3 | 2 | 3 | 3 |
| Le Petit Theatre, New Orleans | US | Community, historic | Internal events page | 3 | 2 | 2 | 3 | 2 | 2 | 4 | 3 |
| Little Theatre of Norfolk, VA | US | All-volunteer (1927) | Arts People link-out | 2 | 1 | 3 | 2 | 2 | 3 | 4 | 4 |
| Omaha Community Playhouse, NE | US | Community (largest in US) | Ticket Omaha | 4 | 5 | 3 | 5 | 3 | 5 | 4 | 2 |
| Des Moines Community Playhouse, IA | US | Community | Salesforce link-out | 3 | 4 | 5 | 5 | 2 | 5 | 3 | 2 |
| Midland Community Theatre, TX | US | Community (1946) | Arts People; hero links wrongly to donations | 2 | 2 | 2 | 5 | 2 | 3 | 3 | 2 |
| Grand Rapids Civic Theatre, MI | US | Community, centennial | Ludus link-out | 3 | 2 | 5 | 5 | 2 | 5 | 5 | 2 |
| Station Theatre, Urbana IL | US | Community, historic rail depot | Ludus link-out | 4 | 4 | 3 | 3 | 1 | 1 | 5 | 3 |
| Playhouse at McConnellstown, PA | US | Small community | Ludus link-out | 3 | 3 | 1 | 2 | 1 | 1 | 2 | 5 |
| Flat Rock Playhouse, NC | US | Regional professional | Own purchase subdomain | 3 | 1 | 2 | 3 | 2 | 3 | 3 | 3 |
| Barter Theatre, VA | US | Regional professional | Own ticket selector | 3 | 1 | 3 | 4 | 3 | 3 | 4 | 2 |
| The Public Theater, NY (partial) | US | Major nonprofit | Not captured | ? | ? | 2 | ? | 3 | 1 | 4 | ? |
| Vagabond Players, New Westminster BC | CA | Community | OvationTix link-out | 4 | 4 | 2 | 3 | 1 | 2 | 3 | 4 |
| Stratford Festival, ON | CA | Major festival | Same-domain plays page | 4 | 2 | 5 | 4 | 5 | 5 | 4 | 1 |
| Questors Theatre, Ealing | UK | Volunteer member theatre (1929) | Book buttons to event pages | 4 | 3 | 4 | 5 | 3 | 5 | 5 | 2 |
| Stockport Garrick, Greater Manchester | UK | Volunteer theatre (1901) | Booking page and phone | 3 | 3 | 5 | 4 | 2 | 5 | 4 | 3 |
| Maddermarket, Norwich | UK | Historic venue, site under rebuild | Booking subdomain | 3 | 1 | 1 | 2 | 1 | 2 | 1 | 3 |
| Shakespeare's Globe, London | UK | Major | Own basket site | 4 | 3 | 2 | 5 | 4 | 4 | 5 | 1 |
| National Theatre, London (partial) | UK | Major | Not captured | ? | 2 | ? | ? | 3 | ? | 4 | ? |
| The Old Vic, London | UK | Major | Own account subdomain | 4 | 3 | 2 | 4 | 5 | 4 | 4 | 2 |
| Lyric Theatre, Belfast | UK (NI) | Regional producing | Per-show Tickets and Info | 4 | 3 | 1 | 3 | 3 | 5 | 4 | 3 |
| Abbey Theatre, Dublin | IE | National theatre | booking.abbeytheatre.ie | 3 | 2 | 5 | 3 | 3 | 4 | 4 | 2 |
| Genesian Theatre, Sydney | AU | Community | TicketSearch link-out | 3 | 2 | 2 | 1 | 1 | 3 | 3 | 3 |
| Canberra REP | AU | Community repertory | Internal booking page | 2 | 1 | 3 | 4 | 1 | 1 | 2 | 3 |
| Sydney Theatre Company | AU | Major | Own checkout plus partner venues | 4 | 3 | 3 | 3 | 4 | 4 | 4 | 1 |
| The Court Theatre, Christchurch | NZ | Largest producing company in NZ | Separate ticket site, new window | 4 | 3 | 2 | 3 | 4 | 4 | 4 | 2 |

## Ten patterns worth bringing to Blue Bird

Ranked by value to OPTP divided by the effort a volunteer team would need. Each one maps to a CMS field or a component, not a new system.

1. **Access tags on every show card.** Use small labeled icons for performance types: ASL interpreted, audio described, relaxed or sensory-friendly, captioned. Source: Old Vic (oldvictheatre.com), Lyric Belfast (lyrictheatre.co.uk), Globe (shakespearesglobe.com). Fit: a multi-select field on the show schema. Make sure each tag has a text label, because the Globe's unexplained "R" tag shows what goes wrong without one.
2. **A structured content advisory and suggested age on each show page.** Omaha's Noises Off page gives a suggested age of 16+, a plain-language advisory, short descriptors ("Sexual Content, Language, Substance Use") and its policy on children under 3. Source: omahaplayhouse.com/productions/noises-off. Fit: three optional fields. This matters for a family audience and for Junior OPTP parents.
3. **A searchable production history.** Source: Theatre Tallahassee's "Show History 1949-Present", the Des Moines Playhouse Digital Archive, the Grand Rapids Digital Playbill Archive, and Stockport Garrick's Past Productions. Fit: past shows are already a content collection, so an archive page that lists them by season costs little. Volunteers and alumni can backfill photos and programs over time. This is the strongest "heritage" story available to OPTP, and the board will understand it immediately.
4. **Show cards with exactly two actions.** Each card carries the date with the year, a one-line teaser, then "More info" and "Buy tickets". Source: The Court Theatre (courttheatre.org.nz), Sydney Theatre Company. Fit: makes the card component consistent and stops a buy button from landing on a donation page, as Midland's does.
5. **Specific giving with a statement of need.** Source: the Old Vic's £10/£20/£50 buttons and funding-gap statement; Sumter's one-time and monthly amounts; Des Moines's line that ticket prices cover less than 65% of what a production costs; Barter's EIN in the footer. Fit: a donate page with 3 to 4 suggested amounts tied to concrete things (for example, one tier funds a Junior OPTP scholarship), 501(c)(3) and tax-deductibility language, and the EIN. Ludus can also take donations at checkout, which gives you this without a new payment processor.
6. **A "Plan your visit" block with real specifics.** Source: Questors (parking, bar, free backstage tours, an FAQ), Stockport Garrick (a sensory guide and car park page), Little Theatre of Norfolk (a plain note on free parking). Fit: Blue Bird's "Know Before You Go" section is already ahead of most of the comparable set. Upgrade it by replacing "typically" with each production's actual times, and adding seating, accessible entrance, restrooms, the late-seating policy and a policy on children.
7. **Audition listings with dates on the homepage.** Source: Town & Gown (dates per audition), Des Moines (Amadeus auditions Jan 25, 2027, with a sign-up link), Omaha (dates on the homepage), Midland (a first-timer FAQ called "How to Audition"). Fit: make an audition a dated content type that drops off the page by itself once the date passes. Midland's first-timer guide is especially useful for a community theatre that needs new faces.
8. **Volunteer roles described as jobs, not a generic card.** Source: Midland (work calls, requirements, roles for each show), Questors (stewarding, bar, stage management, set building), Canberra REP (duty statements), Des Moines (Volunteer of the Year awards). Fit: a short list of named roles with what each involves and how much time it takes, plus a form. This answers the question people actually ask: "what would I do?"
9. **A season-first homepage with one featured show.** Source: Sydney Theatre Company (season before individual shows), Station Theatre (featured show with full cast and understudies, then the full season with directors and dates). Fit: Blue Bird already has a featured show. What it lacks is the season strip beneath it. That one change would fix the gap between "Christmas Carol" and "August 2027".
10. **Recognizing local partners and funders without clutter.** Source: Theatre Tallahassee (city, county arts agency, state), Town Theatre (season sponsors), Omaha (a sponsor credit on each show page). Fit: a sponsor field on each show plus one supporters page. Sponsors want to be seen, and the board pitch benefits from showing it.

Honorable mentions, for later: the Globe's live open/closed status for the box office (needs data OPTP probably does not have), Abbey's €5 "Theatre for All" access tickets (a programming decision, not a site decision), Grand Rapids' Google Maps virtual tour (cheap if someone records it), and Omaha's pre-show talks.

## Anti-patterns seen (and Blue Bird's exposure to each)

| Anti-pattern | Where seen | Blue Bird exposure |
|---|---|---|
| Placeholder or template text in production | Barter (stock show copy), Maddermarket (WordPress default title), Genesian (`@username`, a `#` subscribe link), Abbey (unfilled cookie template) | Known placeholder content, plus "Pause animation" visible in the hero |
| Dates without years, or stale dates | Globe, Questors, Vagabond, Court Theatre, Stockport | Showtimes say "typically"; no scheduled rebuild |
| Copyright or footer years out of date | Des Moines (2020), Canberra (2018), Town & Gown (2022), Tallahassee (2025) | "© 1981–2026" will go stale in January unless computed at build time |
| Mislabeled or swapped links | Sumter (Audition and Volunteer swapped), Midland (Buy Tickets goes to donations), Flat Rock (FAQ link goes to the homepage) | Check every CTA href in the link audit |
| Content that contradicts itself | Little Theatre of Norfolk (210 seats vs. 186), Sumter (85 vs. 86 years), Genesian (reviews of a different show) | The "50+ Junior OPTP productions" stat |
| Duplicated navigation blocks | Midland, Barter, Questors, Town & Gown, Playhouse at McConnellstown | The nav appears again as a mobile-style list on the homepage |
| Zoom disabled, missing alt text, empty `#` links | Canberra (`user-scalable=no`), Globe, Court Theatre, Grand Rapids, Stratford carousel controls | Audit with axe in Phase 1 |
| Ticket buying split across several domains | Tallahassee, Footlight, Sydney Theatre Company partner venues | Canonical URL vs. Netlify domain mismatch |

## Ludus: embed or link out

- **What the sites do:** all three Ludus users found link out to a `name.ludus.com` page. Playhouse at McConnellstown also offers a QR code on its tickets page.
- **Cost:** Ludus's support docs say the Embed Widget is a premium feature that adds .05 to the base Ludus fee, with no monthly or per-widget charge. The same docs say an organization without a designed website should just send people to its Ludus page.
- **Technical fit:** Ludus says the widget resizes itself to fit what is showing, and should sit in a container with no height limit. It recommends a separate "buy tickets" page for the widget. That suits an Astro page, but means a third-party script on that page, which affects your CSP and performance budget.
- **Recommendation:** keep the single `/tickets/` page as the stable entry point, and add per-show Ludus links (`ludusShowId`) so "Get Tickets" on a show goes straight to that show. The embed already exists on `/tickets/` (RES-01). Before renewing it, the board should check its actual per-ticket cost in Ludus. Revisit embedding only if Ludus reports show people dropping out between the site and checkout. Treat it as a board decision under "Later", with the per-ticket fee multiplied by a season's typical ticket count.

## Resources for the build and the board pitch

- **Google Event structured data.** Google requires `name`, `startDate` and a `location` with a name and address. Each event needs its own URL. Separate performances on different days need separate Event elements. `offers.url` must point to a page where the public can buy tickets for that specific event. For OPTP, generate one Event per performance from each show's performance dates, with `offers.url` pointing to the Ludus event URL. https://developers.google.com/search/docs/appearance/structured-data/event
- **Ludus documentation:** Embed Widget overview https://support.ludus.com/embed-widget and install notes https://support.ludus.com/install-the-embed-widget. Ludus can also collect donations at checkout or from a Donate tab on the organization's Ludus page.
- **Audience behavior.** Research cited by INTIX found that 77% of ticket buyers who visited the organization's website in the previous year came looking for information about upcoming programs. Upcoming shows should therefore be the most complete, most correct content on the site. AudienceView's 2026 research found that people under 40 lean on social media to discover events and are less likely to subscribe to newsletters. So the newsletter should not be the only way to tell people about auditions and shows.
- **AACT (American Association of Community Theatre).** Member resources include a resource library (marketing, volunteers, job descriptions), webinars and peer roundtables. It is worth checking whether OPTP is a member, because the Spotlight magazine and roundtables are a cheap source of peer examples. https://aact.org
- **Showcases of event websites built on Spektrix and CultureSuite** (Queens Theatre NY, Symphony Space, PAC NYC) are good for visual reference. These are professional builds, so use them for inspiration, not as a template.

## What to carry into Phase 3

- **Strong adopt:** patterns 1, 2, 3, 4, 7, 9. All are schema and component work inside the current Astro and Decap setup.
- **Adopt with content owners:** patterns 5, 6, 8, 10. The code is easy. Someone on the board has to supply the facts (EIN, giving tiers, parking, volunteer roles).
- **Defer:** the Ludus embed, live box office status, the virtual tour.
- **Retry in a real browser:** Aiken, Florence, Trustus, Ottawa Little Theatre and the NZ community theatres. Also open 3 to 5 show pages on the top comparable sites (Questors, Stockport Garrick, Theatre Tallahassee, Grand Rapids) to score show pages properly instead of relying on homepage cards.

## Follow-up pass (December 10 to 11, 2026)

This pass retried the sites that failed earlier and read production pages rather than homepages. It used text extraction, so images were not viewed. Each site got one attempt. A site is described only if it loaded.

### Retried homepages

| Site | Result | What it shows |
|---|---|---|
| Aiken Community Playhouse (aikencommunityplayhouse.com) | Failed (DNS) | Not inspected |
| Florence Little Theatre (florencelittletheatre.org) | Loaded | Template placeholders still in the hero slider ("Write your caption here", "Button"). Buy Tickets goes to an internal page; Donate goes to fltheatre.ludus.com. Has Auditions, Volunteer, Education and Production History. |
| Trustus Theatre (trustus.org) | Loaded | Rotating show slider. Tickets link out to trustus.booktix.com, and a homepage notice says patrons need new accounts after a provider change. The fetched footer contained unrelated gambling spam links, a reminder to watch for compromised CMS content. |
| Ottawa Little Theatre (ottawalittletheatre.com) | Loaded | Dated "Now Playing" and "2027 Season" grids. Dated audition notices on the homepage ("THE LAST WIFE, Saturday January 23, 2027"). Strong history section ("Looking Back", "100th Season Exhibits", a history book, annual reports). Tickets on its own purchase subdomain. |
| Dolphin Theatre (dolphintheatre.org.nz) | Loaded | Minimal: a season-ticket banner. Every ticket, donation and voucher path goes to PatronBase. Has an archives page. |
| Wellington Repertory, Hutt Repertory | Failed (DNS) | Not inspected |
| National Theatre, The Public Theater | Failed (HTTP 403) | Not inspected |

### Production pages (two per organization)

| Organization and pages | Dates | Price | Ticket link | Access and advisory | Credits and sponsors |
|---|---|---|---|---|---|
| Questors: /event/dick-whittington/, /event/mary-shelley/ | 22 per-performance rows, each with availability (Good, Limited, Sold out) | Tiers (Standard, Under 18, Season Pass, Concessions) | Per-performance "Book now" | Captioned and relaxed tags per date. Age guidance ("16+", named themes) | Author line. About 30 photos with photographer credit |
| Stockport Garrick: /the-phantom-tollbooth, /love-from-a-stranger | Range only, or a single time | Not shown | Per-show TicketSource link | Separate content-warnings page | Licensing credit ("by arrangement with Concord Theatricals") |
| Theatre Tallahassee: /baskerville/, /the-shape-of-things/ | Per-performance list | Not shown | Generic ticketing link | Content warning on one show | Creative team, but one page had blank staff fields and the homepage linked to a broken `http://shape` |
| Grand Rapids Civic: /annie/, /comefromaway/ | Range, with a cast-alternation schedule | Not shown (on Ludus) | **Per-show Ludus URLs** (`grct.ludus.com/show_page.php?show_id=…` and short `grct.ludus.com/<id>`). No per-performance Ludus links seen. | ASL, audio description, relaxed and pay-what-you-can dates. Ratings ("PG") | Presenting and supporting sponsors, sponsorship PDF |
| Omaha Community Playhouse: /a-christmas-carol/, /dear-evan-hansen/ | Range | Not shown | Per-show external ticket page | Audio described, relaxed, ASL dates, sensory guide PDF, child policy, "Suggested Age: 13+" with descriptors | Full creative credits. Sponsors labeled by role |

All URLs above are on each organization's own domain, accessed December 10, 2026.

### What this adds

- **No embedded ticketing was seen.** Nine organizations loaded in this pass (four of them new to the sample). None showed an embedded checkout, though Florence's internal `/buytickets` page was not opened. Blue Bird's embedded widget is unusual (RES-01).
- **Per-show Ludus links are the realistic standard for a Ludus theatre.** Grand Rapids Civic, a large Ludus user, links per show, not per performance. Blue Bird should do the same through `ludusShowId`, which the site already supports.
- **The five show-page patterns worth adopting, in order of value for OPTP:** suggested age with a content advisory (Omaha, Questors); access performances marked by date (Questors, GRCT, Omaha); a licensing credit line (Stockport, GRCT), which is often a rights-holder requirement; role-labeled sponsor credits (Omaha, GRCT); and per-performance availability, which needs Ludus data OPTP does not expose, so it stays in "Later".
- **No sampled theatre uses an illustrated or photographic storefront and marquee as its hero** (judged from page text; images were not viewed). The Blue Bird marquee hero is a real point of difference, and it suits a building whose marquee is part of its identity.
- **Stale or broken content is still the most common failure** (Florence's template text, Tallahassee's blank staff fields and broken link, Trustus's footer spam). This supports the build-time validation and `check-dist` guards over adding features.
