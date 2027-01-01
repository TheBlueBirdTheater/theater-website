// Weekly check run by .github/workflows/scheduled-rebuild.yml (audit OPS-02). Zero dependencies.
//
// Reads /rebuild-schedule.json from the live site (written by src/pages/rebuild-schedule.json.ts
// at build time) and triggers a Netlify build through the NETLIFY_REBUILD_HOOK secret only when a
// date that changes the site has passed since that build. Most weeks it does nothing, so it costs
// no Netlify credits. Without the secret it fails when a rebuild is due, so the run shows red and
// GitHub emails the person who owns the schedule: a silent pass once left a closed show on sale.
//
// Run locally: node --experimental-strip-types scripts/scheduled-rebuild.mjs
import { isRebuildDue } from '../src/utils/schedule.ts';
import { venueToday } from '../src/utils/showings.ts';

const site = process.env.SITE_URL || 'https://bluebirdtheater.netlify.app';
const hook = process.env.NETLIFY_REBUILD_HOOK;
const scheduleUrl = new URL('/rebuild-schedule.json', site);

const res = await fetch(scheduleUrl, { headers: { 'cache-control': 'no-cache' } });
if (res.status === 404) {
  console.log(`${scheduleUrl} not found: the live site predates the scheduled rebuild. Nothing to do.`);
  process.exit(0);
}
if (!res.ok) {
  console.error(`Could not read ${scheduleUrl}: HTTP ${res.status}`);
  process.exit(1);
}

const schedule = await res.json();
const today = venueToday();
const due = isRebuildDue(schedule, today);
const passed = schedule.rebuildOn.filter((d) => d > schedule.builtOn && d <= today);
console.log(`Live build from ${schedule.builtOn}; venue date ${today}; rebuild ${due ? `due (${passed.join(', ')})` : 'not due'}.`);
if (!due) process.exit(0);

if (!hook) {
  console.error('::error::A rebuild is due, but the NETLIFY_REBUILD_HOOK secret is not set, so the live site is out of date. See docs/DEPLOYING.md, "Scheduled rebuilds".');
  process.exit(1);
}

const trigger = await fetch(hook, { method: 'POST' });
if (!trigger.ok) {
  console.error(`Build hook returned HTTP ${trigger.status}`);
  process.exit(1);
}
console.log('Netlify build triggered.');
