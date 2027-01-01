import { describe, it, expect } from '@jest/globals';
import { Gender } from '../../enums.js';
import { VO2MaxEstimation, EnergyCostEstimation, vo2Reserve, vo2Target } from './vo2.js';

const male = new VO2MaxEstimation(Gender.Male, 30, 80, 1.8);
const female = new VO2MaxEstimation(Gender.Female, 30, 65, 1.7);

describe('VO2max field tests', () => {
  it('computes Cooper, Leger and Uth estimates', () => {
    // (2800 - 504.9) / 44.73
    expect(male.cooper(2800)).toBeCloseTo(51.31);
    expect(male.leger(12)).toBeCloseTo(27.737);
    expect(male.usop(190, 50)).toBeCloseTo(58.14);
  });

  it('Ebbeling multiplies age by speed and uses 5.98 for males', () => {
    // 15.1 + 21.8*3.5 - 0.327*140 - 0.263*(3.5*30) + 0.00504*(140*30) + 5.98
    expect(male.ebbelingTreadmill(3.5, 140)).toBeCloseTo(45.153, 3);
    expect(female.ebbelingTreadmill(3.5, 140)).toBeCloseTo(39.173, 3);
  });

  it('Cureton applies the age term to males only', () => {
    const bmiTerm = (weight: number, height: number) => 0.84 * (weight / height ** 2);
    const base = 108.94 - 8.41 * 8 + 0.34 * 8 ** 2;
    expect(male.curetonChild(8)).toBeCloseTo(base + 0.21 * 30 - bmiTerm(80, 1.8));
    expect(female.curetonChild(8)).toBeCloseTo(base - bmiTerm(65, 1.7));
  });

  it('computes VO2 reserve targets', () => {
    expect(vo2Reserve(50)).toBeCloseTo(46.5);
    expect(vo2Target(50, 3.5, 0.6)).toBeCloseTo(31.4);
  });
});

describe('VO2max units and published equations', () => {
  it('George treadmill jog test rises with speed and falls with heart rate', () => {
    // 54.07 - 0.1938*80 + 4.47*6 - 0.1453*150 + 7.062
    expect(male.georgeTreadmill(6, 150)).toBeCloseTo(50.653, 3);
    expect(male.georgeTreadmill(7, 150)).toBeGreaterThan(male.georgeTreadmill(6, 150));
  });

  it('Rockport converts body weight to pounds', () => {
    // 30-year-old man, 180 lb, 12:15 mile, 165 bpm
    const walker = new VO2MaxEstimation(Gender.Male, 30, 180 * 0.45359237, 1.8);
    expect(walker.kline(12.25, 165)).toBeCloseTo(47.87, 1);
  });

  it('reports Astrand step and Fox results per kilogram', () => {
    expect(male.astrandStep(140)).toBeCloseTo((3.744 * (85 / 78) * 1000) / 80, 6);
    expect(male.foxErgometry(140)).toBeCloseTo((6300 - 19.26 * 140) / 80, 6);
  });
});

describe('ACSM gross VO2 includes resting metabolism', () => {
  const cost = new EnergyCostEstimation(0.3);

  it.each([
    ['walking', cost.walkingGross(80, 0.05), 8 + 7.2 + 3.5],
    ['running', cost.runningGross(200, 0.05), 40 + 9 + 3.5],
    ['leg ergometry', cost.legErgometryGross(70, 700), 18 + 7],
    ['arm ergometry', cost.armErgometryGross(70, 350), 15 + 3.5],
    ['stepping', cost.steppingGross(24), 4.8 + 1.33 * 1.8 * 0.3 * 24 + 3.5],
  ])('%s', (_name, actual, expected) => {
    expect(actual).toBeCloseTo(expected);
  });
});
