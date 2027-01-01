// Zero-dependency checks for scripts/explain-failure.mjs. Run with: node scripts/test-explain-failure.mjs
import assert from 'node:assert/strict';
import { explain } from './explain-failure.mjs';

const sample = `16:05:47 [content] Syncing content
\x1b[31m[InvalidContentEntryDataError]\x1b[0m shows → a-christmas-carol data does not match collection schema.

  season: Season 2025 is not the year of the last performance.
  posterAlt: This show has a poster but no poster description.

  Hint:
    See https://docs.astro.build/`;

const message = explain(sample + '\n' + sample);
assert.match(message, /\*\*Shows, “a-christmas-carol”\*\*\n- season: Season 2025 .*\n- posterAlt: This show/);
assert.equal(message.split('a-christmas-carol').length, 2, 'the same problem is listed once');
assert.doesNotMatch(message, /Hint|docs\.astro/);
assert.match(message, /visitors still see the previous version/);
const other = explain('npm error something else');
assert.match(other, /administrator should read/);
assert.match(other, /may or may not have updated/);
console.log('ok   explain-failure: 6 checks passed');
