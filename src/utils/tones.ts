/** Poster colors: each has a .tone-* class in src/styles/app.css that also sets a readable text color. */
export type Tone = 'yellow' | 'pink' | 'red' | 'purple' | 'blue' | 'green' | 'night';

/** Order used when a list of tickets or doors takes its colors in turn. None is close to the yellow behind them. */
export const TICKET_TONES: Tone[] = ['red', 'purple', 'blue', 'green'];

export const toneFor = (index: number): Tone => TICKET_TONES[index % TICKET_TONES.length];
