/**
 * Unit and temperature conversion, and the Swain relation between percentage of maximum heart rate and of VO2max.
 *
 * | To convert | Use |
 * |---|---|
 * | Length, mass, speed, pace, energy and other units | {@link UnitConverter} |
 * | Celsius, Fahrenheit, Kelvin, Rankine | {@link TemperatureConverter} |
 * | %HRmax and %VO2max | {@link conversion.swain} |
 *
 * The formula modules take metric inputs, so convert imperial values first.
 *
 * @module
 */
export { UnitConverter } from './system.js'
export * as swain from './swain.js'
export {TemperatureConverter } from './temperature.js'
export type { TemperatureUnit } from './temperature.js'