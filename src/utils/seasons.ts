// Relative, not @utils: astro.config.mjs imports this file, and the config does not resolve aliases.
import { venueToday } from './showings';

/** Season rolls over on the calendar year (at the venue) — Jan 1 the current season becomes N+1. */
export function getCurrentSeason(today: Date = new Date()): string {
  return venueToday(today).slice(0, 4);
}

export function getNextSeason(today: Date = new Date()): string {
  return String(Number(getCurrentSeason(today)) + 1);
}

/** Entries that can be featured as "now" or "next": the current season and the one after it. */
export function isActiveSeason(season: string, today: Date = new Date()): boolean {
  return season === getCurrentSeason(today) || season === getNextSeason(today);
}

/**
 * Every season up to the next one gets real pages, permanently: links on posters, Facebook and
 * search results keep working after a run ends. Only seasons further ahead wait their turn.
 */
export function hasPublicPage(season: string, today: Date = new Date()): boolean {
  return Number(season) <= Number(getNextSeason(today));
}
