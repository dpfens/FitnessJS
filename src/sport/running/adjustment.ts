import * as check from '../../validation.js';
/*
@param {Number} time of performance (seconds)
@param {Number} current temperature (Fahrenheit), at most 100
@return {Number} temperature-adjusted time (seconds)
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
