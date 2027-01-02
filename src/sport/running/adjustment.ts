/**
 * Adjusts a running time for a warm race day.
 *
 * @module
 */
import * as check from '../../validation.js';
/**
 * The time you could expect on a hot day: adds 0.15% for every °F above 60 °F.
 *
 * `adjusted = seconds × (1 + 0.0015 × max(0, °F − 60))`. It converts a cool-weather time into a warm-weather prediction, not the reverse. Humidity, sun, wind, body size and heat acclimatization are ignored, and slower runners are usually affected more. Above 100 °F it throws; heat illness is a real risk well before that.
 *
 * **Unverified:** the code describes a published table adding 0.75% per 5 °F, but does not name it.
 *
 * @param seconds - Time expected at 60 °F or cooler.
 * @param fahrenheit - Race temperature in °F, up to 100.
 * @returns Adjusted time in seconds.
 * @throws {RangeError} Above 100 °F.
 *
 * @example
 * temperature(1500, 80); // 1545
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
