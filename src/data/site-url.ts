// The site's public origin, used for canonical URLs, Open Graph tags, the sitemap and robots.txt.
//
// Deliberately NOT Netlify's `URL` variable: that is the Netlify site's *primary domain*, which
// is whatever custom domain was last attached in the Netlify UI. A stale domain there
// (optp.wesdevpro.com, which no longer resolves) silently broke every canonical, og:image and
// sitemap URL in production (audit SEO-01). The origin is now explicit:
//   - default: the live Netlify subdomain;
//   - at the optp.org cutover: set a `SITE_URL` environment variable in Netlify (production
//     context) to https://optp.org, or change the default below. See docs/DEPLOYING.md.
// scripts/check-dist.mjs imports this value and fails CI (not the Netlify build) if any canonical, og:url,
// og:image or sitemap URL in dist/ uses another host.
//
// Kept in its own module (no other imports) so both `astro.config.mjs` (evaluated before
// Astro's virtual modules like `astro:content` exist) and `src/data/venue.ts` (which does
// use `astro:content`) can share one definition instead of two independently-written copies.
export const SITE_URL = process.env.SITE_URL || 'https://bluebirdtheater.netlify.app';
