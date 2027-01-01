/**
 * Daily water needs.
 *
 * @module
 */
import * as check from '../validation.js';
/**
 * Estimates daily water need from body weight (33 mL per kg).
 *
 * @param weight - weight in kg
 * @returns water in litres per day
 */
export function dailyWaterNeed(weight: number): number {
  check.positive(weight, 'weight (kg)');
	return 0.033 * weight;
}