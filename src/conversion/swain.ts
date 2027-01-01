/**
 * Converts between percentage of maximum heart rate and percentage of VO2max.
 *
 * @module
 */
import * as check from '../validation.js';
/**
 * Converts %HRmax to %VO2max with the Swain equation.
 *
 * @param hrPercentage - fraction of maximum heart rate, as a decimal
 * @returns fraction of VO2max, as a decimal
 *
 * @see Swain et al. (1994), Med Sci Sports Exerc 26(1):112-116.
 *
 * @example
 * // VO2max fraction that matches 75% of maximum heart rate
 * conversion.swain.percentVO2Max(0.75); // ≈ 0.5851
 */
export function percentVO2Max(hrPercentage: number): number {
  check.inRange(hrPercentage, 0, 1.1, 'hrPercentage (decimal)');
  const convertedPercentage = hrPercentage * 100;
  const formulaResult = (convertedPercentage - 37.182) / 0.6463;
  return formulaResult / 100;
}

/**
 * Converts %VO2max to %HRmax with the Swain equation.
 *
 * @param vO2MaxPercentage - fraction of VO2max, as a decimal
 * @returns fraction of maximum heart rate, as a decimal
 *
 * @see Swain et al. (1994), Med Sci Sports Exerc 26(1):112-116.
 *
 * @example
 * // heart rate fraction that matches 60% of VO2max
 * conversion.swain.percentHrMax(0.6); // ≈ 0.7596
 */
export function percentHrMax(vO2MaxPercentage: number): number {
  check.fraction(vO2MaxPercentage, 'vO2MaxPercentage (decimal)');
  const convertedPercentage = vO2MaxPercentage * 100;
  const formulaResult = (0.6463 * convertedPercentage) + 37.182;
  return formulaResult / 100;
}