import { describe, it, expect } from '@jest/globals';
import { Gender } from '../enums.js';
import { Abadie, Compare, Jump, Mayhew, Brzycki, estimate1RM, estimators } from './index.js';

describe('Compare', () => {
  it('computes Wilks', () => {
    expect(new Compare(Gender.Male, 83).wilks(200)).toBeCloseTo(133.5, 1);
  });

  it('Sinclair (2025-2028) multiplies the squared log by A', () => {
    const exponent = 0.700767819 * Math.log10(83 / 201.159) ** 2;
    expect(new Compare(Gender.Male, 83).sinclair(300)).toBeCloseTo(300 * 10 ** exponent);
  });

  it('Sinclair leaves the total unchanged above the reference body weight', () => {
    expect(new Compare(Gender.Male, 210).sinclair(300)).toBe(300);
  });
});

describe('Jump power (70 kg, 1.75 m, 0.5 m jump)', () => {
  const jump = new Jump(70, 1.75);

  it.each([
    ['Lewis', jump.lewis(0.5), Math.sqrt(4.9) * 70 * Math.sqrt(0.5) * 9.81],
    ['Harman average', jump.harman(0.5), 21.2 * 50 + 23 * 70 - 1393],
    ['Harman peak', jump.harman(0.5, true), 61.9 * 50 + 36 * 70 - 1822],
    ['Johnson-Bahamonde average', jump.jb(0.5), 43.8 * 50 + 32.7 * 70 - 16.8 * 175 + 431],
    ['Johnson-Bahamonde peak', jump.jb(0.5, true), 78.6 * 50 + 60.3 * 70 - 15.3 * 175 - 1308],
    ['Sayers', jump.sayer(0.5), 60.7 * 50 + 45.3 * 70 - 2055],
  ])('%s', (_name, actual, expected) => {
    expect(actual).toBeCloseTo(expected);
  });
});

describe('Published constants', () => {
  it('Abadie matches the equation published in pounds', () => {
    const lb = 0.45359237;
    expect(new Abadie().estimate1RM(30, 8)).toBeCloseTo((7.24 + 1.05 * (30 / lb)) * lb, 9);
  });

  it('Siff powerlifting uses the powerlifting constants', () => {
    expect(new Compare(Gender.Male, 83).siffPower()).toBeCloseTo(1270.4 - 172970 * 83 ** -1.3925, 9);
  });
});

describe('1RM', () => {
  it('computes a named estimate', () => {
    expect(estimate1RM('Brzycki', Gender.Male, 28, 8, 100)).toBeCloseTo(124.16, 1);
    expect(new Brzycki().twoSet(8, 100, 3, 115)).toBeCloseTo(121);
  });

  it('refuses inputs outside a formula\'s range', () => {
    expect(() => estimate1RM('Lombardi', Gender.Male, 28, 12, 100)).toThrow();
  });

  it('rejects rep counts where a formula breaks down', () => {
    expect(() => new Brzycki().estimate1RM(100, 40)).toThrow(RangeError);
  });

  it.each(estimators.map((e) => [e.formulaName, e] as const))(
    '%s estimateWeight inverts estimate1RM',
    (_name, Estimator) => {
      const estimator = new Estimator();
      if (!('estimateWeight' in estimator)) return;
      const inverse = estimator as unknown as { estimateWeight(m: number, r: number): number };
      expect(inverse.estimateWeight(estimator.estimate1RM(100, 8), 8)).toBeCloseTo(100, 6);
    },
  );

  it('Mayhew football regression returns kg', () => {
    expect(new Mayhew().football(20)).toBeCloseTo((226.7 + 7.1 * 20) * 0.45359237);
  });
});
