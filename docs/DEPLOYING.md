# Deploying

This site is a static Astro build, deployed on [Netlify](https://netlify.com), configured entirely
by `netlify.toml` at the repo root. There's no separate deploy script to run by hand — Netlify
builds and deploys automatically.

## How a deploy happens

Netlify watches the repo. On a push, it runs the build defined in `netlify.toml`:

```toml
[build]
  command = "npm run build"
  publish = "dist"
```

`npm run build` runs `astro build`, which generates the whole site as static files into `dist/`;
Netlify publishes that folder. The Node version is set in `netlify.toml` (`NODE_VERSION = "22"`, the
latest 22.x, same as CI). astro 7.4 needs Node 22.23.4 or newer, so never pin an older exact
version there: Netlify builds would fail while CI stays green, and the live site would silently
stop updating (this happened from 2026-12-07 until the fix on `feat/marquee-hero`; audit OPS-01).

Netlify's normal preview-deploy behavior applies here too: pushes to branches other than the
production branch get their own preview URL, separate from the live site, so a change can be
reviewed before it reaches visitors.

## Decap CMS's login (Netlify Functions)

Editing content through `/admin` (see [docs/CONTENT_EDITING.md](CONTENT_EDITING.md)) needs to
authenticate against GitHub. That auth flow runs through small serverless functions in
`netlify/functions/`, pointed at by two redirects in `netlify.toml`:

```toml
[[redirects]]
  from = "/auth"
  to = "/.netlify/functions/auth"
  status = 200

[[redirects]]
  from = "/callback"
  to = "/.netlify/functions/callback"
  status = 200
```

These give Decap's OAuth flow short, stable URLs instead of the raw `/.netlify/functions/*` paths.
You don't need to touch these to edit content — they're just plumbing that makes `/admin` work.

## Redirects, generally

`netlify.toml` can also hold ordinary redirects, unrelated to Decap. For example:

```toml
[[redirects]]
  from = "/faq"
  to = "/contact/"
  status = 301
```

This one exists because the FAQ page was merged into `/contact/` — anyone with the old `/faq/`
link (or a search-engine result pointing at it) still lands somewhere real. If you rename or merge
a page, add a redirect like this rather than letting the old URL 404.

## Where the site's own URL comes from

Canonical URLs, Open Graph tags, the sitemap and `robots.txt` all use one constant, `SITE_URL` in
`src/data/site-url.ts` (shared by `astro.config.mjs` and `src/data/venue.ts`). It is
`https://bluebirdtheater.netlify.app` unless a `SITE_URL` environment variable is set.

It deliberately does **not** use Netlify's built-in `URL` variable. That variable is whatever custom
domain is marked primary in Netlify's domain settings, and a stale entry there (`optp.wesdevpro.com`,
which no longer resolves) once pointed every canonical, share image and sitemap link at a dead host
(audit SEO-01). `node scripts/check-dist.mjs` fails **CI** (GitHub Actions, on pull requests and
pushes to `main`) if any of those URLs uses a host other than `SITE_URL`. Netlify's own build does
not run it, so CI checks the default host only: after changing `SITE_URL` in Netlify, check the
live page source as described below.

The CMS sign-in (`netlify/functions/callback.mts`) uses the same `SITE_URL` variable to decide which
site may receive an editor's GitHub token, and also ignores Netlify's `URL` for the same reason.

**At the optp.org cutover:** set `SITE_URL=https://optp.org` in Netlify (Site configuration →
Environment variables, production context only, with both the **Builds** and **Functions** scopes so
that editors can sign in to `/admin` on optp.org), redeploy, then check the page source of the home
page for `rel="canonical"`. Deploy previews keep using the default and are `noindex` anyway.

## WebMCP

The site is integrated with [`astro-webmcp`](https://github.com/fabricioctelles/astro-webmcp)
(`astro.config.mjs`), which exposes the site's public content — page titles, descriptions, and
navigation — to AI agents in browsers that support the
[WebMCP](https://developer.chrome.com/docs/ai/webmcp) standard (currently Chrome 149+ behind a flag
or an Origin Trial). It needs no configuration to work: the manifest it generates at build time
contains nothing beyond what `sitemap.xml` already exposes to any crawler.

Production activation (so real visitors on Chrome get it without flipping a flag) requires
registering an [Origin Trial token](https://developer.chrome.com/origintrials/#/register_trial/4163014905550602241)
for the live domain and setting it as a `WEBMCP_ORIGIN_TRIAL_TOKEN` environment variable in
Netlify — `BaseLayout.astro` only emits the origin-trial `<meta>` tag when that variable is set, so
this is skipped for now while the production domain (see above) is still unconfirmed. Once a real
domain is live, register a token for it and add the env var; tokens are origin-bound and expire
every 6-12 weeks, so plan to renew it.

Note: `astro-webmcp` does **not** generate an `llms.txt` file — that's a separate, unrelated
convention ([llmstxt.org](https://llmstxt.org)) for summarizing a site for LLM chat clients. This
site has its own `/llms.txt` route (`src/pages/llms.txt.ts`), built directly from content
collections so it can't drift from the real page list and show/event schedule.

## Ludus

Ticketing, donations and the audition-interest form run on the OPTP Ludus account
(`optp.ludus.com`, set in `src/data/ludus-subdomain.ts`). The `ludusFallbackUrl`,
`ludusAuditionInterestFormUrl` and `donationPlatformUrl` content fields must point at that host —
the build fails otherwise.

- **Whitelist every production domain.** In Ludus, go to More → Embed Widget and add each domain
  the site is served from (the custom domain and any `*.netlify.app` URL). The ticket widget and
  the newsletter subscribe widget fail silently on a domain that isn't whitelisted.
- **Keep the Embed Widget premium feature on.** Turning it off breaks both widgets.
- **Google Analytics.** In Ludus, go to Settings → Advanced → Google Analytics and enter the same
  GA4 property the site uses. Ludus then sends Viewed Event, Add To Cart and Purchase events.
- **Website referral code.** For every new event, go to Events → More → Share → New Referral Code
  and create a code named `website`. Sales made through it show as "Ref Code" in the Orders/Tickets
  report. (Site links don't append the code yet — see the open items for the referral link format.)
