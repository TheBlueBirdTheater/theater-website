# 01: Baseline and Audit

Blue Bird Theatre / OPTP website maturation. Audited December 10 to 11, 2026, on `main` @ `cd85420`.
Fixes are on branch `feat/marquee-hero` (draft PR #2). Finding IDs are referenced in commits.

## Method and limits

- Read-only review of the repository, the live site (`https://bluebirdtheater.netlify.app/`, plain
  page loads only), GitHub commit statuses, and the supplied hero artwork.
- By repo rule, agents do not run `npm`, `npx` or `astro`. Type checks, builds, tests and the
  post-build checks ran in GitHub Actions CI on every push to the branch, and Netlify built each
  deploy preview. Results are in `03-plan.md`.
- The keyless PageSpeed Insights API returned a zero quota, so no Lighthouse score was measured by
  the agent. Lighthouse runs are handed to the operator (see `03-plan.md`), and performance is not
  scored on unmeasured numbers. Accessibility was scanned with axe-core 4.10.2 in headless Chrome
  against the live site (before) and the deploy preview (after). Screenshots were captured with headless Chrome over the DevTools
  protocol at true viewport sizes. The plain `--screenshot` flag cannot go below 500 CSS px.
- No field (real-user) performance data exists for this site, so none is claimed.

## Production safety baseline

| Item | Finding |
|---|---|
| Branch and tree | `main` @ `cd85420`, in sync with origin. Untracked supplied assets and research were preserved and committed on the feature branch. |
| Deploy path | Netlify builds `main` for production and PRs as deploy previews. Decap publishes to `main` (`public/admin/config.yml`). CI has `contents: read` and cannot deploy. |
| What is live | The live site reports Astro 7.2.10, and its `/admin/config.yml` matches `b438de3`. Commits since `d3e87ba` are not live (OPS-01). |
| Freeze | No change was made to `main`, Netlify, DNS, Ludus or the CMS. |

## Scoring rubric

Each category has five criteria with equal weight. Pass is 1, partial is 0.5, and fail or unverified
is 0. The score is the total divided by 5. The same criteria are used before and after. Self-assessed
categories (execution efficiency, scope management) are marked low confidence.

| Category | Criteria |
|---|---|
| Visual identity | Distinctive, place-specific hero. Consistent brand tokens. No generic or AI-template patterns above the fold. Typography hierarchy. Imagery honest about what it shows. |
| User experience | Primary action obvious within the first screen. Upcoming production reachable in one click. No dead ends or contradictory labels. Consistent navigation. Honest empty states. |
| Mobile | No horizontal overflow from 320 px. Intentional portrait composition. Touch targets 44 px or more. Readable type without zoom. CTAs visible without excessive scrolling. |
| Accessibility | Automated scan (axe) clean. Keyboard path and visible focus. Contrast 4.5:1 for text. No motion without control. Decorative images silent, content images described. |
| Performance | Mobile Lighthouse 94 or higher. LCP 2.5 s or less (lab). CLS below 0.1, hero below 0.05. No large unused JS. Responsive modern image formats. |
| SEO | Canonical, OG and sitemap on a resolving host. Sitemap excludes noindex pages. Valid structured data without invented values. Unique titles and descriptions. Robots correct. |
| Architecture | Clear component boundaries. Single source for config (site URL, tokens). Pure logic separable from content access. No duplicated logic. Appropriate size for the need. |
| Cleanliness | No dead code. No obsolete CSS. Comments accurate. Consistent naming. No stale docs claims. |
| Maintainability | A volunteer can swap hero art from documented steps. Content-driven copy. Validation catches editor mistakes. Small dependency surface. Documented operations. |
| CMS and editor | Every schema field editable with plain labels. Validation matches the schema. Hints prevent known mistakes. Guide covers routine tasks. Edits reach production. |
| Security | No secrets in the repo. Production dependency audit clean. Security headers present. OAuth origin checks. CSP enforced. |
| Content quality | No placeholders rendered. No unverified claims. Specific showtimes and prices. Dates consistent with seasons. Giving and tax information complete and approved. |
| Ticket purchasing | Every Get Tickets path reaches Ludus. Per-show Ludus links. Never features a closed show. Sold-out and on-sale states. Price and fee disclosure. |
| Organizational value | Serves patrons, performers, parents, donors, renters. Credible to the board. Supports volunteer recruitment. Donor information specific. Measurable, privacy-respecting outcomes. |
| Differentiation | Recognizable sense of place. Feature beyond peer sites (research). Production history. Access information per show. Distinctive voice. |
| Testing | Date logic tested. Ticket selection tested. Post-build link and host checks. Multi-time-zone CI. Visual or accessibility regression checks. |
| Deploy and ops | Production builds succeed. CI matches the production runtime. Content refreshes without manual deploys. Domain configuration correct. Rollback documented. |
| Documentation | Onboarding guide accurate. Deploy guide accurate. Editor guide current. Audit trail of decisions. No contradictory docs. |
| Execution efficiency (self, low confidence) | Research reused. No redundant scans. Parallel work where independent. Time weighted to implementation. Verification proportional. |
| Scope management (self, low confidence) | Within the approved plan. No production changes. No new dependencies or costs. Deferred items recorded. Asset preservation. |

## Findings

Priority: P0 is production, security or ticketing risk. P1 is a significant user, accessibility or
organizational impact. P2 is maturity, and P3 is optional.

| ID | Pri | Category | Finding and evidence | Root cause | Fix and status |
|---|---|---|---|---|---|
| OPS-01 | P0 | Deploy | The live site is two pushed commits behind `main` and reports Astro 7.2.10. Its `/admin/config.yml` matches `b438de3`. CMS edits made since December 7 have most likely not gone live. | `netlify.toml` pinned `NODE_VERSION = "22.12.0"`. `d3e87ba` added dependencies needing Node 22.22 or newer, and astro 7.4 needs 22.23.4. CI uses the latest 22, so it stayed green. | `NODE_VERSION = "22"`, engines `>=22.23.4`, docs corrected. Verified by the PR #2 Netlify preview build. The Netlify deploy log is still the authority on past failures. |
| SEO-01 | P0/P1 | SEO | Canonical, `og:url`, `og:image`, `twitter:image`, sitemap `<loc>` and the robots `Sitemap:` all use `optp.wesdevpro.com`, which is NXDOMAIN. Link previews and indexing are broken. | `src/data/site-url.ts` used Netlify's `URL`, which is the site's primary custom domain. A stale domain is still primary in Netlify. | `SITE_URL` env var or the Netlify subdomain. `check-dist` check 6 fails on any other host. **The operator should also remove the stale domain in Netlify after the freeze.** |
| TIX-01 | P1 | Ticketing | `getCurrentShow()` fell back to the season's first show, which may have closed. It did not skip drafts. "Also On Sale" listed items not on sale. | Fallback chosen for a non-empty page. | Returns `null` with no fallback; skips drafts; "Coming Up". Tested. |
| CON-01 | P1 | Content | "Next at the Blue Bird" showed only August 3, 2027. The logic was correct. `bluebird-sings-praise.yaml` had season 2026 for a 2027 date. Separately, next-season items never counted as upcoming. | Free-text season. Current-season-only upcoming list. | Schema rejects a season that is neither the first nor the last date's year. The event's season is set to 2027 from its own date. Upcoming includes next season. **Owner to confirm the 2027 date is not a typo.** |
| OPS-02 | P1 | Deploy | No scheduled rebuild. "Current", "past", on-sale state and the copyright year freeze at the last deploy. | Static site with build-time dates. | A daily GitHub Action reads `/rebuild-schedule.json` from the live site and calls a Netlify build hook only on days the output changes (about 6 to 8 builds per production). Tested. **Inert until the operator adds the build hook secret** (`DEPLOYING.md`). |
| A11Y-01 | P1 | Accessibility | "Pause animation" rendered as a small ghost button below the hero art and read as loose text. | It controlled a looping chase animation. | The new hero has no motion, so the control and its labels are removed. |
| PERF-01 | P1 | Performance | The homepage dynamically imported three.js to draw two pulsing dots, even for reduced-motion visitors. The hero image had default lazy loading. | Decorative effect built with WebGL. | Removed. The new hero loads one art-directed background with high priority. **Operator: `npm uninstall three @types/three`.** |
| SEO-02 | P2 | SEO | `noindex` pages `/auditions/sign-up-soon/` and `/auditions/thanks/` were in the sitemap. | The sitemap filter only excluded `/admin`. | Excluded. |
| CON-02 | P2 | Content | "50+ Junior OPTP Productions" sits next to copy about 50+ children each summer. These are different claims (productions and participants), and the press kit repeats the 50+ productions figure. Neither is sourced. | Stats were entered without a source. | Not changed (no verified replacement). **Owner to verify 150+ and 50+.** |
| CON-03 | P2 | Content | Showtimes and prices say "typically" (FAQ). No EIN is published; 57-0779352 is recorded as "to confirm". Audition windows are generic. | Missing per-production data. | Blocked on owner information. |
| TIX-02 | P2 | Ticketing | A Christmas Carol has no `ludusShowId`, so its buttons go to `/tickets/`. That page embeds the Ludus widget, so tickets can still be bought. | The Ludus ID was not entered. | No change during the run. Add real Ludus show IDs after December 14. |
| OPS-03 | P3 | Docs | The `ci.yml` comment, `DEPENDENCY_AUDIT` section 6a and `GETTING_STARTED` all misstated the Node version Netlify uses. | Assumed rather than checked. | Corrected. |
| CMS-01 | P3 | CMS | The event Season hint said an event just after New Year "can belong to the previous season". After January 1 that season is no longer built, so the event's page would disappear on its own dates. | Editorial rule conflicted with the build rule. | Hint rewritten. The schema enforces the rule. See also CMS-02. |
| RES-01 | P3 | Docs | `02-research.md` implied BlueBird links out to Ludus. In fact `/tickets/` embeds `optp.ludus.com/widget.js`. | Homepage-only research. | Corrected in `02-research.md`. |
| A11Y-02 | P1 | Accessibility | Audition detail panels on `/auditions/` used light-theme label and icon colors on the navy panel: 6 axe color-contrast failures. | `InfoRow` had no dark variant. | `InfoRow tone="dark"`. axe clean on the preview. |
| A11Y-03 | P1 | Accessibility | The Ludus ticket iframe on `/tickets/` has no accessible name (axe frame-title). | Ludus's `widget.js` creates the frame without a title. | A small inline script names the frame from a CMS label ("Buy tickets through Ludus"). axe clean on the preview. |
| A11Y-04 | P2 | Accessibility | The decorative "1981" watermark in the history banner was real text at 10% opacity: an axe contrast failure on the home page, and read aloud. | Decoration built as text. | Rendered with CSS `content` and `aria-hidden`. |
| SEC-02 | P1 | Security | The CMS sign-in callback allowed Netlify's `URL` (the dead `optp.wesdevpro.com`) to receive editor tokens. If that domain were ever re-registered, it could collect a signed-in editor's GitHub token. | Same root cause as SEO-01. | Allowlist uses `SITE_URL` instead. Sign-in from the Netlify subdomain is unchanged. Removing the domain in Netlify closes it fully. |
| CMS-02 | P2 | CMS | A run crossing New Year (for example December 30 to January 2) was hidden after January 1 if filed under the earlier year, and the new season rule briefly blocked the workaround. | Seasons are calendar years and only the current and next are built. | Season must be the year of the last date, which for a cross-year run is the later year, so the page stays built through the run. Tested. |
| TIX-03 | P3 | Ticketing | When two productions were "current" at once, `/tickets` featured whichever came first in file order. | Selection did not sort. | Earliest opening wins. Tested. |
| OPS-04 | P3 | Docs | Docs said `check-dist` "fails the build", but Netlify does not run it; only CI does. | Wording. | Corrected. `check-dist` now also fails if no canonical is found or if the sitemap lists a noindex page. |
| TIX-04 | P1 | Ticketing | On `/tickets`, the featured production had no buy button when it had no Ludus show ID (A Christmas Carol today); the widget was further down the page. On show and event pages, Get Tickets sat below a tall map (about 1,200 px down on a laptop). | Buttons only rendered for per-show Ludus links; layout order. | `/tickets` Buy Tickets jumps to the widget when there is no Ludus ID. Map moved below the buttons. Without a Ludus ID, every ticket button opens `/tickets/#buy-online` (the widget, under a "Buy online" heading), and check-dist fails if that id disappears. While tickets are on sale, the countdown banner at the top of show and event pages also has Get Tickets (the page button is about 1,400 px down on a phone). |
| SEO-03 | P3 | SEO | The home page and `/tickets` Event data for shows had no `image`, which Google recommends for event results. | Poster not passed to the builder. | Poster added. All 50 JSON-LD blocks parse. |
| A11Y-05 | P2 | Accessibility | Show-card "Quick Look" toggles were about 20 px tall (axe target-size, WCAG 2.5.8). | Text-only button. | 44 px target. |
| A11Y-06 | P3 | Accessibility | Footer section headings were `h3`, so pages without an `h2` skipped a level (axe heading-order on the empty gallery). | Fixed heading level in a shared component. | `h2`. |
| CON-04 | P3 | Content | About 40 em dashes in public copy and date formats, against the house style for this project. | Style. | Replaced with commas, colons, periods or parentheses; wording unchanged. Legal pages left for counsel. |
| SEC-03 | P3 | Security | `npm audit --omit=dev`: moderate advisories in `css-what`, reached through `svgo` inside Astro. It runs only at build time on the site's own files, so visitors cannot reach it. | Upstream. | Not changed: npm's only fix is `--force`, which changes the Astro version. Recheck on the next Astro update. |
| UX-01 | P3 | UX | Show and event cards cropped posters from the centre, cutting off title lettering near the top of portrait posters. A padding change made earlier on this branch also let a line of synopsis show under a collapsed Quick Look. | Card image class; regression from this branch. | Posters crop from the top; collapsed Quick Look shows nothing (screenshot at 375 px). |
| UX-02 | P3 | UX | The 404 page offered only "Back to Home", and the footer rose to mid-screen on tall displays. | Minimal page. | Five links to the main destinations; the block fills at least 60% of the screen. |
| MOB-01 | P2 | Mobile | `/rentals` scrolled sideways on phones narrower than about 390 px: the "Downtown" fact overflowed a fixed 3-column grid. The only page of 21 that did, at 320 and 375 px. | Fixed grid for editable text. | Wrapping row; no overflow at 320 to 768 px. |
| MOB-02 | P3 | Mobile | At 414 and 768 px the Add to Calendar menu on show and event pages ran past the right edge of the screen. | Menu anchored to the button's left edge in the right-hand column. | On click, opens from whichever edge keeps it on screen; measured open at 320, 375, 414, 768, 1024 and 1280 px. |
| TIX-05 | P3 | Ticketing | Add to Calendar put a site-relative ticket link (`/tickets/`) in the event description, which a calendar app cannot open. | Relative URL passed through. | Absolute, built from `SITE_URL`. |
| A11Y-07 | P3 | Accessibility | The Add to Calendar menu stayed open until its button was clicked again: Escape and clicks elsewhere did nothing. | Native `<details>` without a close handler. | Closes on Escape (focus returns to the button) and on an outside click; tested in Chrome. |
| PERF-02 | P2 | Performance | On show and event pages the poster is the Largest Contentful Paint element but was lazy-loaded at full size (a 2720 px event poster on phones). Lighthouse mobile: A Christmas Carol LCP 2.74 s. | Default `loading="lazy"`, no srcset. | Eager, `fetchpriority="high"`, srcset sized to the column. LCP 2.44 s, performance 98. OpenStreetMap's 295 KiB embed script still loads below the fold; a click-to-load map needs a static map image (asset approval). |
| SEO-04 | P2 | SEO | On January 1 every show and event page from the season before stops being built (by design: older seasons are listed on `/shows/archive/`), so links shared during a run, such as posters, Facebook posts and search results, would end on the 404 page. | No redirect for retired pages. | Retired URLs redirect to `/shows/archive/` (noindex, canonical to the archive, not in the sitemap). Checked with a build dated 2 January 2027 and with a swept file in `src/archive/shows/<season>/`. Past seasons only. |
| CMS-03 | P2 | CMS | Regression from this branch's CMS-02 rule (found by the independent review): a run crossing New Year is filed under the later year, so during its December performances `/shows` listed it under "Coming" next season, with no countdown. | Listings built from one season. | `/shows` and its countdown include next-season entries that open this year; unit-tested (`startsInSeason`). The rebuild schedule now covers audition dates from every non-draft entry, as `/auditions` does. |

## Known issues from the brief

| # | Issue | Status |
|---|---|---|
| 1 | Canonical and `og:url` reference `optp.wesdevpro.com` | **Confirmed** (SEO-01). Fixed on the branch. A Netlify domain cleanup is also needed. |
| 2 | "Pause animation" appears as loose text | **Confirmed** (A11Y-01). Fixed. |
| 3 | 50+ Junior OPTP Productions vs 50+ children | **Not a contradiction**, but both are unverified (CON-02). Blocked on owner. |
| 4 | Placeholder content on production pages | **Not reproducible.** No bracketed tokens render. Remaining fallbacks ("Production photos coming soon", "TBA") are honest. |
| 5 | Open Graph images broken | **Confirmed.** The image exists, but its URL uses the dead host (SEO-01). Fixed. |
| 6 | CMS admin path in the sitemap | **Already fixed** before this audit. The new check also covers noindex pages (SEO-02). |
| 7 | FAQ page orphaned | **Not reproducible.** The FAQ lives on `/contact/` (301 from `/faq`) and is linked from the footer. |
| 8 | No scheduled rebuild | **Confirmed** (OPS-02). Deferred; needs a Netlify setting. |
| 9 | "Next at the Blue Bird" shows only an August 2027 event | **Confirmed, caused by content.** The filter was correct (CON-01). |
| 10 | "Typically" showtimes and prices; missing audition dates, giving tiers, tax information | **Confirmed in part.** Giving tiers exist. The rest is blocked on owner information (CON-03). |
| 11 | Static copyright year | **Already fixed**: computed at build time. It goes stale only without a rebuild (OPS-02). |

## User journeys (summary)

| Audience | Main barrier found | Improvement |
|---|---|---|
| First-time patron | Hero led with "See What's On". Tickets were secondary. | Gold Get Tickets is first in the hero. A featured production follows. |
| Returning patron | The next item jumped from December 2026 to August 2027 with no context. | Season rule and next-season listing (CON-01). |
| Older patron | Small pause control next to the hero art. Light-on-cream secondary button. | Large 48 px buttons with 8.8:1 and 16:1 contrast. No motion. |
| Parent (Junior OPTP) | Generic audition windows ("late April or early May"). | Blocked on owner dates. |
| Performer | Past audition dates are hidden correctly, but no future dates exist. | Blocked on owner dates. |
| Donor | No EIN. "Tax-deductible" wording awaits counsel (compliance Phase B). | Blocked on owner and counsel. |
| Venue renter | Rentals page exists. | No change. |
| Board member | Link previews from the site were broken (SEO-01). | Fixed on the branch. |
| CMS editor | Edits since December 7 likely never went live (OPS-01). Season mistakes were not caught. | Both fixed on the branch. |
| Future developer | The Netlify Node pin and site-URL behavior were undocumented traps. | `DEPLOYING.md` updated. `check-dist` guard added. |

## Content that needs people, not code

| Gap | Suggested owner |
|---|---|
| Confirm the Bluebird Sings! Praise date (2027-08-03) | Events coordinator |
| Ludus show IDs for each production | Box office or Ludus admin |
| Per-production showtimes and prices | Production manager |
| Verify the "150+" and "50+" statistics, or replace them | Board historian or secretary |
| EIN publication and tax wording approval | Treasurer, with counsel |
| Audition dates (adult and Junior OPTP) | Artistic director or Junior OPTP director |
| Real venue photography (to replace the AI-assisted art over time) | Volunteer photographer |
| Production history and archive (programs, photos) | Board historian |
| Accessible entrance, seating and restroom details | Venue or house manager |
| Remove the stale `optp.wesdevpro.com` domain in Netlify | Site administrator |

## Baseline scores

These are preliminary, with unverified criteria scored 0. Final scores are in `03-plan.md`.

| Category | Baseline | Main reasons |
|---|---:|---|
| Visual identity | 70 | The hero illustration is generic. Light pause text. Brand tokens are strong. |
| User experience | 70 | Tickets secondary in the hero. "Also On Sale" mislabel. Confusing next-event gap. |
| Mobile | 60 | No overflow seen at 375 px. Touch targets and other widths unverified. |
| Accessibility | 60 | axe on the live site: violations on 3 of 7 pages (home, tickets, auditions). Motion control was weak. |
| Performance | 40 | Unmeasured. three.js loaded on the homepage. Lazy hero image. |
| SEO | 40 | Dead canonical host on every page. |
| Architecture | 85 | Good separation. Site URL depended on platform state. |
| Cleanliness | 80 | Large comment-heavy CSS for decorative effects. |
| Maintainability | 80 | Good docs. Hidden platform traps. |
| CMS and editor | 85 | Strong labels and validation. Edits not reaching production. |
| Security | 85 | Headers present. CSP report-only. 3 dev-only highs. |
| Content quality | 70 | Unverified stats. Generic times and prices. Season mistake. |
| Ticket purchasing | 70 | Works through the embed. No per-show IDs. Closed-show fallback risk. |
| Organizational value | 70 | Broad coverage. Giving and tax details missing. |
| Differentiation | 60 | Good bones, little sense of place above the fold. |
| Testing | 50 | One venue-time test. `check-dist`. |
| Deploy and ops | 40 | Production builds failing. No refresh schedule. Wrong domain. |
| Documentation | 80 | Thorough, with a few wrong claims. |
