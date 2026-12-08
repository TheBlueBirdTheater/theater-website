# Implementation Log

## 2026-12-07: Audit phase, plus one pre-approved security fix

### Files changed

| File | Change | Reason | Reversible |
|---|---|---|---|
| `netlify/functions/callback.mts` | The OAuth token is now posted only to allowlisted origins (request origin, Netlify `URL`, optional `CMS_ALLOWED_ORIGINS`), not to any opener. Inline JSON escapes `<`. The message page has `lang` and `<title>`. The page exits if there is no `window.opener`. | SEC-01 (Critical) | Yes (git revert) |
| `docs/compliance/*` | Audit deliverables and unpublished drafts | Spec §19 | Yes |

### Decisions

- **Implementation scope.** At the owner's direction ("audit now, implement after review"), only SEC-01 was implemented. Everything else is waiting for approval.
- **Consent banner.** None added. The site's own code sets no consent-requiring tracking, and the US baseline doesn't require one at this scale (see [COOKIE_INVENTORY.md](COOKIE_INVENTORY.md)).
- **Legal drafts.** They live in `docs/compliance/drafts/`, which is outside `src/pages`, so they are **not built or published**. The live `/privacy/` and `/terms/` pages are unchanged.
- **The handshake ping** `'authorizing:github'` still goes to `'*'`. It carries no secret, and Decap's admin may run on an origin other than the popup's `base_url`.
- **Optional setting.** `CMS_ALLOWED_ORIGINS` (comma-separated origins) can be set in Netlify if the admin is served from a domain that is neither the function's origin nor Netlify's primary `URL`.

### Dependencies introduced

None.

### Outstanding limitations

- SEC-01 is **not deployed or tested** (see [TEST_RESULTS.md](TEST_RESULTS.md)).
- If the vulnerable callback was ever exploited, issued tokens stay valid until revoked. Consider rotating the OAuth app secret and reviewing GitHub authorizations.
- All other findings are open.

## 2026-12-07: Phase A (branch `compliance/phase-a`, not pushed or deployed)

The owner approved Phase A ("Yes, start Phase A"). Each step is one commit, and every step can be undone with `git revert <commit>`. **Nothing below has been built, tested or deployed yet.** See [TEST_RESULTS.md](TEST_RESULTS.md).

| Step | Commit | Findings | Change |
|---|---|---|---|
| 0 | b7180e2 | SEC-01 | OAuth token postMessage restricted to allowlisted origins. Audit deliverables added. |
| 1 | 7bf0d52 | SEC-02, SEC-03, SEC-05 | Decap pinned to 3.19.0 with SRI. Inline JSON goes through `serializeJsonForScript` (Schema, AddToCalendar, gallery, Ludus widgets). `.ics` text escaped per RFC 5545. `ludusShowId` limited to digits (schema and CMS). `.env.*` added to `.gitignore`. |
| 2 | a05c0a7 | SEC-04, SEC-06 | Baseline headers (nosniff, Referrer-Policy, Permissions-Policy, X-Frame-Options), a **report-only** CSP, and `no-store` + `noindex` on `/admin/*`. Default OAuth scope is `repo,read:user`, overridable with `OAUTH_GITHUB_SCOPE`. HSTS deferred to the domain cutover. |
| 3 | a6de0f7 | A11Y-01, A11Y-02 | Light focus ring on dark sections. New `secondary-ink` (5.27:1) and `line-input` (≥3:1) tokens. Muted cards dim only the image. Fee note opacity raised from /60 to /70. |
| 4 | b60d98d | A11Y-03 | Nav dropdowns follow the disclosure pattern (click or Enter pins, Escape closes, focus returns; a CSS-only fallback works without JS). The mobile menu is a labelled `<nav>` and makes the background `inert`. |
| 5 | 004da9c | A11Y-04, A11Y-05 | "Opens in new tab" text (from siteCopy). Card links get context. AddToCalendar select is labelled. Rental fields are marked "(optional)". Card and section heading levels corrected. Hero pause/play control (WCAG 2.2.2). |
| 6 | 161598d | INF-01, INF-02, SEO | `robots.txt` generated from `SITE_URL`. The WebMCP manifest is limited to public sections (no `/admin`). `offers.price` is emitted only when it is numeric. |
| 7 | 39541ff | LEG (NEW-1, NEW-2) | Legal pages support `effectiveDate`, `version` and `legalStatus`. A `draft` status fails Netlify **production** builds, and `approved` requires a date and version. `rejectPlaceholders` also rejects `«OWNER:` / `«COUNSEL:` / `«DEVELOPER:`. |
| 8 | (this commit) | TST-01 | `.github/workflows/ci.yml` runs `npm ci`, `astro check`, build and `scripts/check-dist.mjs`. That script checks internal links, third-party script and iframe hosts, draft markers, the WebMCP manifest and the robots sitemap. Fixed a stale comment in `archive-seasons.mjs`, which referenced a workflow that doesn't exist. |

