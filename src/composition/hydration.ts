import * as check from '../validation.js';
/*
@param {Double} weight in kg
@returns {Double} L/day of water
*/
export function dailyWaterNeed(weight: number): number {
  check.positive(weight, 'weight (kg)');
	return 0.033 * weight;
}