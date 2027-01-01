import { describe, it, expect } from '@jest/globals';
import { Gender, PAL } from '../../enums.js';
import { HB, MSJ } from './bmr.js';
import { KatchMcArdleEstimator, CunninghamEstimator } from './rmr.js';
import { AdultTEE } from './tee.js';
import { PandolfStrategy, SanteeStrategy } from './terrain.js';

describe('BMR and RMR', () => {
  it('computes basal metabolic rate', () => {
    expect(new MSJ(Gender.Male).predict(30, 80, 1.8)).toBeCloseTo(1781.6);
    expect(new HB(Gender.Female).predict(30, 65, 1.7)).toBeCloseTo(1450.88, 1);
  });

  it('computes resting metabolic rate from lean mass', () => {
    expect(new KatchMcArdleEstimator().estimate(60)).toBeCloseTo(1666);
    expect(new CunninghamEstimator().estimate(60)).toBeCloseTo(1820);
  });
});

describe('TEE', () => {
  const tee = new AdultTEE(Gender.Male, PAL.Sedentary);

  it('computes adult total energy expenditure', () => {
    expect(tee.predict({ age: 30, weight: 80, height: 1.8 })).toBeCloseTo(2620.18);
  });

  it('returns kcal per minute for an activity', () => {
    expect(tee.fromActivity(75, 6)).toBeCloseTo(7.875);
  });
});

describe('load carriage', () => {
  const params = { weight: 70, load: 10, speed: 1.4, terrain: 1.2, slope: 0.03 };

  it('Pandolf uses 0.35 * speed * grade, with grade in percent', () => {
    // 1.5*70 + 2*80*(10/70)^2 + 1.2*80*(1.5*1.4^2 + 0.35*1.4*3)
    expect(new PandolfStrategy().estimate(params)).toBeCloseTo(531.625, 2);
  });

  it('Santee matches Pandolf on level and uphill ground', () => {
    const santee = new SanteeStrategy();
    expect(santee.estimate(params)).toBeCloseTo(new PandolfStrategy().estimate(params));
    expect(santee.estimate({ ...params, slope: 0 })).toBeCloseTo(390.505, 2);
  });

  it('Santee applies its correction downhill', () => {
    const downhill = { ...params, slope: -0.05 };
    const grade = -5;
    const correction =
      1.2 * ((grade * 80 * 1.4) / 3.5 - (80 * (grade + 6) ** 2) / 70 + 25 * 1.4 ** 2);
    expect(new SanteeStrategy().estimate(downhill)).toBeCloseTo(
      new PandolfStrategy().estimate(downhill) - correction,
    );
  });
});
