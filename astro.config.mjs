// @ts-check
import { defineConfig } from 'astro/config';
import tailwindcss from '@tailwindcss/vite';
import mdx from '@astrojs/mdx';
import sitemap from '@astrojs/sitemap';
import webmcp from 'astro-webmcp';
import { SITE_URL } from './src/data/site-url';
import { existsSync, readdirSync, readFileSync } from 'node:fs';
import { getCurrentSeason } from './src/utils/seasons';
import path from 'node:path';

// astro-webmcp lists every built page in /_webmcp/manifest.json unless given an allowlist of
// top-level path segments. Derive it from src/pages so new sections are included automatically,
// minus the CMS admin and error page (audit PRV-03). Endpoints like llms.txt.ts are skipped.
const webmcpSections = [
  ...new Set(
    readdirSync(new URL('./src/pages', import.meta.url), { withFileTypes: true })
      .map((entry) => entry.name.replace(/\.(astro|mdx|md|html)$/, ''))
      .filter((name) => !['admin', '404', 'index'].includes(name) && !name.startsWith('_') && !name.includes('.'))
  ),
];

// /gallery/ is noindex while it has no photos (src/pages/gallery.astro), so it stays out of the
// sitemap until the first photo entry exists in src/content/gallery (same rule, read from disk).
const galleryDir = new URL('./src/content/gallery', import.meta.url);
const galleryIsEmpty = !existsSync(galleryDir) || !readdirSync(galleryDir).some((name) => name.endsWith('.yaml'));

// Show and event pages are built only for the current and next season (isBuildableSeason); older
// productions are listed on /shows/archive/ instead. Send their old URLs there, so links shared
// during a run (posters, Facebook, search results) land on the archive rather than the 404 page
// after the season rolls over on January 1.
/**
 * @param {'shows' | 'events'} kind
 * @returns {Record<string, string>}
 */
function retiredPages(kind) {
  /** @type {Record<string, string>} */
  const redirects = {};
  const currentSeason = Number(getCurrentSeason());
  // scripts/archive-seasons.mjs moves old entries to src/archive/<kind>/<season>/, so read recursively;
  // the page that existed was /<kind>/<file name>/ either way.
  for (const folder of [`./src/content/${kind}/`, `./src/archive/${kind}/`]) {
    const dir = new URL(folder, import.meta.url);
    if (!existsSync(dir)) continue;
    for (const file of readdirSync(dir, { recursive: true }).map(String).filter((n) => n.endsWith('.yaml'))) {
      const slug = path.basename(file, '.yaml');
      // Only names that are already URL-shaped (as the CMS writes them); anything else was
      // slugified by the content loader, and guessing that URL could invent one that never existed.
      if (!/^[a-z0-9]+(-[a-z0-9]+)*$/.test(slug)) continue;
      const text = readFileSync(new URL(file.split(path.sep).join('/'), dir), 'utf8');
      const season = text.match(/^season:\s*["']?(\d{4})/m)?.[1];
      // Past seasons only: a season further ahead than next is not built yet, but it is not retired.
      if (!season || /^draft:\s*true/m.test(text) || Number(season) >= currentSeason) continue;
      redirects[`/${kind}/${slug}/`] = '/shows/archive/';
    }
  }
  return redirects;
}

// https://astro.build/config
export default defineConfig({
  // Shared with src/data/venue.ts's SITE_URL (both read src/data/site-url.ts) so the two
  // can't drift apart. See src/data/site-url.ts for why it ignores Netlify's `URL` variable.
  site: SITE_URL,
  output: 'static',
  trailingSlash: 'always',
  redirects: { ...retiredPages('shows'), ...retiredPages('events') },
  integrations: [
    mdx(),
    sitemap({
      filter: (page) => {
        const pathname = new URL(page).pathname;
        // Pages that set noindex must stay out of the sitemap too (audit SEO-02).
        const noindexPages = ['/auditions/sign-up-soon/', '/auditions/thanks/', '/404/'];
        if (galleryIsEmpty) noindexPages.push('/gallery/');
        return !pathname.startsWith('/admin') && !pathname.includes('zz-test') && !noindexPages.includes(pathname);
      },
    }),
    webmcp({ collections: webmcpSections }),
  ],
  vite: {
    plugins: [tailwindcss()],
    server: {
      watch: {
        // WSL2 can't reliably see inotify events for files on the Windows
        // filesystem (/mnt/d/...), so the dev server never picks up edits
        // without falling back to polling.
        usePolling: true,
        interval: 100,
      },
    },
  },
});
