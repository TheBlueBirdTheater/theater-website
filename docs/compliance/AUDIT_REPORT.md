# Website Legal Compliance, Privacy & Risk Audit

| | |
|---|---|
| Site | Blue Bird Theatre / Orangeburg Part-Time Players (OPTP) |
| Repository | `theater-website`, Astro 7 static output on Netlify, with Decap CMS |
| Audit date | 2026-12-07 |
| Mode | AUDIT_THEN_IMPLEMENT. The audit is complete. Implementation is limited to one pre-approved security fix (SEC-01); everything else waits for owner review. |
| Prepared by | AI-assisted audit (Claude Code) for the website developer. **This is not legal advice and does not certify compliance.** Items marked ⚖️ need review by qualified counsel. |
| Launch status | **BLOCKED** (see §6) |

## 1. Executive summary

This is a small, low-data static site. It collects personal data only through two Netlify Forms (contact and rental inquiry). Tickets, donations, the newsletter and audition sign-ups go through **Ludus**, a third-party platform. The site's own code has **no analytics, advertising pixels or browser storage**.

The largest risks are not tracking. They are:

1. **A security flaw in the CMS login.** It allowed theft of an editor's GitHub token and with it control of the website. Fixed in code; **not yet deployed or verified.**
2. **Inaccurate or incomplete public claims.** The privacy policy does not describe what the site actually does. "Every gift is tax-deductible" and 501(c)(3) claims are unverified. Image rights (Disney key art, a photo of minors) are undocumented.
3. **Missing baseline hardening.** No HTTP security headers are set, and the CMS loads from a CDN with a floating version.
4. **Owner facts needed for compliance.** Charitable-solicitation registration status for South Carolina, and how minors' data is handled in Ludus audition forms.

No state comprehensive privacy law appears to reach OPTP at its likely size (see [LEGAL_REQUIREMENTS.md](LEGAL_REQUIREMENTS.md)). Under the US baseline, a cookie-consent banner is **not currently required**. The owner confirmed on 2026-12-07 that no Google Analytics or Meta Pixel is configured in Ludus, so no banner is needed. CON-01 is now about disclosure only.

## 2. Overall risk assessment

| Area | Risk | Notes |
|---|---|---|
| Security / data protection | **High** until SEC-01 is deployed and SEC-02/03 are addressed | No personal-data store on site; the main risk is CMS/repo takeover |
| Privacy disclosures | **High** | Policy is boilerplate and inaccurate (LEG-01) |
| Charitable solicitation / tax claims | **High** ⚖️ | Unverified 501(c)(3) and tax-deductibility claims, unknown SC registration |
| Intellectual property / publicity | **High** ⚖️ | Disney key art, AI-like poster, photo of minors, no release records |
| Accessibility (ADA Title III exposure) | **Medium** | Good foundations; focus-visibility and contrast failures |
| Cookies / tracking | **Low–Medium** | No first-party tracking; third-party Ludus and OpenStreetMap loads need disclosure |
| Consumer protection | **Medium** | Fee display "plus Ludus service fees" (FTC fee rule) ⚖️; a few unverified claims |

## 3. Findings

Severity follows the toolkit scale (Critical / High / Medium / Low / Info).

**How each finding was checked:**
- "Confirmed" means it was seen in code.
- "Suspected" means it was inferred and needs runtime or owner verification.
- No runtime or browser testing has been executed yet (see [TEST_RESULTS.md](TEST_RESULTS.md)).

### 3.1 Summary table

