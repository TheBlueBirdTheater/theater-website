import type { APIRoute } from 'astro';
import { SITE_URL } from '@data/site-url';

/**
 * robots.txt generated from SITE_URL (Netlify `URL` at build time) so the Sitemap line always
 * points at the domain actually being served — the old static file hardcoded the not-yet-live
 * optp.org placeholder (audit INF-01).
 */
export const GET: APIRoute = () => {
  const sitemap = new URL('/sitemap-index.xml', SITE_URL).toString();
  const body = ['User-agent: *', 'Disallow: /admin', '', `Sitemap: ${sitemap}`, ''].join('\n');
  return new Response(body, { headers: { 'Content-Type': 'text/plain; charset=utf-8' } });
};
