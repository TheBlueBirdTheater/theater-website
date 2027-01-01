// Lettering for the homepage marquee sign (MarqueeHero.astro). Pure functions with no Astro
// imports, so scripts/test-marquee.mjs can check them with plain Node. Everything is worked out at
// build time: the sign needs no JavaScript and always shows the next production's real title and dates.

/** Advance widths of the sign font (public/fonts/marquee.woff2, Oswald at weight 600), per 1000 units. */
const WIDTHS: Record<string, number> = {
  ' ': 250, A: 538, B: 574, C: 553, D: 573, E: 438, F: 425, G: 572, H: 600, I: 290, J: 339, K: 552, L: 433,
  M: 695, N: 554, O: 576, P: 552, Q: 576, R: 583, S: 505, T: 438, U: 578, V: 522, W: 704, X: 508, Y: 490, Z: 430,
  0: 543, 1: 384, 2: 506, 3: 506, 4: 515, 5: 502, 6: 531, 7: 428, 8: 516, 9: 530,
  '!': 247, '?': 483, '.': 232, ',': 227, ':': 261, ';': 270, '&': 578, "'": 161, '’': 198, '"': 340,
  '-': 320, '–': 558, '—': 1047, '/': 411, $: 486, '+': 442, '#': 524, '(': 329, ')': 314,
};
const CAP_HEIGHT = 0.813;
const LETTER_SPACING = 0.045;
const MAX_STRETCH = 1.12;

const naturalWidth = (text: string, size: number): number =>
  [...text].reduce((sum, ch) => sum + ((WIDTHS[ch] ?? 560) / 1000 + LETTER_SPACING) * size, 0);

/** One line of lettering, ready for <text>: size, width to fill, and the transform that seats it on the panel. */
export interface SignLine {
  text: string;
  size: number;
  spacing: number;
  /** Width before the transform. Set as textLength, so a fallback font still fits the panel. */
  length: number;
  transform: string;
}

/** A sign face. Slopes are the panel's top and bottom edges; both are 0 on the front-facing sign. */
export interface Panel {
  cx: number;
  top: number;
  bottom: number;
  width: number;
  slopeTop: number;
  slopeBottom: number;
}

/** Measured on hero-sign-wide.png (1448 × 717) and hero-sign-phone.png (748 × 686). */
export const WIDE_LEFT: Panel = { cx: 335, top: 282, bottom: 598, width: 450, slopeTop: -0.2765, slopeBottom: -0.1525 };
export const WIDE_RIGHT: Panel = { cx: 1118, top: 285, bottom: 600, width: 450, slopeTop: 0.279, slopeBottom: 0.149 };
export const PHONE: Panel = { cx: 385, top: 292, bottom: 556, width: 570, slopeTop: 0, slopeBottom: 0 };

/** Every way to break words into exactly n lines, in order. */
function splits(words: string[], n: number): string[][] {
  if (n === 1) return [[words.join(' ')]];
  const out: string[][] = [];
  for (let i = 1; i <= words.length - n + 1; i += 1) {
    for (const rest of splits(words.slice(i), n - 1)) out.push([words.slice(0, i).join(' '), ...rest]);
  }
  return out;
}

const sizeFor = (panel: Panel, lines: number): number =>
  Math.min(130, ((panel.bottom - panel.top) * 0.7) / lines / CAP_HEIGHT);

/** Breaks a title into the 1 to 4 lines that give the largest lettering on the panel. */
export function breakTitle(title: string, panel: Panel): string[] {
  const words = title.toUpperCase().replace(/[“”]/g, '"').trim().split(/\s+/);
  let best = { lines: [words.join(' ')], score: -1, widest: Infinity };
  for (let n = 1; n <= Math.min(4, words.length); n += 1) {
    const size = sizeFor(panel, n);
    for (const lines of splits(words, n)) {
      const widest = Math.max(...lines.map((line) => naturalWidth(line, size)));
      // Squeezed letters read worse than smaller ones, so narrowing costs more than it saves.
      const score = size * Math.min(1, panel.width / widest) ** 1.5;
      // Equal size: the narrower block is the better balanced one (SEE YOU / NEXT / SEASON).
      const tie = Math.abs(score - best.score) <= 0.01;
      if (tie ? widest < best.widest : score > best.score) best = { lines, score, widest };
    }
  }
  return best.lines;
}

/** Seats lines on a panel, evenly spaced and following its perspective. */
export function layoutSign(lines: string[], panel: Panel): SignLine[] {
  const height = panel.bottom - panel.top;
  const size = sizeFor(panel, lines.length);
  // When a line has to shrink a lot, shrink its height too, so letters never look crushed.
  const widest = Math.max(...lines.map((line) => naturalWidth(line, size)));
  const fitted = size * Math.max(Math.min(1, (panel.width / widest) * 1.25), 0.3);
  const cap = fitted * CAP_HEIGHT;
  const gap = (height - lines.length * cap) / (lines.length + 1);
  return lines.map((raw, i) => {
    const text = raw.toUpperCase();
    const length = naturalWidth(text, fitted);
    const stretch = Math.min(MAX_STRETCH, panel.width / length);
    const baseline = panel.top + gap * (i + 1) + cap * (i + 1);
    const at = (baseline - cap / 2 - panel.top) / height;
    const slope = panel.slopeTop + (panel.slopeBottom - panel.slopeTop) * at;
    const f = (n: number) => Number(n.toFixed(4));
    return {
      text,
      size: f(fitted),
      spacing: f(fitted * LETTER_SPACING),
      length: f(length),
      transform: `matrix(${f(stretch)} ${f(slope * stretch)} 0 1 ${panel.cx} ${f(baseline)})`,
    };
  });
}

const part = (date: string, options: Intl.DateTimeFormatOptions): string =>
  new Intl.DateTimeFormat('en-US', { timeZone: 'UTC', ...options }).format(new Date(`${date}T00:00:00Z`));
const dayOf = (date: string): number => Number(date.slice(8));
const isNextDay = (a: string, b: string): boolean => Date.parse(b) - Date.parse(a) === 86400000;

/**
 * What the sign says about the performances still to come. `short` is the phone sign's second line,
 * `lines` the right-hand panel: "TUESDAY / AUGUST 3 / 7:00 PM" for one date, "DECEMBER / 10–13" for a run.
 */
export function signDates(dates: string[], time?: string): { short: string; lines: string[] } {
  const unique = [...new Set(dates)].sort();
  const first = unique[0];
  const last = unique.at(-1)!;
  const month = part(first, { month: 'long' });
  if (unique.length === 1) {
    const day = `${month} ${dayOf(first)}`;
    return { short: day, lines: [part(first, { weekday: 'long' }), day, ...(time ? [time] : [])] };
  }
  const shortDay = (d: string) => `${part(d, { month: 'short' })} ${dayOf(d)}`;
  const consecutive = unique.every((d, i) => i === 0 || isNextDay(unique[i - 1], d));
  if (first.slice(0, 7) === last.slice(0, 7)) {
    const days = consecutive && unique.length > 2
      ? `${dayOf(first)}–${dayOf(last)}`
      : unique.length === 2 ? `${dayOf(first)} & ${dayOf(last)}` : `${dayOf(first)} to ${dayOf(last)}`;
    return { short: `${part(first, { month: 'short' })} ${days}`, lines: [month, days] };
  }
  return { short: `${shortDay(first)}–${shortDay(last)}`, lines: [shortDay(first), 'to', shortDay(last)] };
}
