/**
 * A rough daily water target from body weight.
 *
 * @module
 */
import * as check from '../validation.js';
/**
 * Daily water need estimated as 33 mL per kg of body weight, returned in liters.
 *
 * A starting point for a healthy adult at rest in a mild climate. Heat, exercise, pregnancy and illness change the need, and people with kidney, heart or liver conditions may be told to limit fluids. **Not medical advice.**
 *
 * **Unverified:** a common rule of thumb with no primary source identified.
 *
 * @param weight - Body weight in kg.
 * @returns Water in liters per day.
 * @throws {RangeError} If weight is not greater than 0.
 *
 * @example
 * dailyWaterNeed(70); // 2.31
 */
export function dailyWaterNeed(weight: number): number {
  check.positive(weight, 'weight (kg)');
	return 0.033 * weight;
}