// @ts-check
import { defineConfig } from 'astro/config';
import tailwindcss from '@tailwindcss/vite';
import mdx from '@astrojs/mdx';
import sitemap from '@astrojs/sitemap';
import webmcp from 'astro-webmcp';
import { SITE_URL } from './src/data/site-url';
import { existsSync, readdirSync } from 'node:fs';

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

// https://astro.build/config
export default defineConfig({
  // Shared with src/data/venue.ts's SITE_URL (both read src/data/site-url.ts) so the two
  // can't drift apart. See src/data/site-url.ts for why it ignores Netlify's `URL` variable.
  site: SITE_URL,
  output: 'static',
  trailingSlash: 'always',
  integrations: [
    mdx(),
    sitemap({
      filter: (page) => {
        const pathname = new URL(page).pathname;
        // Pages that set noindex must stay out of the sitemap too (audit SEO-02).
        const noindexPages = ['/auditions/sign-up-soon/', '/auditions/thanks/', '/thanks/', '/404/'];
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
