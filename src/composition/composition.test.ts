import { describe, it, expect } from '@jest/globals';
import { Gender } from '../enums.js';
import * as density from './density.js';
import * as fat from './fat.js';
import * as ideal from './ideal.js';
import * as mass from './mass.js';
import * as stature from './stature.js';
import { bai, bsi, whr, whtr, sbsi, BmiStrategy, BmiPrimeStrategy } from './indices.js';
import { MostellerStrategy, DuboisStrategy, BoydStrategy } from './surface-area.js';

describe('indices', () => {
  it('BMI Prime is 1 at a BMI of 25 by default', () => {
    expect(new BmiPrimeStrategy().calculate({ height: 2, weight: 100 })).toBe(1);
  });

  it('computes BMI and waist-to-hip ratio', () => {
    expect(new BmiStrategy().calculate({ height: 1.8, weight: 80 })).toBeCloseTo(24.69);
    expect(whr(0.8, 1)).toBeCloseTo(0.8);
  });

  it('BAI takes hip circumference in meters', () => {
    expect(bai(1.7, 1)).toBeCloseTo(27.11, 1);
  });

  it('BSI matches the ABSI definition (waist and height in meters)', () => {
    expect(bsi(1.75, 25, 0.85)).toBeCloseTo(0.85 / (25 ** (2 / 3) * Math.sqrt(1.75)), 6);
  });
});

describe('units', () => {
  it('waist-to-height ratio is dimensionless', () => {
    expect(whtr(0.81, 1.8)).toBeCloseTo(0.45);
  });

  it('SBSI takes circumferences in meters', () => {
    const value = sbsi({
      height: 1.75, bsa: 1.9, verticalTrunkCircumference: 1.6, waistCircumference: 0.9,
    });
    expect(value).toBeCloseTo((1.75 ** 1.75 * 90 ** (5 / 6)) / (1.9 * 160), 8);
  });

  it('stature functions take and return meters', () => {
    const params = { gender: Gender.Male, femurLength: 0.45 };
    expect(new stature.AmericanWhiteStatureEstimator().estimate(params)).toBeCloseTo(1.6993, 4);
    expect(stature.universalStature(1.65, 40)).toBeCloseTo(1.76881, 5);
  });
});

describe('bioelectrical impedance', () => {
  const adult = { gender: Gender.Female, age: 40, height: 1.65, weight: 90, resistance: 500 };

  it('Segal obese female gives a plausible fat-free mass', () => {
    // 0.00091186*165^2 - 0.01466*500 + 0.2999*90 - 0.07012*40 + 9.37938
    expect(new mass.FfmAdultObeseEstimator().estimate(adult)).toBeCloseTo(51.06, 2);
  });
});

describe('surface area', () => {
  const params = { gender: Gender.Male, height: 1.8, weight: 80 };

  it('Boyd uses a base-10 logarithm', () => {
    const expected = 0.0333 * 80 ** (0.6157 - 0.0188 * Math.log10(80)) * 180 ** 0.3;
    expect(new BoydStrategy().calculate(params)).toBeCloseTo(expected, 8);
    expect(expected).toBeCloseTo(2.0, 1);
  });

  it('computes Mosteller and DuBois', () => {
    expect(new MostellerStrategy().calculate(params)).toBeCloseTo(2.0);
    expect(new DuboisStrategy().calculate(params)).toBeCloseTo(2.0, 1);
  });
});

describe('body fat', () => {
  it('converts density with Siri', () => {
    expect(new fat.SiriFatEstimator().estimate({ bd: 1.06 })).toBeCloseTo(0.1698, 4);
  });

  it('adult BMI equation (Deurenberg) increases with age', () => {
    const estimator = new fat.AdultBmiFatEstimator();
    const params = { age: 30, weight: 81, height: 1.8 }; // BMI 25
    expect(estimator.estimate({ ...params, gender: Gender.Male })).toBeCloseTo(0.207);
    expect(estimator.estimate({ ...params, gender: Gender.Female })).toBeCloseTo(0.315);
  });

  it('waistFat returns a fraction like the other estimators', () => {
    expect(fat.waistFat(Gender.Male, 80, 0.85)).toBeCloseTo(0.1479, 3);
  });
});

describe('skinfolds', () => {
  it('density estimators return g/cc', () => {
    const d = new density.Density(
      Gender.Male, 25, 80, new density.SkinfoldDensityWhiteMaleEstimator(),
    );
    expect(d.skinfoldDb(40)).toBeCloseTo(1.0724, 4);
  });

  it('child and collegiate estimators return a body fat fraction', () => {
    const params = { gender: Gender.Male, age: 20, sum: 40 };
    expect(new density.SkinfoldDensityChildEstimator().estimateFat(params)).toBeCloseTo(0.304);
    expect(
      new density.SkinfoldDensityCollegiateAthleteWhiteEstimator().estimateFat(params),
    ).toBeCloseTo(0.12526);
    expect(
      new density.SkinfoldDensityCollegiateAthleteBlackEstimator().estimateFat(params),
    ).toBeCloseTo(0.10528);
  });

  it('body volume is in litres, with residual and gut volume in mL', () => {
    const d = new density.Density(Gender.Male, 30, 80);
    expect(d.bodyVol(3, 1200, 100)).toBeCloseTo(75.7);
    expect(d.bodyVol(3, 1200)).toBeCloseTo(75.7);
  });
});

describe('ideal weight takes height in metres', () => {
  const estimate = (e: ideal.IdealWeightEstimator, gender: Gender, height: number) =>
    new ideal.Ideal(e, gender, height).estimate();
  const fiveTen = 70 * 0.0254;

  it.each([
    ['Hamwi', new ideal.HamwiEstimator(), 75],
    ['Devine', new ideal.DevineEstimator(), 73],
    ['Robinson', new ideal.RobinsonEstimator(), 71],
    ['Miller', new ideal.MillerEstimator(), 70.3],
  ])('%s, 5 ft 10 in male', (_name, estimator, expected) => {
    expect(estimate(estimator, Gender.Male, fiveTen)).toBeCloseTo(expected, 3);
  });

  it('subtracts below 5 ft instead of wrapping around', () => {
    // 1.50 m is 0.945 in under 5 ft
    expect(estimate(new ideal.DevineEstimator(), Gender.Female, 1.5)).toBeCloseTo(43.33, 1);
  });

  it('computes Willoughby weight (kg) and waist (m) from metres', () => {
    expect(ideal.willoughbyWeight(fiveTen)).toBeCloseTo(81.63, 1);
    expect(ideal.willoughbyWaist(fiveTen)).toBeCloseTo(0.815, 3);
  });
});

describe('skinfold density', () => {
  it('matches the Jackson, Pollock and Ward three-site equation for women', () => {
    const estimator = new density.SkinfoldDensityWhiteFemaleAnorexicEstimator();
    const result = estimator.estimate({ gender: Gender.Female, age: 30, sum: 30 });
    expect(result).toBeCloseTo(1.0675991, 7);
  });
});
