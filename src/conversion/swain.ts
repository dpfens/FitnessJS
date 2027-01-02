/**
 * The Swain equation linking percentage of maximum heart rate and percentage of VO2max.
 *
 * `%HRmax = 0.6463 × %VO2max + 37.182`, percentages written here as whole numbers; the functions take and return decimals. Source: Swain et al. (1994), *Med Sci Sports Exerc* 26:112–116 (**unverified**). An average relationship; individuals differ by several points.
 *
 * @module
 */
import * as check from '../validation.js';
/**
 * The percentage of VO2max that a percentage of maximum heart rate corresponds to, by Swain.
 *
 * `%VO2max = (%HRmax − 37.182) / 0.6463`. Below about 37% HRmax the result is negative and meaningless. Fitted during exercise, so it does not apply at rest.
 *
 * @param hrPercentage - Fraction of maximum heart rate, such as 0.75.
 * @returns Fraction of VO2max.
 *
 * @example
 * percentVO2Max(0.75); // ≈ 0.5851
 */
export function percentVO2Max(hrPercentage: number): number {
  check.inRange(hrPercentage, 0, 1.1, 'hrPercentage (decimal)');
  const convertedPercentage = hrPercentage * 100;
  const formulaResult = (convertedPercentage - 37.182) / 0.6463;
  return formulaResult / 100;
}

/**
 * The percentage of maximum heart rate to aim for to work at a percentage of VO2max, by Swain.
 *
 * `%HRmax = 0.6463 × %VO2max + 37.182`.
 *
 * @param vO2MaxPercentage - Fraction of VO2max.
 * @returns Fraction of maximum heart rate.
 *
 * @example
 * percentHrMax(0.6); // 0.7596
 */
export function percentHrMax(vO2MaxPercentage: number): number {
  check.fraction(vO2MaxPercentage, 'vO2MaxPercentage (decimal)');
  const convertedPercentage = vO2MaxPercentage * 100;
  const formulaResult = (0.6463 * convertedPercentage) + 37.182;
  return formulaResult / 100;
}