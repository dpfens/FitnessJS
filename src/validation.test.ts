import { describe, it, expect } from '@jest/globals';
import * as Fit from './index.js';

const { Gender } = Fit;

describe('invalid input', () => {
  const cases: [string, () => unknown][] = [
    ['height in cm', () => new Fit.cardiovascular.energy.bmr.MSJ(Gender.Male).predict(30, 80, 180)],
    ['gender as a string', () => new Fit.cardiovascular.energy.bmr.MSJ('female' as never)],
    ['NaN weight', () => new Fit.composition.surfaceArea.MostellerStrategy()
      .calculate({ gender: Gender.Male, height: 1.8, weight: NaN })],
    ['waist in cm', () => Fit.composition.indices.whtr(80, 1.8)],
    ['negative distance', () => new Fit.models.aerobic.Riegel(-5000, 1200)],
    ['invalid date', () => Fit.utilities.dateDelta(new Date('x'), new Date(), 'days')],
  ];

  it.each(cases)('throws for %s', (_name, call) => {
    expect(call).toThrow(/must|finite/);
  });
});
