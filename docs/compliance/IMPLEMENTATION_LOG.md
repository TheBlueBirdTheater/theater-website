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
