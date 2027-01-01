/**
 * Running speed and pace from VO2max and heart rate.
 *
 * @module
 */
import { percentVO2Max } from "../../conversion/swain.js";
import * as check from "../../validation.js";
import { velocityAtVO2 } from "./jackdaniels.js";

/**
 * Velocity at VO2max.
 *
 * @param vO2Max - in mL/kg/min
 * @returns speed in km/h
 *
 * @example
 * sport.running.pace.vVo2Max(50); // ≈ 14.29 (velocity at a VO2max of 50)
 */
export function vVo2Max(vO2Max: number): number {
  return check.positive(vO2Max, 'vO2Max') / 3.5;
}

/**
 * Running speed whose oxygen cost matches a percentage of maximum heart rate:
 *
 * %HRmax -> %VO2max (Swain) -> velocity (Daniels-Gilbert VO2 equation).
 * @param percentHR - fraction of maximum heart rate as a decimal, above 0.372
 * @param vO2Max - in mL/kg/min
 * @returns speed in km/h
 *
 * @example
 * // 80% of maximum heart rate, VO2max of 50
 * sport.running.pace.hrSpeed(0.8, 50); // ≈ 11.22
 */
export function hrSpeed(percentHR: number, vO2Max: number): number {
  check.positive(vO2Max, 'vO2Max');
  const vO2MaxPercent = percentVO2Max(percentHR);
  check.positive(vO2MaxPercent, '%VO2max implied by percentHR');
  // meters/minute to km/h
  return (velocityAtVO2(vO2MaxPercent * vO2Max) * 60) / 1000;
}

/**
 * Running pace matching a percentage of maximum heart rate. See {@link hrSpeed}.
 *
 * @param percentHR - fraction of maximum heart rate as a decimal, above 0.372
 * @param vO2Max - in mL/kg/min
 * @returns pace in decimal minutes per km
 *
 * @example
 * // 80% of maximum heart rate, VO2max of 50
 * sport.running.pace.hrPace(0.8, 50); // ≈ 5.35
 */
export function hrPace(percentHR: number, vO2Max: number): number {
  const kph = hrSpeed(percentHR, vO2Max);
  // convert kph to min/km
  return 60 / kph;
}
