// The clock of the New Year's Eve party. Pure functions of the time where the player is.
import { turnOf } from '../events.ts';

/** Seconds before midnight when the count is shown big, one number at a time. */
export const FINAL = 10;
/** Seconds of the great show that greets the new year. */
export const SHOW = 60;
/** The next midnight of January 1, and the year that starts with it. */
export function midnight(now: Date) {
  const year = now.getFullYear() + 1;
  return { at: new Date(year, 0, 1), year };
}
/** Seconds since the year started, if it was today. */
const young = (now: Date) => (now.getMonth() === 0 && now.getDate() === 1 ? (now.getTime() - new Date(now.getFullYear(), 0, 1).getTime()) / 1000 : Infinity);
export const showing = (now: Date) => young(now) < SHOW;
const two = (n: number) => String(n).padStart(2, '0');

/** label: the small line under the map. count: 10 to 1 just before midnight, or null. */
export function partyClock(now: Date): { label: string; count: number | null } {
  if (young(now) < Infinity) return { label: `Feliz ${now.getFullYear()}!`, count: null };
  if (!turnOf('virada', now).on) return { label: 'Festa da Virada', count: null }; // only when forced by the address
  const { at, year } = midnight(now), left = Math.ceil((at.getTime() - now.getTime()) / 1000);
  return { label: `${year} em ${two(Math.floor(left / 3600))}:${two(Math.floor(left / 60) % 60)}:${two(left % 60)}`, count: left <= FINAL ? left : null };
}
