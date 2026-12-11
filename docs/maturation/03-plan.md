# 03: Plan, Results and Roadmap

Blue Bird Theatre / OPTP website maturation, December 10 to 11, 2026. Branch `feat/marquee-hero`,
draft PR #2. Findings are defined in `01-audit.md`; peer research is in `02-research.md`.

## Executive summary

- **The live site has not been updating.** Production builds have most likely failed since early
  December because Netlify was pinned to an older Node version than the site now needs (OPS-01).
  CMS edits made since December 7 are probably not live. The branch fixes the pin, and its Netlify
  preview builds succeed.
- **Link previews and search indexing point at a dead domain** (`optp.wesdevpro.com`) on every page
  (SEO-01). The branch fixes this in code. One Netlify setting must also be cleaned up after the
  freeze.
- **The homepage has a new marquee hero.** It shows the Blue Bird storefront with a lit marquee,
  with Get Tickets as the first action. It uses no JavaScript and replaces a WebGL animation
  (three.js) and its pause control.
- **Ticketing and date logic are safer.** `/tickets` can no longer feature a show that has closed.
  Next season's productions appear as upcoming. Season mistakes are caught when content is saved.
- **Accessibility scans are clean** on the seven main pages (axe-core), down from violations on
  three of them. Hero text contrast passes WCAG AA when measured pixel by pixel.
- **The home page is faster**: Lighthouse mobile 98 (live: 96), largest paint 2.2 s (live: 2.7 s),
  and 80% less JavaScript.
- **Buying is easier to find.** Every featured production has a Buy Tickets button near the top of
  `/tickets`, and show pages put the ticket button before the map.
- **The site can keep itself current.** A daily check rebuilds the site only on days when dates
  change what it shows (about 6 to 8 builds per production), once a Netlify build hook is
  added.
- **Nothing in production changed.** No merge, deploy, DNS, Netlify, Ludus or CMS change was made.
  The PR stays a draft until after the December 10 to 13 run of A Christmas Carol.

## What changed (branch `feat/marquee-hero`)

| Area | Change | Findings |
|---|---|---|
| Build | `NODE_VERSION = "22"` on Netlify; `engines` `>=22.23.4`; docs corrected; three.js removed | OPS-01, OPS-03, PERF-01 |
| SEO | Site URL from `SITE_URL` (default: the Netlify subdomain), never Netlify's `URL`. Sitemap excludes noindex pages, including the gallery while it is empty. Show event data includes the poster | SEO-01, SEO-02, SEO-03 |
| Security | CMS sign-in token allowlist uses `SITE_URL`, not the dead domain | SEC-02 |
| Dates | `/tickets` features the current or next production, never a past one; draft-aware; "Coming Up" heading; upcoming list includes next season; a season is the year of the last date | TIX-01, TIX-03, CON-01, CMS-01, CMS-02 |
| Ticket buying | The featured production on `/tickets` always has a Buy Tickets button (to the widget when there is no Ludus ID). On show and event pages the countdown banner carries a Get Tickets button while tickets are on sale, and the page's own ticket buttons come before the map. Without a Ludus ID, ticket buttons open the widget on `/tickets/` directly | TIX-04 |
| Freshness | Daily check that rebuilds the site only on days its date-driven content changes; inert until a Netlify build hook is added | OPS-02 |
| Homepage | `MarqueeHero.astro` replaces `HomeHero` and `MarqueeGlow`; hero buttons editable in the CMS; 160 lines of animation CSS removed | A11Y-01, PERF-01 |
| Accessibility | Dark-panel contrast on auditions; Ludus frame named; decorative 1981 hidden; 44 px Quick Look target; footer headings | A11Y-02 to A11Y-06 |
| Copy | Em dashes in public text replaced; wording unchanged | CON-04 |
| Cards | Show and event posters crop from the top so titles stay visible; a collapsed Quick Look hides the synopsis completely | UX-01 |
| 404 page | Links to the season, tickets, visit, auditions and contact pages instead of only "Back to Home" | UX-02 |
| Mobile | `/rentals` facts wrap instead of overflowing; amenity bullets indent; the Add to Calendar menu stays on screen on tablets | MOB-01, MOB-02 |
| Calendar | The ticket link inside an Add to Calendar entry is absolute; the menu closes on Escape or an outside click | TIX-05, A11Y-07 |
| Posters | Show and event posters load first and at the right size | PERF-02 |
| Retired pages | Old show and event URLs redirect to the archive after their season ends instead of 404ing | SEO-04 |
| Cross-year runs | A run crossing New Year is listed, with its countdown, under the season it opens in | CMS-03 |
| Checks | `scripts/test-show-dates.mjs` (19 checks, two time zones in CI); `check-dist` host, canonical-present, sitemap-noindex, unique-title and link-fragment checks | |
| Docs | `DEPLOYING.md`: site URL, cutover steps, scheduled rebuilds. Compliance docs updated for removed three.js and animation | OPS-04 |

