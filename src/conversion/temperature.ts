import * as check from '../validation.js';
/**
 * A temperature scale code for {@link TemperatureConverter}: `'C'` Celsius, `'F'` Fahrenheit, `'K'` Kelvin, `'R'` Rankine.
 *
 * @example
 * const scale: conversion.TemperatureUnit = 'F';
 * new TemperatureConverter(212, scale).to('C').val(); // 100
 */
export type TemperatureUnit = 'C' | 'F' | 'K' | 'R';

type ConversionFn = (value: number) => number;

const temperatureTable: Record<TemperatureUnit, Partial<Record<TemperatureUnit, ConversionFn>>> = {
  C: {
    /** Celsius to Fahrenheit. */
    F: (c) => c * 9 / 5 + 32,
    /** Celsius to Kelvin. */
    K: (c) => c + 273.15,
    /** Celsius to Rankine. */
    R: (c) => c * 9 / 5 + 491.67,
  },
  F: {
    /** Fahrenheit to Celsius. */
    C: (f) => (f - 32) * 5 / 9,
    /** Fahrenheit to Kelvin. */
    K: (f) => (f + 459.67) * 5 / 9,
    /** Fahrenheit to Rankine. */
    R: (f) => f + 459.67,
  },
  K: {
    /** Kelvin to Celsius. */
    C: (k) => k - 273.15,
    /** Kelvin to Fahrenheit. */
    F: (k) => k * 9 / 5 - 459.67,
    /** Kelvin to Rankine. */
    R: (k) => k * 9 / 5,
  },
  R: {
    /** Rankine to Celsius. */
    C: (r) => r * 5 / 9 - 273.15,
    /** Rankine to Fahrenheit. */
    F: (r) => r - 459.67,
    /** Rankine to Kelvin. */
    K: (r) => r * 5 / 9,
  },
};

/**
 * Converts temperatures between Celsius, Fahrenheit, Kelvin and Rankine, for example before a heat adjustment that expects °F.
 *
 * `new TemperatureConverter(value, from).to(target).val()`. Values below absolute zero are not rejected. See {@link sport.running.adjustment.temperature}.
 *
 * @example
 * new TemperatureConverter(30, 'C').to('F').val(); // 86
 * new TemperatureConverter(0, 'C').to('K').val(); // ≈ 273.1
 */
export class TemperatureConverter {
  private value: number;
  private currentUnit: TemperatureUnit;
  private targetUnit!: TemperatureUnit;

  /**
   * @param value - temperature to convert
   * @param unit - scale the temperature is expressed in
   *
   * @example
   * const temperature = new conversion.TemperatureConverter(98.6, 'F');
   */
  constructor(value: number, unit: TemperatureUnit) {
    this.value = value;
    this.currentUnit = unit;
  }

  /**
   * Sets the scale to convert to.
   *
   * @param targetUnit - target scale
   * @returns this converter, for chaining
   *
   * @example
   * const temperature = new conversion.TemperatureConverter(98.6, 'F');
   * temperature.to('C').val(); // 37
   */
  to(targetUnit: TemperatureUnit): this {
    this.targetUnit = targetUnit;
    return this;
  }

  /**
   * Performs the conversion.
   *
   * @returns the temperature on the target scale
   * @throws {Error} if a scale is unknown
   *
   * @example
   * new conversion.TemperatureConverter(25, 'C').to('K').val(); // ≈ 298.1
   */
  val(): number {
    check.finite(this.value, 'temperature');
    if (!temperatureTable[this.currentUnit] || !temperatureTable[this.targetUnit]) {
      throw new Error(`Unknown temperature unit: ${this.currentUnit} -> ${this.targetUnit}`);
    }
    if (this.currentUnit === this.targetUnit) {
      return this.value;
    }

    const conversionFunction = temperatureTable[this.currentUnit][this.targetUnit];

    if (!conversionFunction) {
      throw new Error(`Conversion not possible: °${this.currentUnit} -> °${this.targetUnit}`);
    }

    return conversionFunction(this.value);
  }
}