| ID | Sev | Category | Finding | Evidence | Status | ⚖️ |
|---|---|---|---|---|---|---|
| SEC-01 | **Critical** | Security | Decap OAuth callback posted the GitHub token (`repo,user` scope) to any opener origin | `netlify/functions/callback.mts` (pre-fix L16, L20) | **Implemented, not verified** | – |
| SEC-02 | High | Security | No HTTP security headers (CSP, HSTS, frame-ancestors, Referrer-Policy, Permissions-Policy, nosniff) | `netlify.toml` (no `[[headers]]`), no `public/_headers` | Open | – |
| SEC-03 | High | Security | Decap CMS loaded from `unpkg.com/decap-cms@^3.1.2` with no SRI and a floating version, on the page that holds the token | `src/pages/admin.html:11` | Open | – |
| LEG-01 | High | Privacy docs | Privacy policy is boilerplate and inaccurate. It omits Netlify Forms (rental form), Ludus embeds, OpenStreetMap, minors, retention, rights and effective date. It implies analytics that do not exist. Its "do not sell" claim is unverified. | `src/pages/privacy.mdx:20-50` | Draft prepared, not published | ⚖️ |
| LEG-02 | High | Charitable / tax claims | "501(c)(3)" and "Every gift is tax-deductible" are stated without verification. Patron and sponsor tiers include benefits (quid pro quo). | `src/content/donate/donate.yaml:7,8-35`; `faqs/get-involved-nonprofit.yaml:2` | Open, owner | ⚖️ |
| LEG-03 | High | Charitable solicitation | Donate page solicits online. SC Secretary of State registration or exemption status is unknown (S.C. Code §33-56). | `src/pages/donate.astro` | Open, owner | ⚖️ |
| PRV-01 | High | Minors | One Ludus audition-interest form (form 21792) serves both adult and Junior OPTP (ages 6–18). No parent/guardian gating is visible; the form's fields are unknown. | `siteSettings.yaml:2`; `auditions.astro:66,77`; `extras.yaml:7` | Open, owner | ⚖️ |
| IP-01 | High | Publicity / minors | Stage photo of about 15 identifiable minors, with no recorded release or credit | `src/assets/images/junior/junior-optp.jpg` (junior-optp.astro, JuniorOptpBanner) | Open, owner | ⚖️ |
| IP-02 | High | Copyright / trademark | Official Disney *Frozen* Broadway key art without the licensor credit line. Event poster appears AI-generated with Disney-like imagery. | `src/assets/images/shows/frozen-broadway-cover.png`; `src/assets/images/events/once-upon-a-singalong-hmgv.png` | Open, owner | ⚖️ |
| A11Y-01 | High | Accessibility | Focus outline uses the primary colour, so it is invisible (1:1) on navy sections, including every footer link (WCAG 2.4.7) | `src/styles/app.css:103-112`; `Footer.astro:26` | Open | – |
| CON-01 | Medium | Tracking | Ludus `widget_subscribe.js` loads on the homepage and `widget.js` on /tickets/ at page load. DEPLOYING.md tells staff to configure GA4 in Ludus, so GA may fire inside the widgets (suspected). The OpenStreetMap iframe loads lazily on 4 page types. None of this is disclosed. | `LudusSubscribeWidget.astro:36`; `LudusWidget.astro`; `VenueMap.astro:29-35`; `docs/DEPLOYING.md:106` | **Partly resolved (2026-12-07).** The owner confirmed no GA or Meta Pixel; the only Google requests are Ludus's Google Fonts. Still to do: disclosure in the privacy policy, and Branch A (move the newsletter widget to its own page). | – |
| SEC-04 | Medium | Security | OAuth scope `repo,user` is broader than Decap needs | `netlify/functions/auth.mts:15` | Open | – |
| SEC-05 | Medium | Security | `set:html` JSON in `<script>` without escaping `<`, so a CMS editor (or a stolen editor account) can inject script | `AddToCalendar.astro:144`; `gallery.astro:80` (safe pattern exists in `Schema.astro:10-13`) | Open | – |
| SEC-06 | Medium | Security | No CSP-compatible structure: inline scripts from astro-webmcp, Ludus config and BaseLayout | `BaseLayout.astro:23-32` | Open (CSP report-only first) | – |
| LEG-04 | Medium | Terms | Terms lack effective date, governing law/venue, changes clause and copyright/infringement contact. Liability disclaimer unreviewed. No OPTP ticket refund/cancellation policy. | `src/pages/terms.mdx` | Draft prepared, not published | ⚖️ |
| LEG-05 | Medium | Accessibility statement | No accessibility statement or feedback route (only a venue paragraph) | `visit.astro:60-65` | Draft prepared, not published | – |
| CPN-01 | Medium | Consumer protection | Prices shown as base price "plus Ludus service fees". The FTC live-event fee rule (16 CFR 464) requires all-in pricing; its coverage of a nonprofit is unverified. Schema `offers.price` uses the base price. | `siteCopy.yaml:10`; `tickets.astro:95,130`; `utils/schema.ts:88-96` | Open | ⚖️ |
| PRV-02 | Medium | Forms | Contact and rental forms have no collection notice or privacy link at the point of collection, and no custom success page | `contact.astro:61-107`; `rentals.astro:94-240` | Open | – |
| IP-03 | Medium | Licensing | FontAwesome Free icons (CC BY 4.0) have no attribution. Fraunces/Inter (OFL 1.1) have no licence notice. Logo and photo authorship is undocumented. | `public/fonts/README.md`; `src/utils/icon.ts` | Notices drafted ([THIRD_PARTY_NOTICES.md](THIRD_PARTY_NOTICES.md)) | – |
| A11Y-02 | Medium | Accessibility | Contrast failures: secondary badge 2.76:1, ticket-fee note 4.16:1, muted past cards about 2.5:1, form field borders 1.28:1 (1.4.3 / 1.4.11) | `ShowCard.astro:50,45`; `shows/[slug].astro:156`; `contact.astro:81` | Open | – |
| A11Y-03 | Medium | Accessibility | Desktop dropdown: Escape doesn't close it while focus is inside, and `aria-expanded` is wrong on hover/focus-open. Mobile overlay has no Escape, no focus containment and no nav landmark (2.4.11). | `NavBar.astro:80-131,177-259,282-292` | Open | – |
| A11Y-04 | Medium | Accessibility | AddToCalendar `<select>` has no label (4.1.2). Required fields not indicated (3.3.2). Endless marquee motion has no pause control (2.2.2; reduced-motion is respected). | `AddToCalendar.astro:132-134`; `rentals.astro:107-236`; `HomeHero.astro:56-78` | Open (marquee motion: resolved 2026-12, the new hero has no animation) | – |
| PRV-03 | Low | Privacy / config | astro-webmcp manifest probably lists all built pages, including noindex pages and /admin (suspected) | `node_modules/astro-webmcp/dist/index.js:91-108` | Open, verify on build | – |
| TST-01 | Low | Maintainability | No tests, lint or CI. `scripts/archive-seasons.mjs` refers to a workflow that doesn't exist. | `package.json`; `.github/` | Open | – |
| A11Y-05 | Low | Accessibility | Heading skips (h1 → h3 on /shows/; styled `<p>` section heads on detail pages); vague "Read More"/"Learn More"; new-tab links not announced | see [TEST_RESULTS.md](TEST_RESULTS.md) | Open | – |
| CPN-02 | Low | Accuracy | "since 1981" attributed to the theatre (1981 is OPTP's founding; the theatre reopened in 1998). Event poster says 6:00 PM, data says 19:00. "U.S. Cultural Ambassador" claim is unverified. "secure checkout" is a claim about Ludus. Recurring-gift reminder promise depends on Ludus. | `siteCopy.yaml:3`; `events/a-dream-is-a-wish-your-heart-makes.yaml:6-8`; `shows/let-it-be-art.yaml:2`; `faqs/tickets-buy.yaml:2`; `donate.yaml:42` | Open, owner | – |
| SEC-07 | Low | Repo hygiene | `.gitignore` misses `.env.local` / `.env.*` | `.gitignore` | Open | – |
| INF-01 | Info | Config | Production domain unconfirmed: `optp.org` in robots.txt and site-url.ts, `bluebirdtheater.netlify.app` in CMS config | `public/robots.txt:4`; `public/admin/config.yml:8` | Owner | – |
| INF-02 | Info | Privacy | Public contact and privacy contact is a personal-style Gmail address | `contact.yaml:2` | Owner | – |

### 3.2 Detail: Critical and High findings

**SEC-01: OAuth token sent to any opener (Critical).**
- **Impact.** A malicious page could open `/auth` in a popup. For an editor who had already authorized the OAuth app, GitHub redirects silently. The page could then answer the handshake and receive a GitHub token with `repo,user` scope: write access to the site repo and every other repo that editor can reach. Possible outcomes: defacement, a malicious-script supply chain to every visitor, and breach-notification exposure for the agency and the organization.
- **Remediation (done in code).** The callback now sends the token only to an allowlist: its own origin, Netlify's `URL`, and optional `CMS_ALLOWED_ORIGINS`. It also escapes `<` in inline JSON and adds `lang` and `title`.
- **Verification required.**
  1. Deploy a preview.
  2. Log in to /admin successfully.
  3. From a different origin, open `https://<site>/auth` via `window.open` and confirm no token message is received.
- **Also recommended:**
  - Revoke and re-issue the OAuth app secret, and review GitHub OAuth authorizations, if exploitation can't be ruled out.
  - Reduce scope (SEC-04).

**SEC-02: Missing security headers (High).**
- **Remediation.** Add a `[[headers]]` block to `netlify.toml`, gated on approval because it can affect the Ludus widgets:
  - `X-Content-Type-Options: nosniff`
  - `Referrer-Policy: strict-origin-when-cross-origin`
  - `Permissions-Policy: camera=(), microphone=(), geolocation=()`
  - `X-Frame-Options: DENY` or `frame-ancestors 'none'`, at minimum on `/admin/*`
  - `Strict-Transport-Security: max-age=31536000` (after HTTPS on the final domain is confirmed)
  - A **Content-Security-Policy-Report-Only** policy first, covering `optp.ludus.com`, `*.openstreetmap.org`, `unpkg.com` (admin only) and inline-script hashes.
- **Verify** with `curl -I` against a deploy preview and by exercising the ticket, newsletter and map pages.

**SEC-03: Unpinned CMS script (High).**
- **Remediation.** Pin an exact version (for example `decap-cms@3.x.y`) and add `integrity` + `crossorigin="anonymous"`. Alternatively, self-host the bundle.

**LEG-01: Inaccurate privacy policy (High) ⚖️.**
- A replacement draft is in [drafts/privacy-policy.DRAFT.md](drafts/privacy-policy.DRAFT.md). It is **not published**. Blockers are listed in [LEGAL_REVIEW.md](LEGAL_REVIEW.md).
- Until approval, the live page stays as-is (already marked TODO). The owner may want to remove the analytics sentence (L37-39) sooner, because it is inaccurate.

**LEG-02 / LEG-03: Charitable claims and registration (High) ⚖️.**
- **Verify first:**
  - 501(c)(3) status in IRS Tax Exempt Organization Search;
  - SC Secretary of State registration or the annual exemption notice. §33-56-50 exemption thresholds: $25,000 with IRS letter, or $10,000.
- **Then revise copy** to "contributions are tax-deductible to the extent allowed by law". Add good-faith fair-market-value statements for benefit tiers over $75, and confirm Ludus sends compliant receipts for gifts of $250 or more.

**PRV-01 / IP-01: Minors (High) ⚖️.**
- Confirm what Ludus form 21792 collects, and require that a parent or guardian (18+) submits for anyone under 18.
- Hold signed media releases before publishing identifiable minors, or replace the image.
- COPPA likely does not apply to a bona fide charity (FTC COPPA FAQ A.5), but parent-gating is the recommended practice either way.

**IP-02: Licensor and AI imagery (High) ⚖️.**
- Use only the MTI-provided *Frozen* artwork, with the required credit and licence lines, per the production licence. Otherwise remove it.
- Confirm the origin of the sing-along poster. Avoid Disney-identifiable imagery unless licensed.

**A11Y-01: Invisible focus (High).**
- Use a contrasting focus colour on dark sections. For example, `outline-color: var(--color-base-100)` inside `.bg-primary` / `.bg-accent` contexts, or a dual-ring `box-shadow`.
- Verify by tabbing through the footer.

## 4. Cookie and tracking determination

See [COOKIE_INVENTORY.md](COOKIE_INVENTORY.md).
- **First-party tracking: none.** The only cookie is `oauth_state`, which is strictly necessary and set for editors only.
- Under the US baseline, at OPTP's scale, **no consent banner is legally required today**. None was added, per the spec rule "do not introduce an unnecessary banner".
- This changes if:
  - (a) GA4 or a Meta Pixel is confirmed to fire inside the Ludus widgets on site pages and the owner adopts the default privacy-first opt-in strategy;
  - (b) any analytics or ads are added; or
  - (c) the site targets EU/UK visitors.

## 5. Prioritized recommendations

1. **Now (developer):**
   - Deploy and verify SEC-01.
   - Rotate the OAuth secret if risk can't be excluded.
   - Pin and add SRI to Decap (SEC-03).
   - Add non-breaking security headers, with CSP in report-only mode (SEC-02).
   - Escape `set:html` JSON (SEC-05).
   - Fix focus visibility (A11Y-01).
2. **Owner facts:** answer the questionnaire in [BUSINESS_PROFILE.md](BUSINESS_PROFILE.md). This unblocks LEG-01–05, PRV-01, IP-01/02 and CON-01.
3. **Counsel:** review the drafts in `docs/compliance/drafts/` and the items in [LEGAL_REVIEW.md](LEGAL_REVIEW.md).
4. **Developer, after approval:**
   - Publish the approved legal pages with effective dates.
   - Add an `/accessibility` statement.
   - Add form collection notices.
   - Fix contrast and navigation issues.
   - Add footer links and credits.
   - Add a lightweight CI (build, `astro check`, legal-link and tracker-allowlist checks).
5. **Ongoing:** follow [MAINTENANCE_CHECKLIST.md](MAINTENANCE_CHECKLIST.md).

## 6. Launch status: **BLOCKED**

The site is blocked until these are resolved:
- SEC-01 is deployed and verified;
- the charitable/tax claims are verified or softened (LEG-02/03);
- minors' imagery and data handling are confirmed (PRV-01, IP-01);
- rights to the *Frozen* and sing-along artwork are confirmed (IP-02);
- the privacy policy is corrected (LEG-01).

Once those are done, the expected status is **CONDITIONALLY READY**, pending headers and accessibility fixes and final legal review.
