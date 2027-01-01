// Turns a failed build log into a message a CMS editor can act on. Used by .github/workflows/ci.yml,
// which shows it on the run page and, when the live site is affected, in a GitHub issue.
//   node scripts/explain-failure.mjs build.log
import { readFileSync } from 'node:fs';
import { pathToFileURL } from 'node:url';

/** Content folders as they are named in the CMS sidebar. */
const SECTIONS = { shows: 'Shows', events: 'Events', faqs: 'FAQs', gallery: 'Photo Gallery', team: 'Board & Staff', testimonials: 'Testimonials' };

export function explain(log) {
  const lines = log.replace(/\x1b\[[0-9;]*m/g, '').split(/\r?\n/);
  const problems = [];
  for (let i = 0; i < lines.length; i++) {
    const match = lines[i].match(/\[InvalidContentEntryDataError\]\s+(\S+)\s+→\s+(.+?) data does not match/);
    if (!match) continue;
    const [, section, entry] = match;
    const fields = [];
    for (i++; i < lines.length && !/^\s*(Hint|Location|Error reference|Stack trace):/.test(lines[i]); i++) {
      const field = lines[i].trim().replace(/\*\*/g, '');
      if (field) fields.push(field);
    }
    const text = `**${SECTIONS[section] ?? 'Pages or Settings'}, “${entry}”**\n${fields.map((f) => `- ${f}`).join('\n')}`;
    if (!problems.includes(text)) problems.push(text);
  }

  if (problems.length === 0) {
    return `A check failed after the latest change. The website may or may not have updated, so look at the live site. Nothing is lost.\n\nThe cause is not something the CMS checks for. The website administrator should read the failed step's log.`;
  }
  return `The website did not rebuild, so visitors still see the previous version. Nothing is lost.\n\nTo fix it, open the entry in the CMS, correct what is listed, and publish again. The first words of each line are the field.\n\n${problems.join('\n\n')}`;
}

if (import.meta.url === pathToFileURL(process.argv[1] ?? '').href) {
  let log = '';
  for (const file of process.argv.slice(2)) {
    try {
      log += readFileSync(file, 'utf8') + '\n';
    } catch {
      // A step that never ran leaves no log.
    }
  }
  console.log(explain(log));
}