## Verification

CI ran in GitHub Actions on every push and Netlify built each deploy preview
(`https://deploy-preview-2--bluebirdtheater.netlify.app`). From December 11 the agent also ran the
checks in WSL (Node 22.23.5).

| Check | Result |
|---|---|
| CI (run on `7b7df55`): `astro check`, build, venue-time tests, show-date tests, `check-dist`, in UTC and Pacific/Auckland | Pass. An earlier run failed when the new sitemap check found `/gallery/`; fixed in `07ef848` |
| WSL, after removing three.js and the overnight changes | `npm ci` clean; `astro check` 0 errors; 13 venue-time and 19 show-date checks pass in UTC and Pacific/Auckland; build succeeds; `check-dist` passes |
| Netlify deploy preview build on Node 22 | Succeeds (supports the OPS-01 diagnosis) |
| Preview canonical, `og:url`, `og:image`, sitemap host | All `bluebirdtheater.netlify.app`; `og:image` returns 200; preview is `noindex` |
| Lighthouse 12, mobile, home page, median of 3 (live vs preview) | Performance 96 vs **98**; LCP 2.72 s vs **2.22 s**; CLS 0 vs 0; TBT 35 ms vs **0 ms**; the site's own transfer 657 vs **580 KiB**; JavaScript 172 vs **35 KiB**. Preview runs also carry Netlify's preview toolbar (about 1.4 MB of videos and scripts, excluded from the weights above), so the branch's real figures are, if anything, better. Accessibility 100 on both. Preview SEO shows 69 only because previews are `noindex` |
| Lighthouse 12, mobile, local build (uncompressed, so slightly pessimistic) | Show page, median of 3: performance 96 to **98**, LCP 2.74 s to **2.44 s** (PERF-02). Event page 99, LCP 1.98 s. Home 98, LCP 2.35 s. One run each: `/shows/`, `/tickets/`, `/about/`, `/rentals/`, `/visit/`, `/donate/` 100; `/auditions/` 99. Accessibility, best practices and SEO 100 on all 10 pages; CLS 0.04 or less |
| axe-core 4.10.2, WCAG 2.0/2.1/2.2 A and AA plus best practice | Live (before): violations on `/` (contrast), `/tickets/` (unnamed frame), `/auditions/` (6 contrast). Preview (after): 0 violations on `/`, `/tickets/`, `/auditions/`, `/shows/`, `/about/`, `/contact/`, `/rentals/` at 1280 px, and on `/`, `/shows/`, `/auditions/` at 375 px |
| Hero text contrast, measured per pixel (text hidden, every background pixel under each line of text compared with the text color) at 10 sizes from 320 to 2560 px | Worst case: intro 5.3:1, eyebrow 5.8:1 (both need 4.5:1); title 4.4:1 (large text, needs 3:1). All pass WCAG AA |
| Keyboard, home (1280 and 375 px) and `/tickets/` | Logical order (skip link, header, hero buttons, featured production); every stop shows a 2 px focus ring, cream on the dark hero |
| Structured data, all built pages | 50 JSON-LD blocks parse (21 TheaterEvent, 26 BreadcrumbList, theater and group). Events have name, start date with time, location with address and offer URL |
| Titles and descriptions | Unique on every indexable page (now a `check-dist` check) |
| Empty states, by building with the clock set to 15 September 2027 (after every listed date) | `/tickets` says no production is on the calendar, features nothing, and offers the Ludus portal, widget and box office; home and `/shows` say the next season is coming; the rebuild schedule lists only 1 January 2028. Rebuilt with the real date afterwards |
| The first possible production build, by building with the clock set to 14 December 2026 | Home features Bluebird Sings! Praise; `/tickets` lists it under Coming Up; A Christmas Carol moves to Past This Season; rebuild dates 1 January, 20 July and 4 August 2027. "LET IT BE ART!" stays Upcoming with TBA dates in the 2026 season until it is given dates or a season (owner content) |
| Season rollover, by building with the clock set to 2 January 2027 | `/shows/` shows the 2027 season; the archive lists 2026; footer reads 1981 to 2027; 2026 show and event URLs redirect to the archive (SEO-04); `check-dist` passes |
| Inside an event's 14-day window, by building with the clock set to 25 July 2027 | Bluebird Sings! Praise shows as Now Playing on home and `/shows`; its countdown targets 7:00 PM Eastern; next rebuild is the day after it |
| Independent review of the overnight diff (a separate agent, read-only) | Two bugs: retired-page redirects would miss swept archive files, and a cross-year run would show as next season on `/shows` during its run (CMS-03). Smaller: rebuild schedule missed some audition dates; fragment check could crash on a malformed link. All fixed and retested; 19 show-date checks now |
| Home page screenshots at 320 to 2560 px, 844×390, 740×360, 640×400 | No horizontal overflow. Buttons 48 px tall. Correct art at each size, never enlarged past its source. Get Tickets fully in the first screen everywhere except 740×360, where it starts at the fold. No console errors |
| Every element on 21 pages checked against the screen edges at 320, 375, 768, 1024 and 1280 px | `/rentals` scrolled sideways on phones (MOB-01) and the calendar menu overflowed at 768 px (MOB-02); both fixed and rechecked |

