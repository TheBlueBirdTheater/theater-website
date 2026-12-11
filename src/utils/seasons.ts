// Relative, not @utils: astro.config.mjs imports this file, and the config does not resolve aliases.
import { venueToday } from './showings';

/** Season rolls over on the calendar year (at the venue) — Jan 1 the current season becomes N+1. */
export function getCurrentSeason(today: Date = new Date()): string {
  return venueToday(today).slice(0, 4);
}

export function getNextSeason(today: Date = new Date()): string {
  return String(Number(getCurrentSeason(today)) + 1);
}

/** Current season and next season (if announced) both get real pages; anything older archives. */
export function isBuildableSeason(season: string, today: Date = new Date()): boolean {
  return season === getCurrentSeason(today) || season === getNextSeason(today);
}
