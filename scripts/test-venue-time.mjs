// Zero-dependency checks that "today", performance instants and past/on-sale cutoffs use the
// venue's time zone (America/New_York), not the build machine's. Run with:
//   TZ=UTC node --experimental-strip-types scripts/test-venue-time.mjs
// (also worth running with TZ=Pacific/Auckland to prove the machine zone doesn't matter).
import assert from 'node:assert/strict';
import { addDays, getNextShowing, toUtcInstant, venueToday, venueWallClockToUtc } from '../src/utils/showings.ts';

let passed = 0;
function check(name, fn) {
  fn();
  passed += 1;
  console.log(`ok   ${name}`);
}

const iso = (d) => d.toISOString().replace('.000Z', 'Z');

check('venueToday: 10:30 PM EST is still the same Eastern date (UTC already rolled over)', () => {
  assert.equal(venueToday(new Date('2026-12-08T03:30:00Z')), '2026-12-07');
});
check('venueToday: EDT midnight boundary', () => {
  assert.equal(venueToday(new Date('2026-07-04T03:59:59Z')), '2026-07-03');
  assert.equal(venueToday(new Date('2026-07-04T04:00:00Z')), '2026-07-04');
});
check('venueToday: New Year rollover happens at Eastern midnight, not UTC', () => {
  assert.equal(venueToday(new Date('2027-01-01T03:00:00Z')), '2026-12-31');
  assert.equal(venueToday(new Date('2027-01-01T05:00:00Z')), '2027-01-01');
});

check('DST start (2027-03-14): evening show is EDT (UTC-4)', () => {
  assert.equal(iso(venueWallClockToUtc('2027-03-14', '19:30')), '2027-03-14T23:30:00Z');
});
check('Day before DST start: EST (UTC-5)', () => {
  assert.equal(iso(venueWallClockToUtc('2027-03-13', '19:30')), '2027-03-14T00:30:00Z');
});
check('DST end (2027-11-07): matinee is EST (UTC-5)', () => {
  assert.equal(iso(venueWallClockToUtc('2027-11-07', '14:00')), '2027-11-07T19:00:00Z');
});
check('Day before DST end: EDT (UTC-4)', () => {
  assert.equal(iso(venueWallClockToUtc('2027-11-06', '19:30')), '2027-11-06T23:30:00Z');
});
check('End-of-day cutoff with seconds on DST-start day', () => {
  assert.equal(iso(venueWallClockToUtc('2027-03-14', '23:59:59')), '2027-03-15T03:59:59Z');
});
check('toUtcInstant: TBA (no time) is null', () => {
  assert.equal(toUtcInstant({ date: '2027-03-14' }), null);
});

check('addDays: calendar arithmetic across DST and leap day', () => {
  assert.equal(addDays('2027-03-20', -14), '2027-03-06');
  assert.equal(addDays('2028-03-01', -1), '2028-02-29');
  assert.equal(addDays('2026-12-31', 1), '2027-01-01');
});

check('getNextShowing: show at 7:30 PM is still upcoming at 7:00 PM Eastern', () => {
  const r = getNextShowing([{ date: '2026-12-07', time: '19:30' }], new Date('2026-12-08T00:00:00Z'));
  assert.equal(r.next?.date, '2026-12-07');
  assert.equal(r.isPast, false);
});
check('getNextShowing: run is past after Eastern midnight following the last date', () => {
  const r = getNextShowing([{ date: '2026-12-07', time: '19:30' }], new Date('2026-12-08T05:00:01Z'));
  assert.equal(r.next, null);
  assert.equal(r.isPast, true);
});
check('getNextShowing: TBA-time date is not past at 11:30 PM Eastern that day', () => {
  const r = getNextShowing([{ date: '2026-12-07' }], new Date('2026-12-08T04:30:00Z'));
  assert.equal(r.isPast, false);
});

console.log(`\n${passed} checks passed (machine TZ=${process.env.TZ ?? Intl.DateTimeFormat().resolvedOptions().timeZone})`);
