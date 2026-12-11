# Remediation Plan

Prepared 2026-12-07, based on [AUDIT_REPORT.md](AUDIT_REPORT.md).
- **Who does what:** agents edit files. The operator runs every `npm`/`npx`/`astro`/`curl` command in WSL.
- **Status:** nothing in this plan is verified until it has been executed and recorded in [TEST_RESULTS.md](TEST_RESULTS.md).

## 1. Decisions and answers received (2026-12-07, developer answering for OPTP)

| Topic | Answer | Effect |
|---|---|---|
| Production domain | `optp.org` eventually; it stays on `bluebirdtheater.netlify.app` for possibly years | Robots and sitemap read `SITE_URL` dynamically. HSTS, CMS `base_url` and OAuth stay on netlify.app until cutover (PR-14). |
| 501(c)(3) | OPTP is a 501(c)(3). No public proof needed. Secondary source (ProPublica): EIN **57-0779352**, IRS ruling Oct 1984, files Form 990-EZ (FY2025 filed 2026-10-20) | Claims may stay. Confirm once by hand in IRS TEOS (https://apps.irs.gov/app/eos/). Use "deductible to the extent allowed by law". |
| SC charity registration | **Registered**, SC SOS Public Id P5560 (primary source: https://search.scsos.com/charities). FY ends 12/31. 2025 revenue $55,360. Next report due **05/15/2027**. SOS lists 1141 Russell St. as the address on file. | LEG-03 resolved except for point-of-solicitation disclosure wording (counsel L4). Owner to confirm the address on file. |
| GA4 / pixel in Ludus | **None.** The owner checked on 2026-12-07: Google Fonts only. | CON-01 goes to Branch A (no banner) |
| Tracking strategy if GA fires in Ludus widgets | **Full consent banner** (privacy-first opt-in) | Branch B: consent manager gating Ludus widgets (section 3) |
| Minors on the audition form | Parents or guardians submit | PRV-01: add a parent/guardian notice next to the links |
| Junior OPTP photo releases | None yet; families are friends. **Collect releases, keep the photo meanwhile** (owner-accepted interim risk) | Draft a media-release form. Record the accepted risk. |
| *Frozen* art | It is from the MTI pack; **add credits** | `artworkCredit` field; owner supplies the MTI credit wording |
| Sing-along poster | AI-generated; owner has a version without the castle and will swap it later | IP-02 open, owner. Counsel to review the use of the song title (L6). |
| Sing-along time | **7:00 PM** (data correct; poster wrong) | Replacement poster must say 7:00 PM |
| Privacy contact | Create a role mailbox (Gmail until the domain moves) | INF-02. New `privacyEmail` field falls back to `email`. |
| Repo visibility | **Public** (for development) | SEC-04 scope = `public_repo,read:user`. **The minors' photo and its EXIF data are publicly visible in git history.** Consider making the repo private before launch. |
| Form retention | 12 months after resolved | Goes in the privacy policy and maintenance checklist |
| Refund policy | Depends on the show; at minimum a refund if OPTP cancels a performance | Terms draft: "refund if OPTP cancels; other refunds per show as stated at purchase" (counsel L2) |
| Venue accessibility | Wheelchair-accessible seating **at the back of the house**; no other confirmed features | Accessibility statement lists only this, plus "contact us to arrange" |
| Patron/sponsor benefits | Recognition **plus tickets to all OPTP season shows** | **Quid pro quo**: state the FMV of the season tickets; deductible amount = gift − FMV (IRS) |
| Recurring gifts | Ludus docs confirm a reminder **7 days before renewal** and a cancel/update link in every confirmation | `donate.yaml:42` copy accurate (may add "7 days") |
| "100% Volunteer-Run" | Mostly volunteers, not confirmed 100% | Reword to "Volunteer-Run" unless the board confirms |
| Developer agreement | None. Proposed: West Dev Pro is the sole technical/emergency contact at an hourly rate; OPTP maintains content | CLIENT_HANDOFF updated; written agreement recommended |
| "Since 1981" | Credit OPTP, not the theatre | Content fix |
| "Largest community theater between Columbia and Charleston" | Soften | Content fix |
| Printable membership form | Exists; owner will provide | Add an optional `membershipFormUrl` field; show the link only when set |
| Rental terms | Separate signed agreement per rental | /rentals/ says "confirmed by a written rental agreement" |
| "U.S. Cultural Ambassador" | Verified; keep | — |
| Phase A | **Approved to start** (including O5 security headers, CSP report-only) | — |

## 2. Phases

| Phase | Items | Gate |
|---|---|---|
| **A: developer only (approved)** | SEC-01 verify and rotate; SEC-02 headers + CSP report-only; SEC-03; SEC-04; SEC-05; SEC-07; A11Y-01..05; PRV-03; legal-page metadata and placeholder guard (NEW-1); robots.txt; CI (TST-01); NEW-4, NEW-6, NEW-8 | — |
| **B: owner content (answers now mostly in hand)** | LEG-02 copy (tax and FMV wording), CPN-02 fixes, NEW-2/NEW-5 claims, PRV-01 notice, IP-02 credit, membership link, rentals agreement line, volunteer wording | Owner supplies the FMV figure and MTI credit text; the copy is mostly ready |
| **B2: CON-01** | Ludus GA check → Branch A (no banner; newsletter on its own page) or Branch B (consent manager) | Developer checks Ludus |
| **C: counsel** | LEG-01 privacy, LEG-04 terms, LEG-05 statement wording, L4 solicitation disclosure, L5 FMV wording, L6 sing-along naming, L7 minors and releases, L8 fee display, L10 agreement | Counsel review of the drafts |
| **D: ongoing** | Enforce CSP with generated hashes, domain cutover, maintenance | After A–C |

## 3. Per-finding approach (summary)

### Security
- **SEC-01:** the code change is done. Deploy, then run the cross-origin test. Rotate `OAUTH_GITHUB_CLIENT_SECRET`; consider "Revoke all user tokens" on the OAuth app.
- **SEC-02 / SEC-06:** add `[[headers]]` to `netlify.toml`:
  - nosniff; Referrer-Policy `strict-origin-when-cross-origin`; Permissions-Policy camera/mic/geo off (leave `payment` alone, in case Ludus checkout needs it); X-Frame-Options DENY;
  - **CSP-Report-Only** for the public site (Ludus and OSM allowed) and a separate one for `/admin/*`.
  - Watch for duplicate CSP headers on `/admin/` (NEW-9).
  - Phase D: a post-build `scripts/csp-headers.mjs` that hashes inline scripts and writes `dist/_headers`.
  - HSTS only after the domain cutover, if Netlify doesn't already send it.
- **SEC-03:** pin an exact `decap-cms@X.Y.Z` in `src/pages/admin.html` with `integrity="sha384-…" crossorigin="anonymous"`. The operator supplies the version and hash with:
  ```
  npm view decap-cms version
  curl -sL https://unpkg.com/decap-cms@X.Y.Z/dist/decap-cms.js | openssl dgst -sha384 -binary | openssl base64 -A
  ```
- **SEC-04:** `auth.mts` scope becomes `public_repo,read:user` (the repo is public). If the repo goes private, use `repo,read:user`.
- **SEC-05:** a shared `src/utils/json.ts` `serializeJsonForScript()`, the same escaping `Schema.astro` uses, applied in `AddToCalendar.astro`, `gallery.astro` and the Ludus widget config scripts.
- **SEC-07:** `.gitignore` gets `.env.*` and `!.env.example`.

### Accessibility
- **A11Y-01:** `app.css`: a light focus outline inside `.bg-primary` and `.bg-accent` sections, restored to the dark outline for light cards nested inside them.
- **A11Y-02:** new tokens:
  - `--color-secondary-ink: #3D6B94` (5.27:1);
  - fee note `/60` → `/70` (5.66:1);
  - past cards: grey out the image only, not the whole card;
  - `--color-line-input: #7A7062` for input borders (≥4:1).
- **A11Y-03:** `NavBar.astro`:
  - desktop dropdowns become a disclosure pattern: no `group-focus-within`, `aria-expanded` kept in sync, Escape closes, focus moving out closes, no `aria-haspopup`;
  - mobile menu: `<nav>` wrapper, `inert` on the background while open, Escape closes, the menu closes when a link is clicked.
- **A11Y-04:**
  - the AddToCalendar `<select>` gets a `<label>`;
  - required fields get a visible marker;
  - the hero marquee gets a pause toggle (CSS `animation-play-state`, plus stopping the three.js render loop). (Superseded 2026-12: the new MarqueeHero has no animation, so no toggle is needed.)
- **A11Y-05:**
  - /shows/ heading levels fixed;
  - detail-page section heads become `<h2>`;
  - "Read/Learn More" links get sr-only context;
  - new-tab links say "(opens in new tab)" to screen readers, with the label stored in `siteCopy`.

### Legal and privacy (implemented after approval)
- **Infrastructure (Phase A):**
  - legal-page frontmatter gets `effectiveDate`, `version` and `status`;
  - `LegalLayout` renders the effective date and version, and **throws on production builds unless `status: approved`**;
  - `PLACEHOLDER_PATTERN` also rejects `«OWNER|COUNSEL|DEVELOPER:` (NEW-1);
  - a CI grep fails if `«` appears in `dist/`.
- **LEG-01/04/05:** port the approved drafts into `privacy.mdx`, `terms.mdx` and a new `accessibility.mdx`. Contacts come from the `contact` collection (new optional `privacyEmail`). Add footer links.
- **PRV-02:**
  - a `formPrivacyNotice` field in siteCopy, shown above the form submit buttons and linking to /privacy/;
  - `/contact/thanks/` and `/rentals/thanks/` success pages.
- **LEG-02:** reword the claims in `donate.yaml` and `faqs/get-involved-nonprofit.yaml`. Add `fairMarketValue` to the Patron tier (owner supplies the season-ticket value) and a `taxNote`.
- **LEG-03:** an optional `solicitationDisclosure` field, shown once counsel approves the text.
- **PRV-01:** an optional `minorsFormNotice` field ("A parent or guardian must submit for anyone under 18"), shown next to the audition form links.
- **IP-01:**
  - draft a media-release form at `docs/compliance/drafts/media-release.DRAFT.md`;
  - collect the releases;
  - consider making the repo private, because the image is in public git history.
- **IP-02:** an `artworkCredit` field on shows and events, plus the MTI credit text. The sing-along poster is swapped by the owner.
- **IP-03:** a `/credits/` page built from THIRD_PARTY_NOTICES, `OFL.txt` copied into `public/fonts/`, and a footer link.
- **CPN-01:** decided after counsel's L8 answer: all-in price, or a stated fee amount. Stop using free-text `offers.price` in schema (NEW-4).
- **CPN-02 and NEW-2/NEW-5:** content edits per the decisions above. Move the hardcoded claims in `HistoryBanner.astro:15`, `Footer.astro` "EST. 1981" and `llms.txt.ts:51` into collections.
- **CON-01:**
  - **Branch A (GA off):** the newsletter widget moves to its own `/newsletter/` page. Ludus widgets use `document.write`, so they can't be injected after a click; navigating to a page that loads the widget works instead.
  - **Branch B (GA fires):** a lightweight first-party consent manager:
    - optional scripts are blocked until consent; Ludus widget pages show a "Load ticketing (sets Ludus/Google cookies)" consent gate that reloads the page with the widget enabled;
    - the banner offers Accept, Reject and Manage with equal weight;
    - a footer "Cookie settings" link;
    - GPC is honored; consent is versioned and expires.
  - Simplest alternative: turn GA off in Ludus.

### Infrastructure
- **INF-01:** `src/pages/robots.txt.ts` uses `SITE_URL`; delete `public/robots.txt`.
- **PRV-03:** limit `webmcp({ collections })` so `/admin` and noindex pages are excluded. Check by grepping the built manifest.
- **TST-01:** `.github/workflows/ci.yml` (Node 22, latest release; was 22.12.0 when this plan was written) runs `npm ci`, `astro check`, `build` and `node scripts/check-dist.mjs`. `check-dist.mjs` checks:
  - legal links;
  - the tracker host allowlist;
  - no `«` in the output;
  - no `/admin` in the webmcp manifest;
  - the robots sitemap host.

  Also fix the dangling workflow comment in `archive-seasons.mjs`.
- **NEW-6:** `ludusShowId` gets `.regex(/^\d+$/)`.
- **NEW-8:** RFC 5545 escaping of the `.ics` text fields.
- **NEW-10:** keep `local_backend: true`; document it as low risk.

## 4. Change sequence (local commits on branch `compliance/phase-a`, one commit per step; not pushed)

| # | Scope | Gate |
|---|---|---|
| 0 | SEC-01 callback fix + docs/compliance | done; operator verifies |
| 1 | SEC-03 (pin with placeholder until the operator supplies the version and hash), SEC-05, SEC-07, NEW-6, NEW-8 | operator: version and hash |
| 2 | SEC-02 headers + CSP report-only; SEC-04 scope | operator: `curl -sI`, Ludus checkout test |
| 3 | A11Y-01, A11Y-02 | operator: keyboard pass |
| 4 | A11Y-03 nav | operator: keyboard and screen reader |
| 5 | A11Y-04, A11Y-05 | operator: axe |
| 6 | Dynamic robots.txt, webmcp scope, offer schema (NEW-4) | operator: build + grep |
| 7 | Legal-page metadata and approval guard, « placeholder guard | operator: a draft-status production build must fail |
| 8 | CI workflow + `check-dist.mjs` | operator: a PR run |
| 9 | Owner-confirmed content fixes (Since 1981, Largest, Volunteer-Run, tax wording, minors notice, membership link field, rentals agreement line) | answers received; FMV value pending |
| 10 | CON-01 branch A or B | Ludus GA check |
| 11 | Publish the approved legal pages, footer links, form notices, credits | counsel |
| 12 | Donation FMV, artwork credits, pricing | owner + counsel |
| 13 | Enforce CSP | report-only data |
| 14 | optp.org cutover | board |

## 5. Launch-status path

- **BLOCKED → CONDITIONALLY READY:**
  - SEC-01 is deployed and verified, and the secret rotated;
  - tax and FMV wording is fixed;
  - the minors notice is live and releases are collected (or the photo is swapped);
  - the sing-along poster is replaced and the *Frozen* credit added;
  - the false analytics sentence is removed from the privacy page.
- **→ TECHNICALLY READY FOR FINAL LEGAL REVIEW:**
  - steps 1–8 are merged and verified;
  - CSP report-only has been triaged;
  - CI is green;
  - the accessibility manual pass is recorded;
  - the CON-01 branch is implemented;
  - step 11 is staged on a preview with no `«` markers.
- **Then:** counsel signs off, steps 11/12 are merged, and the audit is re-run.

## 6. New issues found while planning

| ID | Sev | Issue | Evidence |
|---|---|---|---|
| NEW-1 | High | The placeholder guard misses the `«OWNER:` markers, and `.mdx` legal pages are not schema-validated | `content.config.ts:65` |
| NEW-2 | High | The 501(c)(3) claim appears on every page (footer), in the press kit and in the terms | `siteCopy.yaml:5`; `pressKit.yaml:2,5` |
| NEW-3 | Medium | The Ludus embed domain must be whitelisted for previews and the future domain | ludus-docs embed-widget-domain-whitelisting |
| NEW-4 | Medium | `offers.price` carries free text, which is invalid structured data | `utils/schema.ts:93-95` |
| NEW-5 | Medium | Claims are hardcoded outside the collections | `HistoryBanner.astro:15`; `Footer.astro:96`; `llms.txt.ts:51` |
| NEW-6 | Low | `ludusShowId` accepts any string | `content.config.ts:194,456` |
| NEW-7 | Low | After Escape, the dropdown never visually closes | `NavBar.astro:93,131,288-291` |
| NEW-8 | Low | `.ics` text fields aren't escaped (RFC 5545) | `AddToCalendar.astro:154-166` |
| NEW-9 | Low | Header rules may stack two CSPs on `/admin/` | netlify.toml rule matching |
| NEW-10 | Info | `local_backend: true` is in the production CMS config | `config.yml:16` |
| NEW-11 | Info | The repo is public, so the minors' photo and its EXIF data stay in git history | answer above |
