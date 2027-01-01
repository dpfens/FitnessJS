/**
 * General helpers.
 *
 * @module
 */
import * as check from '../validation.js';
/** Unit of a time difference. */
export type UnitTime = 'years' | 'days' | 'hours' | 'minutes' | 'seconds' | 'milliseconds'

/**
 * Absolute difference between two dates. A year is counted as 365 days.
 *
 * @param a - first date
 * @param b - second date
 * @param unit - unit of the result
 * @returns the difference in `unit`, possibly fractional
 */
export function dateDelta(a: Date, b: Date, unit: UnitTime) {
  check.finite(a.getTime(), 'date a');
  check.finite(b.getTime(), 'date b');
  const units: Record<UnitTime, number> = {
    years : 1000 * 60 * 60 * 24 * 365,
    days : 1000 * 60 * 60 * 24,
    hours: 1000 * 60 * 60,
    minutes: 1000 * 60,
    seconds: 1000,
    milliseconds: 1
  },
  difference: number = Math.abs(a.getTime() - b.getTime() );
  return difference / units[unit];
}