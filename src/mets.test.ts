import { describe, it, expect } from '@jest/globals';
import * as met from './mets.js';

describe('METs', () => {
  it('has one entry per compendium code', () => {
    expect(new Set(met.activities.map((a) => a.code)).size).toBe(met.activities.length);
  });

  it('looks up by code and searches by description', () => {
    expect(met.byCode('01015')?.value).toBe(7.5);
    expect(met.byCode('nope')).toBeNull();
    const results = met.search('Bicycling MOUNTAIN');
    expect(results.map((a) => a.code)).toContain('01009');
    expect(met.search('   ')).toEqual([]);
  });

  it('uses the same calorie factor in both directions', () => {
    const kcal = met.toKCal(8, 70) * 60;
    expect(kcal).toBeCloseTo(588);
    expect(met.estimateMETs(kcal, 70, 1)).toBeCloseTo(8);
    expect(met.estimateKg(kcal, 8, 1)).toBeCloseTo(70);
    expect(met.estimateHours(kcal, 8, 70)).toBeCloseTo(1);
  });
});
