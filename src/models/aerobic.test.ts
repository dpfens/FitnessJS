import { describe, it, expect } from '@jest/globals';
import { Riegel, Cameron, VV } from './aerobic.js';

describe('Riegel', () => {
  const model = new Riegel(10000, 2400);

  it('predicts time and inverts to distance', () => {
    expect(model.time(21097.5)).toBeCloseTo(2400 * 2.10975 ** 1.06);
    expect(model.distance(model.time(21097.5))).toBeCloseTo(21097.5);
  });
});

describe('Cameron', () => {
  it('takes distance in miles', () => {
    expect(new Cameron(5, 1800).time(26.2)).toBeCloseTo(10599, 0);
  });
});

describe('Vickers-Vertosick', () => {
  const model = new VV(5000, 1200);

  it('one-race model uses a 1.07 Riegel exponent and weekly miles', () => {
    const riegelVelocity = 42195 / (1200 * (42195 / 5000) ** 1.07);
    const velocity = 0.16018617 + 0.83076202 * riegelVelocity + 0.06423826 * 4;
    expect(model.time(40)).toBeCloseTo(42195 / velocity, 3);
  });

  it('gives a 20-minute 5K runner on 40 miles a week a marathon near 3:25', () => {
    expect(model.time(40)).toBeGreaterThan(3.25 * 3600);
    expect(model.time(40)).toBeLessThan(3.6 * 3600);
  });
});
