import { describe, it, expect } from '@jest/globals';
import { UnitConverter } from './system.js';
import { TemperatureConverter } from './temperature.js';
import { percentHrMax, percentVO2Max } from './swain.js';

const convert = (value: number, from: string, to: string) =>
  new UnitConverter(value, from).to(to).val();

describe('UnitConverter', () => {
  it.each([
    [1, 'kg', 'lb', 2.2046226],
    [10, 'mph', 'kph', 16.09344],
    [1, 'miles', 'km', 1.609344],
    [35, 'mL/kg/min', 'MET', 10],
    [1, 'MET', 'mL/kg/min', 3.5],
    [1, 'MET', 'kcal/kg/hr', 1],
    [1, 'yards^2', 'feet^2', 9],
    [1, 'N', 'lbf', 0.22481],
    [120, 's', 'minutes', 2],
    [1500, 'ms', 'seconds', 1.5],
    [1, 'acres', 'm^2', 4046.86],
    [500, 'mL', 'L', 0.5],
    [1, 'km^2', 'hare', 100],
  ])('%d %s -> %s', (value, from, to, expected) => {
    expect(convert(value, from, to)).toBeCloseTo(expected, 2);
  });

  // 10 min/mile expressed in every other pace unit
  it.each([
    ['min/km', 6.21371192],
    ['hour/km', 0.10356187],
    ['s/m', 0.37282272],
    ['min/m', 0.00621371],
    ['s/100m', 37.2822715],
    ['s/ft', 0.11363636],
    ['min/ft', 0.00189394],
    ['s/yd', 0.34090909],
    ['s/100yd', 34.090909],
  ])('converts pace to and from %s', (unit, expected) => {
    expect(convert(10, 'min/mile', unit)).toBeCloseTo(expected, 6);
    expect(convert(expected, unit, 'min/mile')).toBeCloseTo(10, 4);
  });

  it('rejects unknown and incompatible units', () => {
    expect(() => convert(1, 'kg', 'furlongs')).toThrow('Unknown unit');
    expect(() => convert(1, 'kg', 'm')).toThrow('not possible');
  });
});

describe('temperature and Swain', () => {
  it('converts temperatures', () => {
    expect(new TemperatureConverter(100, 'C').to('F').val()).toBeCloseTo(212);
    expect(new TemperatureConverter(32, 'F').to('K').val()).toBeCloseTo(273.15);
  });

  it('inverts %HRmax and %VO2max', () => {
    expect(percentVO2Max(percentHrMax(0.6))).toBeCloseTo(0.6);
  });
});
