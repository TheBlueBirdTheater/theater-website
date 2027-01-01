// Post-build guard for the static output in dist/. Zero dependencies, run after
// `npm run build` (locally: `node scripts/check-dist.mjs`; in CI: .github/workflows/ci.yml).
//
// Checks (each failure is printed; exit code 1 if any fail):
//   1. Internal links resolve — every href="/..." in dist HTML points at a file in dist/
//      or at a `from` path in netlify.toml [[redirects]]. Footer legal links included.
//      A link with a #fragment must point at a page with that id (the ticket buttons
//      depend on /tickets/#buy-online).
//   2. Third-party script/iframe hosts are on the allowlist below (unpkg only under /admin/).
//   3. No unapproved legal-draft markers («OWNER: / «COUNSEL: / «DEVELOPER:) ship in dist.
//   4. The WebMCP manifest exposes nothing under /admin.
//   5. robots.txt's Sitemap line points at SITE_URL's host and the sitemap file exists.
//   6. Every canonical, og:url, og:image, twitter:image and sitemap <loc> uses SITE_URL's host
//      (audit SEO-01: a stale Netlify primary domain once broke all of them in production).
//   7. The sitemap lists no page marked noindex (audit SEO-02).
//   8. Indexable pages have a unique <title> and meta description.
//   9. dist/rebuild-schedule.json (read by the scheduled rebuild) is well formed.
//  10. No page ships a ticket button for a run that is already over (src/components/TicketButton.astro).
//
// These are regression aids, not proof of compliance — see docs/compliance/TEST_RESULTS.md.
import { readdir, readFile, stat } from 'node:fs/promises';
import path from 'node:path';
// Plain-JS module with a .ts name; Node 22.18+ loads it directly (engines requires 22.23.4+).
import { SITE_URL } from '../src/data/site-url.ts';

const DIST = path.resolve('dist');
const SITE_HOST = new URL(SITE_URL).host;

const SCRIPT_HOSTS = new Set(['optp.ludus.com']);
const FRAME_HOSTS = new Set(['optp.ludus.com', 'www.openstreetmap.org']);
const ADMIN_ONLY_HOSTS = new Set(['unpkg.com']);
const TEXT_EXT = new Set(['.html', '.js', '.json', '.xml', '.txt', '.css', '.webmanifest']);
const DRAFT_MARKER = /«(?:OWNER|COUNSEL|DEVELOPER):/;

const failures = [];
const fail = (check, msg) => failures.push(`[${check}] ${msg}`);

async function walk(dir) {
  const out = [];
  for (const entry of await readdir(dir, { withFileTypes: true })) {
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) out.push(...(await walk(full)));
    else out.push(full);
  }
  return out;
}

async function exists(p) {
  try {
    await stat(p);
    return true;
  } catch {
    return false;
  }
}

