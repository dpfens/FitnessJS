import * as check from '../validation.js';
/**
 * Converts %HRmax to %VO2max with the Swain equation.
 *
 * @param hrPercentage - fraction of maximum heart rate, as a decimal
 * @returns fraction of VO2max, as a decimal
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
 */
export function percentHrMax(vO2MaxPercentage: number): number {
  check.fraction(vO2MaxPercentage, 'vO2MaxPercentage (decimal)');
  const convertedPercentage = vO2MaxPercentage * 100;
  const formulaResult = (0.6463 * convertedPercentage) + 37.182;
  return formulaResult / 100;
}