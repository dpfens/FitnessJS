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
    expect(slow).toBeCloseTo(hrPace(0.8, 50));
    expect(slow).toBeCloseTo(6.34, 2);
    expect(fast).toBeCloseTo(5.68, 2);
  });
});

describe('age grading', () => {
  it('returns the ratio of a time to the age standard', () => {
    const grade = new RunningAgeGrade(Gender.Male, 30);
    expect(grade.normalize('5km', 900)).toBeCloseTo(1.186, 2);
    expect(() => grade.normalize('nope', 900)).toThrow('Unknown running age-grade event');
  });

  it('returns 0 outside the supported ages', () => {
    expect(new RunningAgeGrade(Gender.Male, 101).normalize('5km', 900)).toBe(0);
  });
});
