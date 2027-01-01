import { describe, it, expect } from '@jest/globals';
import { Gender } from '../../enums.js';
import * as rv from './rv.js';

const male = { gender: Gender.Male, age: 30, height: 1.75, weight: 75, bsa: 1.9 };
const female = { ...male, gender: Gender.Female };

describe('residual volume (litres)', () => {
  it('Black', () => {
    expect(new rv.BlackResidualVolumeEstimator().estimate(male)).toBeCloseTo(1.677);
  });

  it('Berglund female uses height in cm', () => {
    expect(new rv.BerglundResidualVolumeEstimator().estimate(female)).toBeCloseTo(1.48);
    expect(new rv.BerglundResidualVolumeEstimator().estimate(male)).toBeCloseTo(1.46);
  });

  it.each(Object.entries(rv).filter(([name]) => name.endsWith('Estimator')))(
    '%s gives a physiologically plausible adult value',
    (_name, Estimator) => {
      const estimator = new (Estimator as new () => rv.ResidualVolumeEstimator<typeof male>)();
      for (const params of [male, female]) {
        const litres = estimator.estimate(params);
        expect(litres).toBeGreaterThan(0.5);
        expect(litres).toBeLessThan(2.5);
      }
    },
  );
});
