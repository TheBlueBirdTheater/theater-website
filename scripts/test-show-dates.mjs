// Zero-dependency checks for the show/event scheduling rules in src/utils/schedule.ts: status
// windows, which production /tickets features, and the season/date cross-check. Run with:
//   TZ=UTC node --experimental-strip-types scripts/test-show-dates.mjs
// (CI also runs it with TZ=Pacific/Auckland to prove the machine zone doesn't matter).
import assert from 'node:assert/strict';
import { effectiveStatus, getStatusFromDates, getTicketState, isCarriedOver, isRebuildDue, rebuildDates, seasonMatchesDates, soonestFirst, startsInSeason } from '../src/utils/schedule.ts';
import { getNextShowing } from '../src/utils/showings.ts';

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

check('status: between dates months apart is upcoming, not current', () => {
  assert.equal(getStatusFromDates(['2027-01-10', '2027-06-10'], noonOf('2027-03-01')), 'upcoming');
  assert.equal(getStatusFromDates(['2027-01-10', '2027-06-10'], noonOf('2027-06-01')), 'current');
});

const at = (...dates) => dates.map((date) => ({ date, time: '19:30' }));
const items = [
  { item: 'frozen', showings: at('2026-03-19', '2026-03-22') },
  { item: 'spring', showings: at('2027-03-04', '2027-03-07') },
  { item: 'carol', showings: at(...carol) },
  { item: 'tba', showings: [] },
];
const first = (list, now) => soonestFirst(list, now)[0];
check('soonest first: the production playing now, then the next dated one; never past or undated (TIX-01)', () => {
  assert.deepEqual(soonestFirst(items, noonOf('2026-12-11')), ['carol', 'spring']);
  assert.deepEqual(soonestFirst(items, noonOf('2026-12-20')), ['spring']);
  assert.deepEqual(soonestFirst(items.slice(0, 1), noonOf('2026-12-20')), []);
});
check('soonest first: goes by the next performance, not the first one', () => {
  const spaced = [{ item: 'spaced', showings: at('2027-01-10', '2027-06-10') }, { item: 'march', showings: at('2027-03-20') }];
  assert.equal(first(spaced, noonOf('2027-03-01')), 'march');
});
check('soonest first: moves on once the closing performance has begun, and skips cancelled dates', () => {
  assert.equal(first(items, new Date('2026-12-13T20:00:00-05:00')), 'spring');
  const off = [{ item: 'off', showings: [{ date: '2027-03-02', time: '19:00', status: 'cancelled' }, ...at('2027-04-02')] }, { item: 'march', showings: at('2027-03-20') }];
  assert.equal(first(off, noonOf('2027-03-01')), 'march');
});

check('season: matches the year of the last date', () => {
  assert.equal(seasonMatchesDates('2026', carol), true);
  assert.equal(seasonMatchesDates('2027', ['2027-08-03']), true);
});
check('season: an August 2027 date filed under 2026 is rejected (CON-01)', () => {
  assert.equal(seasonMatchesDates('2026', ['2027-08-03']), false);
});
check('season: a run crossing New Year belongs to the later year, even if the list is out of order', () => {
  assert.equal(seasonMatchesDates('2027', ['2027-01-02', '2026-12-31']), true);
  assert.equal(seasonMatchesDates('2026', ['2027-01-02', '2026-12-31']), false);
});
check('season: undated (TBA) entries pass', () => {
  assert.equal(seasonMatchesDates('2027', []), true);
});

const carolEntry = { dates: carol, ticketsOnSaleDate: '2026-11-01', auditionDates: ['2026-10-05'] };
check('rebuild: window start, on-sale day, the day after each performance, and January 1', () => {
  assert.deepEqual(rebuildDates([carolEntry], '2026-10-20'), [
    '2026-11-01', '2026-11-26', '2026-12-11', '2026-12-12', '2026-12-13', '2026-12-14', '2027-01-01',
  ]);
});
check('rebuild: each date after a long gap opens its own window', () => {
  assert.deepEqual(rebuildDates([{ dates: ['2027-01-10', '2027-06-10'] }], '2027-01-05'), ['2027-01-11', '2027-05-27', '2027-06-11', '2028-01-01']);
});
check('rebuild: dates on or before the build day are left out', () => {
  assert.deepEqual(rebuildDates([carolEntry], '2026-12-12'), ['2026-12-13', '2026-12-14', '2027-01-01']);
});
check('rebuild: due once a rebuild date has passed since the last build, even after a missed day', () => {
  const schedule = { builtOn: '2026-12-10', rebuildOn: ['2026-12-11', '2026-12-14'] };
  assert.equal(isRebuildDue(schedule, '2026-12-10'), false);
  assert.equal(isRebuildDue(schedule, '2026-12-11'), true);
  assert.equal(isRebuildDue(schedule, '2026-12-13'), true);
  assert.equal(isRebuildDue({ builtOn: '2026-12-11', rebuildOn: ['2026-12-14'] }, '2026-12-13'), false);
});