### New environment variables (all optional)

| Variable | Purpose |
|---|---|
| `CMS_ALLOWED_ORIGINS` | Extra origins allowed to receive the CMS token (comma-separated) |
| `OAUTH_GITHUB_SCOPE` | Overrides the OAuth scope. Use `public_repo,read:user` while the repo is public. |

### Dependencies introduced

None. CI uses the `actions/checkout@v4` and `actions/setup-node@v4` GitHub actions.

### Still open after Phase A

- **B:** content and claim fixes.
- **CON-01:** the owner confirmed no GA or pixel (2026-12-07), so it goes to Branch A: disclosure in the privacy policy, and moving the newsletter widget to its own page. No consent banner.
- **C:** publishing the legal pages after counsel review.
- **D:** domain cutover (HSTS, enforcing the CSP).

See [REMEDIATION_PLAN.md](REMEDIATION_PLAN.md).

## 2026-12-07: Phase B, owner-answered content (branch `compliance/phase-b`, not pushed or deployed)

Only items the owner has already decided are included. Items that need counsel (FMV figure, solicitation disclosure, legal pages) or owner-supplied text (the MTI credit, the membership PDF) get **fields only**, which stay hidden until filled in.

| Finding | Change |
|---|---|
| CPN-02 / NEW-5 | "Since 1981" now credits OPTP (hero eyebrow and description, footer tagline, footer "EST." label). The history banner no longer says "largest community theater between Columbia and Charleston"; it reads "Community theater at the heart of Orangeburg". The banner and footer labels moved into `siteCopy`. "secure checkout" now reads "checkout on Ludus, our ticketing provider" (FAQ, llms.txt). |
| Volunteer wording | "all-volunteer" becomes "volunteer-run" (donate, FAQ, history, press kit, branding skill). The "100% Volunteer-Run" stat is replaced with "50+ Junior OPTP Productions", taken from the press-kit fact sheet. |
| LEG-02 | The tax wording becomes "tax-deductible to the extent allowed by law", with the general quid-pro-quo sentence (only the amount above the fair market value of tickets or benefits received is deductible). **The FMV dollar figure for Patron season tickets is still needed** (counsel L5). |
| PRV-01 | `extras.juniorOptp.parentNotice` is shown under the Junior OPTP sign-up button. |
| IP-01 | `drafts/media-release.DRAFT.md`, unpublished and for counsel review. |
| IP-02 | Optional `artworkCredit` on shows and events, shown as a caption under the poster. **The MTI credit text is still needed.** |
| Membership | Optional `getInvolved.membershipFormUrl`. The link appears on /volunteer/ once the owner adds the PDF. |
| Rentals | `rentals.agreementNote`: "Every rental is confirmed by a separate written rental agreement." `additionalNeedsNote` is now also editable in the CMS (it was missing). |
| CON-01 Branch A | The Ludus newsletter widget moved from the homepage to a new `/newsletter/` page. The homepage section now links there, so Ludus and Google Fonts aren't contacted on the homepage. |

Not changed: the *Frozen* key art and the sing-along poster (the owner is swapping them), the "U.S. Cultural Ambassador" claim (verified), and the recurring-gift reminder copy (confirmed in the Ludus docs).
