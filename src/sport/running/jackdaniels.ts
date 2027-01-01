/**
 * Jack Daniels' running formulas: VDOT equations and training paces.
 *
 * Equations from J. Daniels and J. Gilbert, Oxygen Power: Performance Tables for Distance Runners (1979), and J. Daniels, Conditioning for Distance Running: The Scientific Aspects (1978). Training intensities are the %VO2max ranges from Daniels' Running Formula.
 *
 * @module
 */
import * as check from '../../validation.js';

/**
 * Regression of running velocity on VO2, used to build the VDOT tables.
 *
 * @param vO2 - in mL/kg/min
 * @returns velocity in meters/minute
 *
 * @see Daniels and Gilbert (1979), Oxygen Power: Performance Tables for Distance Runners.
 *
 * @example
 * sport.running.jackDaniels.velocity(45); // ≈ 239.3 (m/min at 45 mL/kg/min)
 */
export function velocity(vO2: number): number {
  check.positive(vO2, 'vO2');
  return 29.54 + 5.000663 * vO2 - 0.007546 * Math.pow(vO2, 2);
}

/**
 * Oxygen cost of running at a velocity.
 *
 * @param velocity - in meters/minute
 * @returns VO2 in mL/kg/min
 *
 * @see Daniels and Gilbert (1979), Oxygen Power: Performance Tables for Distance Runners.
 *
 * @example
 * sport.running.jackDaniels.vO2(250); // ≈ 47.46 (mL/kg/min at 250 m/min)
 */
export function vO2(velocity: number): number {
  check.nonNegative(velocity, 'velocity (m/min)');
  return -4.60 + 0.182258 * velocity + 0.000104 * Math.pow(velocity, 2);
}

/**
 * The exact inverse of {@link vO2}: the velocity whose oxygen cost is `vO2Cost`.
 *
 * @param vO2Cost - in mL/kg/min
 * @returns velocity in meters/minute
 *
 * @example
 * sport.running.jackDaniels.velocityAtVO2(45); // ≈ 239.4 (m/min)
 */
export function velocityAtVO2(vO2Cost: number): number {
  check.positive(vO2Cost, 'vO2Cost');
  const a = 0.000104;
  const b = 0.182258;
  return (-b + Math.sqrt(b * b + 4 * a * (4.60 + vO2Cost))) / (2 * a);
}

/**
 * Fraction of VO2max that can be sustained for a given duration.
 *
 * @param time - duration in minutes
 * @returns fraction of VO2max as a decimal
 *
 * @see Daniels and Gilbert (1979), Oxygen Power: Performance Tables for Distance Runners.
 *
 * @example
 * sport.running.jackDaniels.vO2Percentage(20); // ≈ 0.953 (fraction of VO2max sustainable for 20 minutes)
 */
export function vO2Percentage(time: number): number {
  check.positive(time, 'time (min)');
  return 0.8 + 0.1894393 * Math.exp(-0.012778 * time) + 0.2989558 * Math.exp(-0.1932605 * time);
}

/** Pace in min/km at each end of a %VO2max range, slowest first. */
function paceRange(vO2Max: number, low: number, high: number): number[] {
  check.positive(vO2Max, 'vO2Max');
  return [low, high].map((intensity) => 1000 / velocityAtVO2(intensity * vO2Max));
}

/**
 * Easy / Long (E/L) pace: 59-74% of VO2max. Used for recovery runs, warm-up,
 * cool-down and long runs.
 *
 * @param vO2Max - VDOT or VO2max in mL/kg/min
 * @returns [slowest, fastest] pace in decimal minutes per km
 *
 * @see Daniels, Daniels' Running Formula.
 *
 * @example
 * sport.running.jackDaniels.easy(50); // ≈ [5.86, 4.89] (training paces for a VDOT of 50)
 */
export function easy(vO2Max: number): number[] {
  return paceRange(vO2Max, 0.59, 0.74);
}

/**
 * Marathon (M) pace: 75-84% of VO2max.
 *
 * @param vO2Max - VDOT or VO2max in mL/kg/min
 * @returns [slowest, fastest] pace in decimal minutes per km
 *
 * @see Daniels, Daniels' Running Formula.
 *
 * @example
 * sport.running.jackDaniels.marathon(50); // ≈ [4.84, 4.42] (training paces for a VDOT of 50)
 */
export function marathon(vO2Max: number): number[] {
  return paceRange(vO2Max, 0.75, 0.84);
}

/**
 * Threshold (T) pace: 83-88% of VO2max, to raise the lactate threshold.
 *
 * @param vO2Max - VDOT or VO2max in mL/kg/min
 * @returns [slowest, fastest] pace in decimal minutes per km
 *
 * @see Daniels, Daniels' Running Formula.
 *
 * @example
 * sport.running.jackDaniels.threshold(50); // ≈ [4.46, 4.25] (training paces for a VDOT of 50)
 */
export function threshold(vO2Max: number): number[] {
  return paceRange(vO2Max, 0.83, 0.88);
}

/**
 * Interval (I) pace: 95-100% of VO2max, to raise maximal oxygen uptake.
 *
 * @param vO2Max - VDOT or VO2max in mL/kg/min
 * @returns [slowest, fastest] pace in decimal minutes per km
 *
 * @see Daniels, Daniels' Running Formula.
 *
 * @example
 * sport.running.jackDaniels.interval(50); // ≈ [4, 3.83] (training paces for a VDOT of 50)
 */
export function interval(vO2Max: number): number[] {
  return paceRange(vO2Max, 0.95, 1);
}
