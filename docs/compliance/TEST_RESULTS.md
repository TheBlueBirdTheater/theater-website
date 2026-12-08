# Test Results

**What was run:** static code review only (2026-12-07). No build, type check, browser, network capture or accessibility tooling was run.
- Under this project's rules, a human runs npm, npx and astro in WSL.
- No browser automation was available in this session.

**No test below is marked passed unless it was executed.**

## Executed

| Test | Method | Result |
|---|---|---|
| Static review: tracking scripts, storage APIs, cookies | grep and source review of `src/`, `public/`, `netlify/` | No first-party trackers, storage or visitor cookies. Third-party Ludus scripts and the OSM iframe were found. |
| Static review: forms | source review | 2 Netlify forms. Honeypot present. No marketing checkboxes. No collection notice. |
| Static review: contrast | WCAG luminance math on theme hex values | Failures listed in AUDIT_REPORT (A11Y-01/02) |
| Static review: security config | source review | No headers, unpinned CMS script, OAuth origin flaw (fixed in code) |
| Dependency licences | `license` fields in node_modules package.json (read-only) | No GPL/AGPL. LGPL/MPL are build-time only. |

## Not executed: operator to run

Run these in WSL from the repo root:

```bash
npx astro check          # type check, including netlify/functions changes if covered
npm run build            # build verification
npx astro preview        # then browse http://localhost:4321
```

**SEC-01 verification** (deploy preview required):
1. Log in at `/admin/`. Login must still succeed.
2. From another origin's devtools console, run:
   `w = window.open('https://<preview>/auth'); addEventListener('message', e => console.log(e.origin, e.data))`.
   Complete the login in the popup, then run `w.postMessage('x','*')`.
   Expected: **no** `authorization:github:success` message arrives.

## Phase A verification: not executed, operator to run

Everything in this section is **Not executed**. Run it in WSL on branch `compliance/phase-a`.

```bash
npx astro check
npm run build
node scripts/check-dist.mjs        # expect "all checks passed"
grep -c admin dist/_webmcp/manifest.json   # expect 0
cat dist/robots.txt                # Sitemap host = URL env or optp.org
npx astro preview
```

| Area | Check | Status |
|---|---|---|
| SEC-01 | CMS login still works on the deploy preview. Cross-origin `/auth` test (above) receives no token. | Not executed |
| SEC-02 | `/admin/` loads Decap with no SRI error in the console | Not executed |
| SEC-04 | `curl -sI https://<preview>/`, `/tickets/` and `/admin/` show the new headers. `/admin/` shows `no-store` + `X-Robots-Tag`. The console's CSP report-only violations list is reviewed (Ludus checkout, OSM map). | Not executed |
| Ludus | A test checkout and subscribe flow still completes on `/tickets/` and `/donate/` | Not executed |
| A11Y-01/02 | Focus is visible on the navy and amber sections. Input borders are visible. Muted cards are readable. | Not executed |
| A11Y-03 | Keyboard: nav dropdown Enter/Escape and focus return. Mobile menu: Escape, background inert, link closes the menu. NVDA spot check. | Not executed |
| A11Y-04/05 | Screen reader announces "opens in new tab" and card context. Hero pause button stops the marquee lights. Heading outline is correct (axe / HeadingsMap). | Not executed |
| LEG guard | A temporary `legalStatus: draft` on `privacy.mdx` with `CONTEXT=production npm run build` fails. Without `CONTEXT` it builds. A `«OWNER:` string in a YAML field fails the build. | Not executed |
| CI | The workflow runs green on the PR | Not executed |

## Consent and legal scenarios (spec §17)

| # | Scenario | Status |
|---|---|---|
| 1–11 | First visit, reject, accept, partial, change, withdraw, refresh, navigate, expiry, corrupted record | **Not applicable.** No consent manager exists, because none is required (see COOKIE_INVENTORY). Re-test if one is added. |
| 12 | Global Privacy Control | Not applicable (nothing to opt out of first-party). Not executed. |
| 13–15 | Mobile, keyboard and screen-reader use of the consent UI | Not applicable |
| 16 | Legal page navigation (/privacy/, /terms/ from the footer) | **Not executed.** Manual check on preview. |
| 17 | Forms: contact and rental submission, success page | **Not executed.** Manual check on preview (Netlify Forms only works when deployed). |
| 18 | Third-party embeds: capture network requests on `/`, `/tickets/`, `/contact/` with an empty cache | **The owner checked on 2026-12-07** (site and Ludus ticketing page): no GA or Meta Pixel; Google Fonts only. A full empty-cache capture on a deploy preview is still recommended before launch. |
| 19 | SSR / hydration | Not applicable (static output) |
| 20 | Production build behaviour | **Not executed.** Requires a deploy. |

## Accessibility testing still needed

- Automated: axe or Lighthouse on the key templates (home, shows list and detail, tickets, contact, rentals, donate, privacy).
- Manual:
  - keyboard-only pass of the nav (dropdown Escape, mobile menu), footer focus visibility, lightbox, and AddToCalendar;
  - a screen-reader spot check (NVDA or VoiceOver);
  - 200% zoom and 320px reflow.
- The Ludus widgets and the OSM iframe are third-party; test them and report problems to the vendors.

## Production-only verification

- Netlify dashboard: Forms notifications and retention, Analytics on or off, HTTPS and HSTS on the custom domain, team members.
- Ludus: GA and pixel settings, newsletter opt-in wording, form 21792 fields, receipts, renewal reminders.
- GitHub: repo visibility, OAuth app ownership and authorized users.
