/**
 * Adjusts running times for conditions.
 *
 * @module
 */
import * as check from '../../validation.js';
/**
 * Adjusts a performance time for heat, adding 0.15% per degree above 60F.
 *
 * @param seconds - time of the performance in seconds
 * @param fahrenheit - air temperature in Fahrenheit, at most 100
 * @returns temperature-adjusted time in seconds
 * @throws {RangeError} if the temperature is above 100F
 *
 * @example
 * // a 20-minute performance run at 85 degrees Fahrenheit
 * sport.running.adjustment.temperature(1200, 85); // 1245
 */
export function temperature(seconds: number, fahrenheit: number): number {
  check.positive(seconds, 'seconds');
  check.finite(fahrenheit, 'fahrenheit');
  // The published table adds 0.75% for every 5 degrees above 60F, up to 100F.
  if (fahrenheit > 100) {
    throw new RangeError('Temperature adjustment is only defined up to 100F');
  }
  return seconds * (1 + 0.0015 * Math.max(0, fahrenheit - 60));
}
