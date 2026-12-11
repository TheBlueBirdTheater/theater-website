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
  three of them.
- **Nothing in production changed.** No merge, deploy, DNS, Netlify, Ludus or CMS change was made.
  The PR stays a draft until after the December 10 to 13 run of A Christmas Carol.

## What changed (branch `feat/marquee-hero`)

| Area | Change | Findings |
|---|---|---|
| Build | `NODE_VERSION = "22"` on Netlify; `engines` `>=22.23.4`; docs corrected | OPS-01, OPS-03 |
| SEO | Site URL from `SITE_URL` (default: the Netlify subdomain), never Netlify's `URL`. Sitemap excludes noindex pages, including the gallery while it is empty | SEO-01, SEO-02 |
| Security | CMS sign-in token allowlist uses `SITE_URL`, not the dead domain | SEC-02 |
| Dates and tickets | `/tickets` features the current or next production, never a past one; draft-aware; "Coming Up" heading; upcoming list includes next season; season must match the first or last date | TIX-01, TIX-03, CON-01, CMS-01, CMS-02 |
| Homepage | `MarqueeHero.astro` replaces `HomeHero` and `MarqueeGlow`; hero buttons editable in the CMS; 160 lines of animation CSS removed | A11Y-01, PERF-01 |
| Accessibility | Dark-panel contrast on auditions; Ludus frame named; decorative 1981 hidden; 44 px Quick Look target | A11Y-02 to A11Y-04 |
| Checks | `scripts/test-show-dates.mjs` (15 checks, two time zones in CI); `check-dist` host, canonical-present and sitemap-noindex checks | |
| Docs | `DEPLOYING.md` site-URL section and cutover steps; compliance docs updated for removed three.js and animation | OPS-04 |

## Verification

Agents do not run `npm`, `npx` or `astro` in this repo. Checks ran in GitHub Actions CI and on the
Netlify deploy preview (`https://deploy-preview-2--bluebirdtheater.netlify.app`).

| Check | Result |
|---|---|
| CI (run on `7b7df55`): `astro check`, build, venue-time tests, show-date tests, `check-dist`, in UTC and Pacific/Auckland | Pass: 0 type errors; 13 and 15 checks pass in both time zones; `check-dist` passes (29 HTML files). An earlier run failed when the new sitemap check found `/gallery/`; fixed in `07ef848` |
| Netlify deploy preview build on Node 22 | Succeeds (supports the OPS-01 diagnosis) |
| Preview canonical, `og:url`, `og:image`, sitemap host | All `bluebirdtheater.netlify.app`; `og:image` returns 200; preview is `noindex` |
| axe-core 4.10.2, WCAG 2.0/2.1/2.2 A and AA plus best practice, 1280 px | Live (before): violations on `/` (contrast), `/tickets/` (unnamed frame), `/auditions/` (6 contrast). Preview (after): 0 violations on `/`, `/tickets/`, `/auditions/`, `/shows/`, `/about/`, `/contact/`, `/rentals/` at 1280 px, and on `/`, `/shows/`, `/auditions/` at 375 px. `/gallery/` (empty, noindex) has one moderate best-practice item (footer heading order), not fixed |
| Screenshots at 320 to 2560 px, 844×390, 740×360, 640×400 | No horizontal overflow at any size. Buttons 48 px tall. Correct art at each size. Scene capped at 1680 px, so the art is not enlarged past its source. Get Tickets is fully visible in the first screen at every size tested except 740×360, where it starts at the fold. No console errors |
| Lighthouse | **Not yet measured.** The PageSpeed API had no quota. See "Operator steps" |

Color contrast over the hero art is reported by axe as "needs review", as it is for any text over
an image. The text sits on a night-sky scrim built from `--color-hero-night`; cream on that color is
16.3:1 and gold is 9.7:1. Over the lightest part of the scrim, contrast has not been measured
pixel by pixel.

## Operator steps

### Now (WSL, on the branch)

```sh
git switch feat/marquee-hero && git pull
npm uninstall three @types/three      # updates package.json and package-lock.json; commit both
npm ci && npx astro check && npm run build && node scripts/check-dist.mjs
```

Lighthouse, to replace the unmeasured performance score: in PageSpeed Insights
(`https://pagespeed.web.dev/`), run Mobile three times each for the live home page and the deploy
preview home page, and record the median Performance score, LCP, CLS and TBT. Repeat for
`/tickets/` if time allows.

