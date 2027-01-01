import { describe, it, expect } from '@jest/globals';
import * as cardiac from './cardiac.js';

describe('max heart rate estimators', () => {
  it.each([
    ['Astrand', new cardiac.Astrand(), 183.0],
    ['HF', new cardiac.HF(), 180],
    ['Gellish', new cardiac.Gellish(), 179],
    ['Gulati', new cardiac.Gulati(), 170.8],
    ['LM', new cardiac.LM(), 177.86],
    ['Miller', new cardiac.Miller(), 183],
    ['Nes', new cardiac.Nes(), 185.4],
    ['OaklandL', new cardiac.OaklandL(), 180.1],
    ['OaklandNL1', new cardiac.OaklandNL1(), 188.3],
    ['OaklandNL2', new cardiac.OaklandNL2(), 180.6],
    ['RL', new cardiac.RL(), 178.4],
    ['TMS', new cardiac.TMS(), 180],
  ])('%s predicts at age 40 and inverts back', (_name, estimator, expected) => {
    expect(estimator.predict(40)).toBeCloseTo(expected);
    // Compare heart rates, not ages: the non-linear curves give two ages for some rates.
    const hr = estimator.predict(40);
    expect(estimator.predict(estimator.age(hr))).toBeCloseTo(hr);
  });

  it('computes heart rate targets', () => {
    expect(cardiac.karvonen(0.7, 60, 180)).toBeCloseTo(144);
    expect(cardiac.zoladz(180, 50)).toBe(130);
    expect(cardiac.mean_arterial_pressure(80, 120)).toBeCloseTo(93.33);
  });
});
