// @ts-check
import { defineConfig } from 'astro/config';
import tailwindcss from '@tailwindcss/vite';
import mdx from '@astrojs/mdx';
import sitemap from '@astrojs/sitemap';
import webmcp from 'astro-webmcp';
import { SITE_URL } from './src/data/site-url';
import { readdirSync } from 'node:fs';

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

// https://astro.build/config
export default defineConfig({
  // Shared with src/data/venue.ts's SITE_URL (both read src/data/site-url.ts) so the two
  // can't drift apart — see src/data/site-url.ts for the Netlify `URL` env var behavior.
  site: SITE_URL,
  output: 'static',
  trailingSlash: 'always',
  integrations: [
    mdx(),
    sitemap({
      filter: (page) => {
        const pathname = new URL(page).pathname;
        return !pathname.startsWith('/admin') && !pathname.includes('zz-test');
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