### On or after December 14 (in this order)

1. **Netlify deploy log.** Open the failed production deploys since December 7 and confirm the
   Node version error (OPS-01).
2. **Netlify domains.** Remove or demote `optp.wesdevpro.com` (SEO-01, SEC-02).
3. **Netlify plan.** Check whether the team is on a legacy or credit-based plan before adding any
   scheduled builds.
4. **CMS drafts.** Check GitHub for open `cms/*` branches (none existed on December 11). Publish or
   close them before merging, so a draft cannot overwrite the new homepage fields.
5. **Merge PR #2**, then check the live home page source: `rel="canonical"` should use
   `https://bluebirdtheater.netlify.app/`, and the footer copyright year should be current.
6. **Ludus.** Add real `ludusShowId` values to upcoming productions (TIX-02).

**Rollback.** Revert the merge commit on `main`, or in Netlify use Deploys, pick the last good
deploy, and choose "Publish deploy". No data migration is involved.

## Roadmap

### Next (this season)

- **Smart scheduled rebuild (OPS-02).** A GitHub Actions workflow runs once a day and calls a
  Netlify build hook (stored as a GitHub secret) only on days when the site's output changes: the
  first day of a production's 14-day "Now Playing" window, the day after each performance, the day
  after closing, and January 1. That is roughly 20 to 50 builds a year, about 25 to 65 credits a
  month at 15 credits a deploy, inside the Free plan's 300. A plain daily rebuild would cost about
  450 credits a month. Requires steps 2 and 3 above first.
- **Season handling.** Build any season that still has future dates, so that a run crossing New
  Year never depends on the editor choosing the later year (CMS-02).
- **Show pages.** Per-performance rows with times and prices, access information, suggested age and
  a content advisory (patterns from Questors and Omaha in `02-research.md`). Replace "typically"
  showtimes and prices.
- **Giving.** Publish the EIN and approved tax wording once the treasurer and counsel confirm.
- **Production archive.** A past-productions page with posters and years.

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
| User experience | 70 | 90 | The no-production empty state on `/tickets` is verified in code and tests, not seen on a page |
| Mobile | 60 | 100 | |
| Accessibility | 60 | 80 | No manual keyboard and screen-reader pass yet; text contrast over the art not measured pixel by pixel |
| Performance | 40 | 40 | Lighthouse not measured; LCP and CLS unverified. Only "no large unused JS" and "modern formats" are evidenced |
| SEO | 40 | 80 | Structured data not run through a validator; title and description uniqueness not checked |
| Architecture | 85 | 100 | |
| Cleanliness | 80 | 90 | `three` still in `package.json` until the operator uninstalls it |
| Maintainability | 80 | 90 | Same dependency |
| CMS and editor | 85 | 90 | Edits reach production only after merge and a working production build |
| Security | 85 | 70 | Rubric unchanged; the production dependency audit was not re-run this session (0), and the CSP is still report-only |
| Content quality | 70 | 40 | Unverified statistics, "typically" times and prices, no EIN. The earlier 70 was generous: these were already failing |
| Ticket purchasing | 70 | 50 | No per-show Ludus IDs; no price or fee disclosure on show pages; sold-out state unverified |
| Organizational value | 70 | 40 | Donor details and outcome measures missing; the earlier score was generous |
| Differentiation | 60 | 70 | Storefront hero and embedded ticketing stand out. No production history or per-show access information yet |
| Testing | 50 | 80 | No automated visual or accessibility regression check in CI |
| Deploy and ops | 40 | 50 | Production builds proven only on previews; no scheduled rebuild; stale domain still in Netlify |
| Documentation | 80 | 90 | Not every older doc was re-read for contradictions |
| Execution efficiency (self, low confidence) | | 70 | Several scripted edits misfired and had to be redone; one CI failure was caught by a new check |
| Scope management (self, low confidence) | | 100 | |

**The 94% target is not met in most categories, and this report does not claim it is.** The gaps
need owner facts (content, ticketing, organizational value), the post-freeze Netlify steps (SEO,
deploy), or measurements not yet taken (performance, a manual accessibility pass). Some baseline
scores fell after re-scoring with evidence: the earlier figures were preliminary and too generous
where criteria were unverified.
