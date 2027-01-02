// The tools in site/tools answer with what they have and say what more detail adds.
import { describe, expect, test } from '@jest/globals';
import * as fs from 'node:fs';
import * as path from 'node:path';
import * as Fit from './index.js';

const source = fs.readFileSync(path.join(__dirname, '..', 'site', 'tools', 'calc.js'), 'utf8');
const scope: { FitTools?: any } = {};
new Function('globalThis', source)(scope);
const { strength, energy, performance, MARATHON } = scope.FitTools;
const fields = (result: any): string[] => result.next.map((step: any) => step.field);

describe('strength tool', () => {
  const set = { load: 100, reps: 8 };

  test('answers from one set and offers the rest', () => {
    const result = strength(Fit, set);
    expect(result.value).toBeGreaterThan(120);
    expect(result.value).toBeLessThan(130);
    expect(fields(result)).toEqual(['exercise', 'reps2', 'age']);
    expect(result.table).toHaveLength(6);
  });

  test('gets more specific with the exercise and a second set', () => {
    expect(strength(Fit, { ...set, exercise: 'squat' }).value).toBeCloseTo(new Fit.strength.Wathan().estimate1RM(100, 8));
    expect(strength(Fit, { ...set, reps2: 3, load2: 115 }).value).toBeCloseTo(121);
  });

  test('uses the machine study only for a 5-repetition set', () => {
    const five = strength(Fit, { load: 100, reps: 5, exercise: 'legPress' });
    expect(five.value).toBeCloseTo(new Fit.strength.ReynoldsLP().estimate1RM(100, 5));
    expect(five.basis).toContain('16 kg');
    expect(fields(strength(Fit, { ...set, exercise: 'legPress' }))).toContain('reps');
  });

  test('says what is missing or out of range', () => {
    expect(strength(Fit, {}).missing).toBeDefined();
    expect(strength(Fit, { load: 100, reps: 30 }).missing).toBeDefined();
    expect(strength(Fit, { load: 100, reps: 1 }).value).toBe(100);
  });
});

describe('energy tool', () => {
  const person = { gender: Fit.Gender.Female, weight: 65 };

  test('cascades from a rule of thumb to a daily total', () => {
    expect(energy(Fit, person).value).toBe(65 * 22);
    const detailed = { ...person, age: 30, height: 1.68 };
    const rest = energy(Fit, detailed).value;
    expect(rest).toBeCloseTo(new Fit.cardiovascular.energy.bmr.MSJ(person.gender).predict(30, 65, 1.68));
    expect(energy(Fit, { ...detailed, activity: Fit.PAL.Active }).value).toBeGreaterThan(rest);
  });

  test('does not answer for children', () => {
    expect(energy(Fit, { ...person, age: 12 }).missing).toMatch(/adults/);
  });
});

describe('time predictor', () => {
  const race = { sport: 'running', distance: 5000, seconds: 1500, target: 10000 };

  test('answers from one result', () => {
    expect(performance(Fit, race).value).toBeCloseTo(3127, 0);
  });

  test('uses training and a second race for a marathon', () => {
    const one = { ...race, target: MARATHON };
    expect(performance(Fit, one).next[0].field).toBe('mileage');
    const trained = performance(Fit, { ...one, mileage: 30 });
    expect(trained.value).toBeCloseTo(new Fit.models.aerobic.VV(5000, 1500).time(30));
    expect(fields(trained)).toEqual(['distance2']);
    const two = performance(Fit, { ...one, mileage: 30, distance2: 10000, seconds2: 3120 });
    expect(two.value).toBeCloseTo(new Fit.models.aerobic.VV(5000, 1500).time2(30, 10000, 3120));
  });

  test('fits a personal fatigue figure from two results', () => {
    const result = performance(Fit, { ...race, target: 21097.5, distance2: 10000, seconds2: 3150 });
    expect(result.basis).toContain('two races');
  });
});