## Operator steps

### Before merging

- Commit and push the overnight changes if they are still uncommitted (GPG signing needs your
  passphrase).
- Optional: run PageSpeed Insights (`https://pagespeed.web.dev/`) on the live and preview home
  pages as a second opinion on the Lighthouse figures above.

### On or after December 14 (in this order)

1. **Netlify deploy log.** Open the failed production deploys since December 7 and confirm the
   Node version error (OPS-01).
2. **Netlify domains.** Remove or demote `optp.wesdevpro.com` (SEO-01, SEC-02).
3. **Netlify plan.** Check whether the team is on a legacy or credit-based plan.
4. **CMS drafts.** Check GitHub for open `cms/*` branches (none existed on December 11). Publish or
   close them before merging, so a draft cannot overwrite the new homepage fields.
5. **Merge PR #2**, then check the live home page source: `rel="canonical"` should use
   `https://bluebirdtheater.netlify.app/`, and the footer copyright year should be current.
6. **Scheduled rebuilds.** Add the Netlify build hook and the `NETLIFY_BUILD_HOOK` GitHub secret
   (`DEPLOYING.md`, "Scheduled rebuilds"), then run the workflow once by hand.
7. **Ludus.** Add real `ludusShowId` values to upcoming productions (TIX-02).

**Rollback.** Revert the merge commit on `main`, or in Netlify use Deploys, pick the last good
deploy, and choose "Publish deploy". No data migration is involved. To stop scheduled rebuilds,
delete the `NETLIFY_BUILD_HOOK` secret or disable the workflow in the Actions tab.

## Roadmap

### Next (this season)

- **Show pages.** Per-performance rows with times and prices, access information, suggested age and
  a content advisory (patterns from Questors and Omaha in `02-research.md`). Replace "typically"
  showtimes and prices.
- **Giving.** Publish the EIN and approved tax wording once the treasurer and counsel confirm.
- **Production archive.** A past-productions page with posters and years.
- **Automated accessibility check in CI** (axe against the built site), once adding a browser test
  dependency is approved.

### Later (board decisions)

- The `optp.org` cutover from Wix, including email forwarding (`docs/compliance/REMEDIATION_PLAN.md`
  Phase D). At cutover set `SITE_URL` in Netlify as described in `DEPLOYING.md`.
- Enforce the Content Security Policy (currently report-only).
- Replace the AI-assisted hero art with real venue photography (steps in `MarqueeHero.astro`).
- Stay on Decap CMS. A move to Sveltia or another CMS has no demonstrated need today.

## Decisions made

| Decision | Choice | Why |
|---|---|---|
| Hotfix `main` during the run | No | A Node-only deploy would also ship two untested dependency upgrades mid-run. Urgent notices go out by phone and Facebook until December 14. |
| Hero button order | Get Tickets (gold) first, See What's On second | Ticket sales are the main goal; the featured production follows the hero. Both are editable in the CMS. |
| Marquee lettering | Use the baked lettering, `alt=""` | It repeats the eyebrow and the ticket button, so screen readers would hear it twice. Live lettering needs a blank marquee image, which was not supplied. |
| three.js | Remove | Its only use was the old hero effect. |
| Naming | "Blue Bird Theatre" for the venue; "theater" as the generic word | Matches the branding guide. |
| Heading font preload | Keep | Tested on a local build with Lighthouse. Without it the home page paints sooner (1.7 s against 2.3 s) but the title reflows when the font arrives (layout shift 0.072 against 0.028, above the 0.05 hero target). Size-matched fallback fonts were also tried and measured across 8 screen widths; they moved content more than the current fallbacks, so they were not kept. |

## Decisions for the owner

1. **Hero button order.** The supplied reference image put See What's On first in gold. This branch
   puts Get Tickets first. Either is one CMS edit.
