import { describe, it, expect } from '@jest/globals';
import { Gender } from '../../enums.js';
import { temperature } from './adjustment.js';
import { RunningAgeGrade } from './grading.js';
import * as jackDaniels from './jackdaniels.js';
import { hrPace } from './pace.js';

describe('temperature adjustment', () => {
  it.each([
    [50, 1200],
    [60, 1200],
    [70, 1218],
    [72.5, 1222.5],
    [100, 1272],
  ])('adjusts a 1200 s performance at %d F', (fahrenheit, expected) => {
    expect(temperature(1200, fahrenheit)).toBeCloseTo(expected);
  });

  it('rejects temperatures beyond the published table', () => {
    expect(() => temperature(1200, 101)).toThrow(RangeError);
  });
});

describe('Jack Daniels', () => {
  it('computes the sustainable fraction of VO2max', () => {
    expect(jackDaniels.vO2Percentage(30)).toBeCloseTo(0.93, 2);
    expect(jackDaniels.vO2Percentage(180)).toBeCloseTo(0.82, 2);
  });

  it('relates velocity and VO2', () => {
    expect(jackDaniels.vO2(250)).toBeCloseTo(47.46, 1);
  });

  it('returns training paces in min/km', () => {
    const [slow, fast] = jackDaniels.marathon(50);
    expect(slow).toBeCloseTo(4.84, 2);
    expect(fast).toBeCloseTo(4.42, 2);
  });

  // Published paces in seconds, from data/VDOT/VDOT-intensity.csv:
  // [VDOT, easy per km, marathon per mile, threshold per km]
  it.each([
    [30, 472, 661, 384],
    [40, 379, 526, 306],
    [50, 318, 437, 255],
    [60, 275, 374, 220],
    [70, 242, 328, 194],
  ])('brackets the published VDOT %d paces', (vdot, easyKm, marathonMile, thresholdKm) => {
    const within = (range: number[], secondsPerKm: number) => {
      const [slow, fast] = range.map((minutes) => minutes * 60);
      // The table is rounded to whole seconds.
      expect(secondsPerKm).toBeLessThanOrEqual(slow + 1);
      expect(secondsPerKm).toBeGreaterThanOrEqual(fast - 1);
    };
    within(jackDaniels.easy(vdot), easyKm);
    within(jackDaniels.marathon(vdot), marathonMile / 1.609344);
    within(jackDaniels.threshold(vdot), thresholdKm);
  });

  it('inverts the oxygen cost equation', () => {
    expect(jackDaniels.vO2(jackDaniels.velocityAtVO2(45))).toBeCloseTo(45, 8);
  });

  it('paces by heart rate using the same cost equation', () => {
    const metersPerMinute = 1000 / hrPace(0.8, 50);
    expect(jackDaniels.vO2(metersPerMinute)).toBeCloseTo(((80 - 37.182) / 64.63) * 50, 6);
  });
});

describe('age grading', () => {
  it('returns the ratio of a time to the age standard', () => {
    const grade = new RunningAgeGrade(Gender.Male, 30);
    expect(grade.normalize('5km', 900)).toBeCloseTo(1.186, 2);
    expect(() => grade.normalize('nope', 900)).toThrow('Unknown running age-grade event');
  });

  it('throws outside the supported ages', () => {
    expect(() => new RunningAgeGrade(Gender.Male, 101).normalize('5km', 900)).toThrow(RangeError);
  });
});
