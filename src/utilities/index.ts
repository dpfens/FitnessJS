/**
 * Date arithmetic for preparing formula inputs, mainly turning a birth date into the age that age-based formulas expect.
 *
 * | Item | Purpose |
 * |---|---|
 * | {@link dateDelta} | time between two dates in a chosen unit |
 * | {@link UnitTime} | the units it accepts |
 *
 * @module
 */
import * as check from '../validation.js';
/**
 * The unit {@link dateDelta} reports in, from `'milliseconds'` up to `'years'` (365 days).
 *
 * @example
 * const unit: utilities.UnitTime = 'days';
 * dateDelta(new Date('2026-01-01'), new Date('2026-03-01'), unit); // 59
 */
export type UnitTime = 'years' | 'days' | 'hours' | 'minutes' | 'seconds' | 'milliseconds'

/**
 * The absolute time between two dates in the unit you choose; use it to turn a birth date into an age.
 *
 * The order of the dates does not matter. A year counts as 365 days, so ages drift by about a day every four years: on a birthday the result is slightly above the whole number. `Math.floor` it for completed years.
 *
 * @param a - One date.
 * @param b - The other date.
 * @param unit - A {@link UnitTime}.
 * @returns The difference, not rounded.
 *
 * @example
 * Math.floor(dateDelta(new Date('1990-06-15'), new Date('2026-06-20'), 'years')); // 36
 * dateDelta(new Date('2026-01-01'), new Date('2026-01-02'), 'hours'); // 24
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