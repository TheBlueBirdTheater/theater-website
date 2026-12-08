# Compliance Maintenance Checklist

## Monthly
- [ ] Check the Netlify Forms inbox: delete resolved submissions older than the retention period the owner chooses.
- [ ] Review dependency updates and advisories (operator runs `npm outdated`, `npm audit` in WSL).
- [ ] Spot-check that new CMS content has alt text, no minors' full names next to photos, and no unlicensed images.

## Quarterly
- [ ] Review access on Netlify, GitHub (including OAuth app authorizations), Ludus and Gmail, and remove former volunteers.
- [ ] Re-check the tracking inventory: is GA or a pixel set in Ludus? Any new embeds?
- [ ] Re-verify the legal references in [LEGAL_REQUIREMENTS.md](LEGAL_REQUIREMENTS.md) for changes. Watch the SC privacy bills, NetChoice v. Wilson, and Delaware HB 380.

## Annually
- [ ] SC charity registration renewal or exemption notice (§33-56).
- [ ] Review the privacy policy, terms and accessibility statement, and bump the effective dates when text changes.
- [ ] Accessibility audit of the key templates (automated plus a manual keyboard and screen-reader pass).
- [ ] Domain and hosting renewals in OPTP's name.
- [ ] Test a restore: rebuild the site from git and confirm content is intact.

## Re-run the full audit when
- the site launches on its production domain;
- analytics, advertising or pixels are added (in the site **or** in Ludus);
- a third-party integration changes (a new ticketing, donation or newsletter platform);
- forms collect new data, or file uploads, accounts or subscriptions are introduced;
- OPTP takes payments directly;
- it begins targeting new geographic markets (out of state, or international);
- privacy practices, ownership or business details change;
- laws change (see the quarterly check).

## Recommended automated checks (aids, not guarantees)
- **CI on pull requests:** `npm run build` plus `npx astro check`.
- **Legal-link check:** the built footer contains `/privacy/` and `/terms/` (and `/accessibility/` once added), and each target exists in `dist/`.
- **Tracker allowlist:** grep `dist/**/*.html` for `<script src>` and `<iframe src>` hosts. Fail if a host isn't on the allowlist (`optp.ludus.com`, `www.openstreetmap.org`, self). That catches unregistered providers.
- **Placeholder guard:** already enforced by `rejectPlaceholders()` in `src/content.config.ts`. Extend it to legal-page frontmatter once the drafts are adopted.