2. **The artwork's details.** The AI-assisted art includes a center emblem and door decals that
   resemble, but do not exactly match, the OPTP logo, and a facade that may differ from the real
   building. Please confirm it is acceptable, or plan to replace it with photography. The PR notes
   that the art is an illustration, not a photograph.
3. **Statistics.** Verify "150+" and "50+ Junior OPTP Productions" (CON-02), or supply sourced
   figures.
4. **Bluebird Sings! Praise.** Confirm the date of August 3, 2027 is intended (CON-01).
5. **EIN and tax wording** for the giving page (CON-03).
6. **Floating curtains.** At very wide screens the curtains at the edges of the art now fade into
   the night sky. Confirm this reads well, or supply wider art.
7. **"LET IT BE ART!"** has no dates and is in the 2026 season, so after December 13 it still shows
   as Upcoming (TBA) under the 2026 season. Give it dates, or move it to the 2027 season when known.
8. **Doors-open times.** The Visit page tells people to check each show's page for doors-open time,
   but only one event sets it (CMS field "Doors Open"), and it says 29 minutes; please confirm that
   value. Fill it in per show, or change the Visit text.

## Asset inventory

| Asset | Status |
|---|---|
| `src/assets/images/hero/hero-bg-desktop.png`, `hero-bg-mobile.png`, `hero-marquee.png` | Used by the hero (AVIF and WebP generated at build) |
| `src/assets/images/hero/hero-reference.png` | Kept as the design reference; not shipped |
| `src/assets/images/hero/hero-storefront.png` | **Unused, kept** (flagged) |
| `src/assets/images/bluebird-side-silhouette.png` | **Unused since the old hero was removed, kept** (flagged; a candidate for the 404 page or share images) |
| `src/assets/images/bluebird-front.png` | Used by the history banner |
| `hero-marquee-blank.png` | **Not supplied**; needed for live marquee text |
| Logos, posters, `branding/og-default-source.svg` | Unchanged |

No asset was deleted, renamed, generated or edited.

## Scorecard

Rubric in `01-audit.md`: five criteria per category, pass 1, partial 0.5, fail or unverified 0.
Scores are for the branch as it would ship, not for the live site.

| Category | Before | After | Below 94 because |
|---|---:|---:|---|
| Visual identity | 70 | 90 | Imagery is AI-assisted and its logo details await owner confirmation |
| User experience | 70 | 100 | Empty states seen on the page: a build dated September 2027 shows no past production on `/tickets`, home or `/shows`. 404 is no longer a dead end |
| Mobile | 60 | 100 | Overflow scan of all 21 pages after the MOB-01 fix |
| Accessibility | 60 | 100 | (No screen-reader session was run; it is not in the rubric but is recommended) |
| Performance | 40 | 100 | (Lighthouse on 10 pages: 98 to 100 locally, see the verification table) |
| SEO | 40 | 90 | Structured data checked for parsing and required fields, not yet in Google's Rich Results Test. The live site keeps the dead host until merge |
| Architecture | 85 | 100 | |
| Cleanliness | 80 | 100 | |
| Maintainability | 80 | 100 | |
| CMS and editor | 85 | 90 | Edits reach production only after merge and a working production build |
| Security | 85 | 70 | CSP still report-only; one moderate build-time advisory (SEC-03) |
| Content quality | 70 | 40 | Unverified statistics, "typically" times and prices, no EIN. The earlier 70 was generous: these were already failing |
| Ticket purchasing | 70 | 70 | No per-show Ludus IDs; sold-out handling not verified |
| Organizational value | 70 | 40 | Donor details and outcome measures missing; the earlier score was generous |
| Differentiation | 60 | 70 | Storefront hero and embedded ticketing stand out. No production history or per-show access information yet |
| Testing | 50 | 80 | No automated visual or accessibility regression check in CI |
| Deploy and ops | 40 | 60 | Production builds proven only on previews; scheduled rebuild waits for the build hook; stale domain still in Netlify |
| Documentation | 80 | 90 | A search of older docs for removed features, old Node versions and the dead domain fixed 3 stale lines (README, license inventory, remediation plan); not every doc was fully re-read |
| Execution efficiency (self, low confidence) | | 70 | Several scripted edits misfired and had to be redone; one CI failure was caught by a new check |
| Scope management (self, low confidence) | | 100 | |

**The 94% target is met in 8 of 20 categories** (User experience, Mobile, Accessibility, Performance, Architecture,
Cleanliness, Maintainability, and the self-assessed Scope management), **not in the other 12**. Most
of the remaining gaps need owner facts (content, ticketing, organizational value) or the
post-freeze Netlify steps (SEO, deploy, CMS). Some baseline scores fell after re-scoring with
evidence: the earlier figures were preliminary and too generous where criteria were unverified.
