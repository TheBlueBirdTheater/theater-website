// Zero-dependency checks for the show/event scheduling rules in src/utils/schedule.ts: status
// windows, which production /tickets features, and the season/date cross-check. Run with:
//   TZ=UTC node --experimental-strip-types scripts/test-show-dates.mjs
// (CI also runs it with TZ=Pacific/Auckland to prove the machine zone doesn't matter).
import assert from 'node:assert/strict';
import { getStatusFromDates, pickCurrent, seasonMatchesDates } from '../src/utils/schedule.ts';

let passed = 0;
function check(name, fn) {
  fn();
  passed += 1;
  console.log(`ok   ${name}`);
}

// Noon Eastern (winter offset) on the given venue date.
const noonOf = (date) => new Date(`${date}T12:00:00-05:00`);
const carol = ['2026-12-10', '2026-12-11', '2026-12-12', '2026-12-13'];

check('status: no dates (TBA) is upcoming', () => {
  assert.equal(getStatusFromDates([], noonOf('2026-12-10')), 'upcoming');
});
check('status: more than 14 days out is upcoming', () => {
  assert.equal(getStatusFromDates(carol, noonOf('2026-11-25')), 'upcoming');
});
check('status: 14 days before opening becomes current', () => {
  assert.equal(getStatusFromDates(carol, noonOf('2026-11-26')), 'current');
});
check('status: closing day is still current', () => {
  assert.equal(getStatusFromDates(carol, noonOf('2026-12-13')), 'current');
});
check('status: the day after closing is past', () => {
  assert.equal(getStatusFromDates(carol, noonOf('2026-12-14')), 'past');
});
check('status: 11:30 PM Eastern on closing night is not yet past (UTC has rolled over)', () => {
  assert.equal(getStatusFromDates(carol, new Date('2026-12-14T04:30:00Z')), 'current');
});

const items = [
  { item: 'frozen', dates: ['2026-03-19', '2026-03-22'] },
  { item: 'carol', dates: carol },
  { item: 'tba', dates: [] },
  { item: 'spring', dates: ['2027-03-04', '2027-03-07'] },
];

check('pickCurrent: features the production playing now', () => {
  assert.equal(pickCurrent(items, noonOf('2026-12-11')), 'carol');
});
check('pickCurrent: after closing, features the next dated production (next season)', () => {
  assert.equal(pickCurrent(items, noonOf('2026-12-20')), 'spring');
});
check('pickCurrent: never falls back to a past production (TIX-01)', () => {
  assert.equal(pickCurrent(items.slice(0, 3), noonOf('2026-12-20')), null);
});
check('pickCurrent: when two are current, the one already running wins, whatever the list order', () => {
  // On Dec 8, Carol opens Dec 10 and a show opening Dec 20 is also inside its 14-day window.
  const overlap = [
    { item: 'later', dates: ['2026-12-20', '2026-12-21'] },
    { item: 'carol', dates: carol },
  ];
  assert.equal(pickCurrent(overlap, noonOf('2026-12-08')), 'carol');
});
check('pickCurrent: ignores undated (TBA) entries', () => {
  assert.equal(pickCurrent([{ item: 'tba', dates: [] }], noonOf('2026-12-20')), null);
});

check('season: matches the year of the first date', () => {
  assert.equal(seasonMatchesDates('2026', carol), true);
  assert.equal(seasonMatchesDates('2027', ['2027-08-03']), true);
});
check('season: an August 2027 date filed under 2026 is rejected (CON-01)', () => {
  assert.equal(seasonMatchesDates('2026', ['2027-08-03']), false);
});
check('season: a run crossing New Year may use either year, even if the list is out of order', () => {
  assert.equal(seasonMatchesDates('2026', ['2027-01-02', '2026-12-31']), true);
  assert.equal(seasonMatchesDates('2027', ['2027-01-02', '2026-12-31']), true);
  assert.equal(seasonMatchesDates('2025', ['2027-01-02', '2026-12-31']), false);
});
check('season: undated (TBA) entries pass', () => {
  assert.equal(seasonMatchesDates('2027', []), true);
});

console.log(`\n${passed} checks passed`);
