/**
 * Daniels' VDOT equations and training paces: turn a race result into paces for each kind of run.
 *
 * ## From a race to paces
 *
 * 1. Oxygen cost of the race speed: {@link vO2}.
 * 2. Fraction of VO2max held for that duration: {@link vO2Percentage}.
 * 3. VDOT = cost / fraction.
 * 4. Feed VDOT to {@link easy}, {@link marathon}, {@link threshold} or {@link interval}.
 *
 * For a 20:00 5K, VDOT is about 49.81.
 *
 * ## Training zones
 *
 * | Zone | %VO2max | Used for |
 * |---|---|---|
 * | Easy (E) | 59 to 74 | warm-up, recovery, long runs |
 * | Marathon (M) | 75 to 84 | marathon-pace work |
 * | Threshold (T) | 83 to 88 | raising the lactate threshold |
 * | Interval (I) | 95 to 100 | raising VO2max |
 *
 * Each function returns `[slowest, fastest]` in **minutes per km** (5.5 means 5:30). Paces come from these equations and ranges, and can differ slightly from Daniels' printed tables.
 *
 * Sources: Daniels and Gilbert (1979), *Oxygen Power*; Daniels, *Daniels' Running Formula*. **Unverified** against the books. **Not medical advice.**
 *
 * @module
 */
import * as check from '../../validation.js';

/**
 * Daniels and Gilbert's regression of running speed on oxygen uptake: `v = 29.54 + 5.000663 × VO2 − 0.007546 × VO2²`, in m/min.
 *
 * This is the fit used for their tables. It is **not** the exact inverse of {@link sport.running.jackDaniels.vO2}; use {@link velocityAtVO2} when a round trip must match.
 *
 * @param vO2 - Oxygen uptake in mL/kg/min.
 * @returns Speed in m/min.
 *
 * @example
 * velocity(50); // ≈ 260.7
 */
export function velocity(vO2: number): number {
  check.positive(vO2, 'vO2');
  return 29.54 + 5.000663 * vO2 - 0.007546 * Math.pow(vO2, 2);
}

/**
 * Oxygen cost of running at a given speed: `VO2 = −4.60 + 0.182258v + 0.000104v²`, v in m/min.
 *
 * An average for trained runners on level ground without wind; individual running economy differs.
 *
 * @param velocity - Speed in m/min.
 * @returns Oxygen uptake in mL/kg/min.
 *
 * @example
 * vO2(250); // ≈ 47.46
 */
export function vO2(velocity: number): number {
  check.nonNegative(velocity, 'velocity (m/min)');
  return -4.60 + 0.182258 * velocity + 0.000104 * Math.pow(velocity, 2);
}

/**
 * The speed whose oxygen cost equals a given uptake, solved exactly from {@link vO2}.
 *
 * The training pace functions use it.
 *
 * @param vO2Cost - Oxygen uptake in mL/kg/min.
 * @returns Speed in m/min.
 *
 * @example
 * velocityAtVO2(50); // ≈ 260.8
 */
export function velocityAtVO2(vO2Cost: number): number {
  check.positive(vO2Cost, 'vO2Cost');
  const a = 0.000104;
  const b = 0.182258;
  return (-b + Math.sqrt(b * b + 4 * a * (4.60 + vO2Cost))) / (2 * a);
}

/**
 * Fraction of VO2max a runner can hold for a given duration, falling from about 1 toward 0.8 as the effort lengthens.
 *
 * `0.8 + 0.1894393e^(−0.012778t) + 0.2989558e^(−0.1932605t)`. Very short efforts give more than 1, outside what the model is meant for.
 *
 * @param time - Duration in minutes.
 * @returns Fraction of VO2max.
 *
 * @example
 * vO2Percentage(20); // ≈ 0.953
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
 * Easy and long-run pace range, 59 to 74% of VO2max, for most weekly running.
 *
 * @param vO2Max - VDOT or VO2max.
 * @returns `[slowest, fastest]` in min/km.
 *
 * @example
 * const [slowest, fastest] = easy(50);
 * slowest; // ≈ 5.86
 * fastest; // ≈ 4.89
 */
export function easy(vO2Max: number): number[] {
  return paceRange(vO2Max, 0.59, 0.74);
}

/**
 * Marathon pace range, 75 to 84% of VO2max, for practicing goal marathon effort.
 *
 * @param vO2Max - VDOT or VO2max.
 * @returns `[slowest, fastest]` in min/km.
 *
 * @example
 * const [slowest, fastest] = marathon(50);
 * slowest; // ≈ 4.84
 * fastest; // ≈ 4.42
 */
export function marathon(vO2Max: number): number[] {
  return paceRange(vO2Max, 0.75, 0.84);
}

/**
 * Threshold pace range, 83 to 88% of VO2max, a comfortably hard effort used in tempo runs.
 *
 * @param vO2Max - VDOT or VO2max.
 * @returns `[slowest, fastest]` in min/km.
 *
 * @example
 * const [slowest, fastest] = threshold(50);
 * slowest; // ≈ 4.46
 * fastest; // ≈ 4.25
 */
export function threshold(vO2Max: number): number[] {
  return paceRange(vO2Max, 0.83, 0.88);
}

/**
 * Interval pace range, 95 to 100% of VO2max, for repeats of a few minutes that develop maximal uptake.
 *
 * @param vO2Max - VDOT or VO2max.
 * @returns `[slowest, fastest]` in min/km.
 *
 * @example
 * const [slowest, fastest] = interval(50);
 * slowest; // ≈ 4
 * fastest; // ≈ 3.83
 */
export function interval(vO2Max: number): number[] {
  return paceRange(vO2Max, 0.95, 1);
}
