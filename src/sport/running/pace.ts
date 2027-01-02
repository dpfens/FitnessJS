/**
 * Running speed and pace from VO2max and heart rate, for when you train by effort rather than from a race result.
 *
 * | You want | Use | Unit |
 * |---|---|---|
 * | Speed at VO2max | {@link vVo2Max} | km/h |
 * | Speed for a heart rate | {@link hrSpeed} | km/h |
 * | Pace for a heart rate | {@link hrPace} | min/km |
 *
 * If you have a recent race time, the zones in {@link sport.running.jackDaniels} are usually the better guide.
 *
 * @module
 */
import { percentVO2Max } from "../../conversion/swain.js";
import * as check from "../../validation.js";
import { velocityAtVO2 } from "./jackdaniels.js";

/**
 * Velocity at VO2max, estimated as `VO2max / 3.5` in km/h.
 *
 * A rule of thumb (Léger's) for the speed at which oxygen uptake peaks; running economy changes it from person to person. **Unverified** against a source. {@link sport.running.jackDaniels.velocityAtVO2} gives a different estimate in m/min.
 *
 * @param vO2Max - mL/kg/min, above 0.
 * @returns Speed in km/h.
 *
 * @example
 * vVo2Max(52.5); // 15
 */
export function vVo2Max(vO2Max: number): number {
  return check.positive(vO2Max, 'vO2Max') / 3.5;
}

/**
 * Running speed in km/h that matches a percentage of maximum heart rate.
 *
 * Converts %HRmax to %VO2max with {@link conversion.swain.percentVO2Max}, then finds the speed with that oxygen cost. Assumes steady running on the flat; heat and fatigue raise heart rate for the same speed. Below about 37% HRmax the conversion goes negative and the result is not meaningful.
 *
 * @param percentHR - Fraction of maximum heart rate, such as 0.75.
 * @param vO2Max - mL/kg/min.
 * @returns Speed in km/h.
 *
 * @example
 * hrSpeed(0.75, 50); // ≈ 10.16
 */
export function hrSpeed(percentHR: number, vO2Max: number): number {
  check.positive(vO2Max, 'vO2Max');
  const vO2MaxPercent = percentVO2Max(percentHR);
  check.positive(vO2MaxPercent, '%VO2max implied by percentHR');
  // meters/minute to km/h
  return (velocityAtVO2(vO2MaxPercent * vO2Max) * 60) / 1000;
}

/**
 * Running pace in minutes per km that matches a percentage of maximum heart rate; the reciprocal of {@link hrSpeed}.
 *
 * Use it to turn a heart rate target into a pace. Same assumptions as `hrSpeed`.
 *
 * @param percentHR - Fraction of maximum heart rate.
 * @param vO2Max - mL/kg/min.
 * @returns Pace in min/km.
 *
 * @example
 * hrPace(0.75, 50); // ≈ 5.9
 */
export function hrPace(percentHR: number, vO2Max: number): number {
  const kph = hrSpeed(percentHR, vO2Max);
  // convert kph to min/km
  return 60 / kph;
}
