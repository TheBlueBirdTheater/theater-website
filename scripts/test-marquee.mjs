// Zero-dependency checks for the homepage sign's lettering (src/utils/marquee.ts). Run with:
//   node --experimental-strip-types scripts/test-marquee.mjs
import assert from 'node:assert/strict';
import { PHONE, WIDE_LEFT, WIDE_RIGHT, breakTitle, layoutSign, signDates } from '../src/utils/marquee.ts';

let passed = 0;
function check(name, fn) {
  fn();
  passed += 1;
  console.log(`ok   ${name}`);
}

check('title: three short words get a line each', () => {
  assert.deepEqual(breakTitle('Bluebird Sings! Praise', WIDE_LEFT), ['BLUEBIRD', 'SINGS!', 'PRAISE']);
});
check('title: equal-size breaks pick the balanced one', () => {
  assert.deepEqual(breakTitle('See You Next Season', WIDE_LEFT), ['SEE YOU', 'NEXT', 'SEASON']);
  assert.deepEqual(breakTitle('See You Next Season', PHONE), ['SEE YOU', 'NEXT SEASON']);
});
check('dates: one performance shows weekday, date and time', () => {
  assert.deepEqual(signDates(['2027-08-03'], '7:00 PM'), { short: 'August 3', lines: ['Tuesday', 'August 3', '7:00 PM'] });
  assert.deepEqual(signDates(['2027-08-03']).lines, ['Tuesday', 'August 3']);
});
check('dates: a run, a pair, a broken run and a run across months', () => {
  assert.deepEqual(signDates(['2026-12-10', '2026-12-11', '2026-12-12', '2026-12-13']), { short: 'Dec 10–13', lines: ['December', '10–13'] });
  assert.deepEqual(signDates(['2026-09-05', '2026-09-12']).lines, ['September', '5 & 12']);
  assert.deepEqual(signDates(['2026-09-05', '2026-09-12', '2026-09-19']).lines, ['September', '5 to 19']);
  assert.deepEqual(signDates(['2026-12-30', '2026-12-31', '2027-01-02']).lines, ['Dec 30', 'to', 'Jan 2']);
});
check('dates: two shows on one day count once', () => {
  assert.equal(signDates(['2026-10-17', '2026-10-17'], '7:00 PM').lines.length, 3);
});
check('every line fits its panel, for short and very long titles', () => {
  const titles = ['Cats', 'Bluebird Sings! Praise', 'Steel Magnolias', "Disney's Frozen The Broadway Musical",
    "LET IT BE ART! Harold Clurman's Life of Passion", 'BlueBird Spotlight Series: Limelight', 'Supercalifragilistic'];
  for (const panel of [WIDE_LEFT, WIDE_RIGHT, PHONE]) {
    for (const title of titles) {
      const lines = layoutSign(breakTitle(title, panel), panel);
      for (const line of lines) {
        const [stretch, , , , , baseline] = line.transform.match(/-?[\d.]+/g).map(Number);
        assert.ok(stretch * line.length <= panel.width + 0.5, `${title}: "${line.text}" is too wide`);
        assert.ok(baseline <= panel.bottom && baseline - line.size * 0.813 >= panel.top, `${title}: "${line.text}" leaves the panel`);
      }
    }
  }
});

console.log(`\n${passed} checks passed`);