async function redirectSources() {
  try {
    const toml = await readFile('netlify.toml', 'utf8');
    return new Set([...toml.matchAll(/^\s*from\s*=\s*"([^"]+)"/gm)].map((m) => m[1]));
  } catch {
    return new Set();
  }
}

async function resolvesInDist(urlPath) {
  const clean = decodeURIComponent(urlPath.split(/[?#]/)[0]);
  const target = path.join(DIST, clean);
  if (!target.startsWith(DIST)) return false;
  if (clean.endsWith('/')) return exists(path.join(target, 'index.html'));
  return (await exists(target)) && !(await stat(target)).isDirectory()
    ? true
    : exists(path.join(target, 'index.html'));
}

const rel = (f) => '/' + path.relative(DIST, f).split(path.sep).join('/');

const unescapeAmp = (s) => s.replaceAll('&amp;', '&');
// Ids on a page; null for an Astro redirect stub (its only content is a meta refresh).
const idsIn = (html) =>
  /http-equiv="refresh"/.test(html) ? null : new Set([...html.matchAll(/\sid="([^"]+)"/g)].map((m) => unescapeAmp(m[1])));
// Element ids in the dist HTML page a resolved internal path serves (null if it is not HTML).
const idCache = new Map();
async function idsAt(urlPath) {
  if (idCache.has(urlPath)) return idCache.get(urlPath);
  const target = path.join(DIST, decodeURIComponent(urlPath));
  let file = urlPath.endsWith('/') ? path.join(target, 'index.html') : target;
  if (!file.endsWith('.html')) file = (await exists(path.join(target, 'index.html'))) ? path.join(target, 'index.html') : null;
  const ids = file && (await exists(file))
    ? idsIn(await readFile(file, 'utf8'))
    : null;
  idCache.set(urlPath, ids);
  return ids;
}

if (!(await exists(DIST))) {
  console.error('dist/ not found — run `npm run build` first.');
  process.exit(1);
}

const files = await walk(DIST);
const htmlFiles = files.filter((f) => f.endsWith('.html'));
const redirects = await redirectSources();

// 1 + 2: links and third-party hosts
const checkedLinks = new Map();
for (const file of htmlFiles) {
  const html = await readFile(file, 'utf8');
  const page = rel(file);
  const isAdmin = page.startsWith('/admin/');

  for (const [, href] of html.matchAll(/\shref="(\/[^"]*)"/g)) {
    if (href.startsWith('//') || href.startsWith('/.netlify/')) continue;
    const key = href.split(/[?#]/)[0] || '/';
    if (!checkedLinks.has(key)) {
      checkedLinks.set(key, redirects.has(key) || (await resolvesInDist(key)));
    }
    if (!checkedLinks.get(key)) fail('links', `${page} → ${href} does not resolve in dist/`);
    const hash = href.indexOf('#');
    if (hash !== -1 && checkedLinks.get(key) && !redirects.has(key)) {
      let id;
      try {
        id = decodeURIComponent(unescapeAmp(href.slice(hash + 1)));
      } catch {
        fail('links', `${page} → ${href}: malformed #fragment`);
        continue;
      }
      const ids = id ? await idsAt(key) : null;
      if (ids && !ids.has(id)) fail('links', `${page} → ${href}: no element with id="${id}" there`);
    }
  }

  for (const [, tag, src] of html.matchAll(/<(script|iframe)\b[^>]*\ssrc="([^"]+)"/gi)) {
    let host;
    try {
      host = new URL(src, SITE_URL).host;
    } catch {
      fail('hosts', `${page}: unparseable ${tag} src ${src}`);
      continue;
    }
    if (host === new URL(SITE_URL).host || !/^(https?:)?\/\//.test(src)) continue;
    const allowed = tag.toLowerCase() === 'script' ? SCRIPT_HOSTS : FRAME_HOSTS;
    if (allowed.has(host) || (isAdmin && ADMIN_ONLY_HOSTS.has(host))) continue;
    fail('hosts', `${page}: ${tag} from unapproved host ${host}`);
  }
}

// 3: legal draft markers
for (const file of files) {
  if (!TEXT_EXT.has(path.extname(file))) continue;
  const text = await readFile(file, 'utf8');
  if (DRAFT_MARKER.test(text)) fail('drafts', `${rel(file)} contains an unapproved «… marker`);
}

// 4: WebMCP manifest
const manifestPath = path.join(DIST, '_webmcp', 'manifest.json');
if (await exists(manifestPath)) {
  const manifest = await readFile(manifestPath, 'utf8');
  if (/["/]admin\b/.test(manifest)) fail('webmcp', '_webmcp/manifest.json references /admin');
} else {
  fail('webmcp', '_webmcp/manifest.json missing (astro-webmcp did not run?)');
}

// 5: robots.txt sitemap
const robotsPath = path.join(DIST, 'robots.txt');
if (await exists(robotsPath)) {
  const robots = await readFile(robotsPath, 'utf8');
  const sitemaps = [...robots.matchAll(/^Sitemap:\s*(\S+)/gim)].map((m) => m[1]);
  if (sitemaps.length === 0) fail('robots', 'robots.txt has no Sitemap line');
  for (const s of sitemaps) {
    const u = new URL(s);
    if (u.host !== new URL(SITE_URL).host) fail('robots', `Sitemap host ${u.host} ≠ SITE_URL host ${new URL(SITE_URL).host}`);
    if (!(await exists(path.join(DIST, u.pathname)))) fail('robots', `Sitemap ${u.pathname} not in dist/`);
  }
} else {
  fail('robots', 'robots.txt missing');
}

// 6: absolute URLs read by search engines and link previews must use SITE_URL's host
const META_URL =
  /<link[^>]+rel="canonical"[^>]+href="([^"]+)"|<meta[^>]+(?:property|name)="(?:og:url|og:image|twitter:image)"[^>]+content="([^"]+)"/gi;
const NOINDEX = /<meta[^>]+name="robots"[^>]+content="[^"]*noindex/i;
const noindexPages = new Set();
for (const file of htmlFiles) {
  const page = rel(file);
  if (page.startsWith('/admin/')) continue;
  const html = await readFile(file, 'utf8');
  if (NOINDEX.test(html)) noindexPages.add(page);
  for (const m of html.matchAll(META_URL)) {
    const value = m[1] ?? m[2];
    if (new URL(value, SITE_URL).host !== SITE_HOST) fail('site-url', `${page}: ${value} is not on ${SITE_HOST}`);
  }
}
// 10: a closed production must never ship with a live ticket button.
for (const file of htmlFiles) {
  const html = await readFile(file, 'utf8');
  for (const [, ends] of html.matchAll(/\sdata-expires="([^"]+)"/g)) {
    if (!(Date.parse(ends) > Date.now())) fail('tickets', `${rel(file)}: ticket button for a run that ended ${ends}`);
  }
}

// 8: indexable pages have unique titles and meta descriptions (search results show both).
const seen = { title: new Map(), description: new Map() };
for (const file of htmlFiles) {
  const page = rel(file);
  if (page.startsWith('/admin/') || noindexPages.has(page)) continue;
  const html = await readFile(file, 'utf8');
  const values = {
    title: html.match(/<title>([^<]*)<\/title>/)?.[1],
    description: html.match(/<meta name="description" content="([^"]*)"/)?.[1],
  };
  for (const [kind, value] of Object.entries(values)) {
    if (!value) fail('meta', `${page}: no ${kind}`);
    else if (seen[kind].has(value)) fail('meta', `${page}: same ${kind} as ${seen[kind].get(value)}`);
    else seen[kind].set(value, page);
  }
}

// 9: the scheduled rebuild's input exists and is well formed (audit OPS-02). If it broke, the weekly
// workflow would quietly stop rebuilding.
try {
  const schedule = JSON.parse(await readFile(path.join(DIST, 'rebuild-schedule.json'), 'utf8'));
  const isDate = (d) => typeof d === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(d);
  if (!isDate(schedule.builtOn) || !Array.isArray(schedule.rebuildOn) || !schedule.rebuildOn.every(isDate)) {
    fail('schedule', 'rebuild-schedule.json: expected { builtOn: "YYYY-MM-DD", rebuildOn: ["YYYY-MM-DD", ...] }');
  } else if (!schedule.rebuildOn.some((d) => d.endsWith('-01-01'))) {
    fail('schedule', 'rebuild-schedule.json: no January 1 rebuild (the season and copyright year would go stale)');
  }
} catch (err) {
  fail('schedule', `rebuild-schedule.json missing or not JSON (${err.message})`);
}

// If the tag markup in SEO.astro is ever reordered, the pattern above silently matches nothing.
const homeHtml = await readFile(path.join(DIST, 'index.html'), 'utf8');
if (![...homeHtml.matchAll(META_URL)].some((m) => m[1])) {
  fail('site-url', '/index.html: no canonical link found; update META_URL in scripts/check-dist.mjs');
}

// 7: the sitemap lists no page that asks not to be indexed (audit SEO-02). Skipped for preview
// builds, where BaseLayout marks every page noindex.
const previewBuild = noindexPages.has('/index.html');
for (const file of files.filter((f) => /sitemap[^/\\]*\.xml$/.test(f))) {
  const xml = await readFile(file, 'utf8');
  for (const [, loc] of xml.matchAll(/<loc>([^<]+)<\/loc>/g)) {
    const url = new URL(loc);
    if (url.host !== SITE_HOST) fail('site-url', `${rel(file)}: ${loc} is not on ${SITE_HOST}`);
    const page = url.pathname.endsWith('/') ? `${url.pathname}index.html` : url.pathname;
    if (!previewBuild && noindexPages.has(page)) {
      fail('sitemap', `${rel(file)}: ${loc} is marked noindex; exclude it in astro.config.mjs`);
    }
  }
}

console.log(`check-dist: ${htmlFiles.length} HTML files, ${checkedLinks.size} internal link targets, SITE_URL=${SITE_URL}`);
if (failures.length) {
  console.error(`\n${failures.length} problem(s):\n  ` + failures.join('\n  '));
  process.exit(1);
}
console.log('check-dist: all checks passed');
