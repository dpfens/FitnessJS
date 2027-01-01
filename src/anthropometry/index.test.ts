import { describe, it, expect } from '@jest/globals';
import * as anthropometry from './index.js';
import { Segment } from './index.js';

describe('Segment', () => {
  const segment = new Segment(180);

  it('scales body segments from height (Winter, 2009)', () => {
    expect(segment.height_shoulders()).toBeCloseTo(147.24);
    expect(segment.shoulder_width()).toBeCloseTo(46.62);
    expect(segment.hand_length()).toBeCloseTo(19.44);
  });

  it('is inverted by the height_from_* functions', () => {
    expect(anthropometry.height_from_height_eyes(segment.height_eyes())).toBeCloseTo(180);
    expect(anthropometry.height_from_foot_length(segment.foot_length())).toBeCloseTo(180);
  });

  it('rejects a non-positive height', () => {
    expect(() => new Segment(0)).toThrow();
    expect(() => anthropometry.height_from_height_eyes(-1)).toThrow(RangeError);
  });
});