check('listing: a run crossing New Year (season 2027) is listed in 2026, where it opens', () => {
  assert.equal(startsInSeason('2026-12-26', '2026'), true);
  assert.equal(startsInSeason('2027-01-08', '2026'), false);
  assert.equal(startsInSeason(undefined, '2026'), false);
});

const tickets = (over, date) => getTicketState({ hasDates: true, allShowingsPast: false, ...over }, noonOf(date));
check('tickets: an undated production never has a button, even with an on-sale date', () => {
  assert.equal(tickets({ hasDates: false }, '2027-01-01'), 'unannounced');
  assert.equal(tickets({ hasDates: false, onSaleDate: '2026-12-01' }, '2027-01-01'), 'unannounced');
});
check('tickets: past once the run ends, upcoming before the on-sale date, else on sale', () => {
  assert.equal(tickets({ allShowingsPast: true }, '2027-01-01'), 'past');
  assert.equal(tickets({ onSaleDate: '2027-06-01' }, '2027-05-31'), 'upcoming');
  assert.equal(tickets({ onSaleDate: '2027-06-01' }, '2027-06-01'), 'onSale');
});
check('tickets: no button when nothing says tickets exist', () => {
  assert.equal(tickets({ hasTicketInfo: false }, '2027-01-01'), 'unconfirmed');
  assert.equal(tickets({ hasTicketInfo: true }, '2027-01-01'), 'onSale');
});
check('carried over: undated from an earlier season is still to come; dated or current is not', () => {
  assert.equal(isCarriedOver('2026', [], '2027'), true);
  assert.equal(isCarriedOver('2026', carol, '2027'), false);
  assert.equal(isCarriedOver('2027', [], '2027'), false);
});

const run = (...statuses) => statuses.map((status, i) => ({ date: `2027-08-0${i + 3}`, time: '19:00', status }));
const aug1 = noonOf('2027-08-01');
check('status: postponed and cancelled win over dates; sold out never outlives the run', () => {
  assert.equal(tickets({ status: 'cancelled' }, '2027-08-01'), 'cancelled');
  assert.equal(tickets({ status: 'cancelled', allShowingsPast: true }, '2027-09-01'), 'cancelled');
  assert.equal(tickets({ status: 'postponed', hasDates: false }, '2027-08-01'), 'postponed');
  assert.equal(tickets({ status: 'soldOut' }, '2027-08-01'), 'soldOut');
  assert.equal(tickets({ status: 'soldOut', allShowingsPast: true }, '2027-09-01'), 'past');
  assert.equal(tickets({ status: 'soldOut', hasDates: false }, '2027-08-01'), 'unannounced');
});
check('status: performances add up to the production, counting only those still to come', () => {
  assert.equal(effectiveStatus(undefined, run('soldOut', undefined), aug1), undefined);
  assert.equal(effectiveStatus(undefined, run('soldOut', 'soldOut'), aug1), 'soldOut');
  assert.equal(effectiveStatus(undefined, run('soldOut', 'cancelled'), aug1), 'soldOut');
  assert.equal(effectiveStatus(undefined, run('cancelled', 'cancelled'), aug1), 'cancelled');
  assert.equal(effectiveStatus(undefined, run(undefined, 'soldOut'), noonOf('2027-08-04')), 'soldOut');
  assert.equal(effectiveStatus(undefined, run('cancelled', undefined), noonOf('2027-09-01')), undefined);
  assert.equal(effectiveStatus('postponed', [], aug1), 'postponed');
});
check('next showing: skips cancelled and postponed, and prefers one with seats', () => {
  const nextDate = (...s) => getNextShowing(run(...s), aug1).next?.date;
  assert.equal(nextDate('cancelled', undefined), '2027-08-04');
  assert.equal(nextDate('soldOut', undefined), '2027-08-04');
  assert.equal(nextDate('soldOut', 'soldOut'), '2027-08-03');
  assert.equal(nextDate('postponed', 'cancelled'), undefined);
});

console.log(`\n${passed} checks passed`);
