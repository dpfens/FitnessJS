/**
 * Shared input validation, so that bad input fails the same way everywhere:
 * `TypeError` for a value of the wrong kind, `RangeError` for a number that is
 * out of range. Nothing returns `0` or `NaN` to signal an error.
 */
import { Gender, PAL } from './enums.js';

export function finite(value: number, name: string): number {
  if (typeof value !== 'number' || Number.isNaN(value)) {
    throw new TypeError(`${name} must be a number, got ${String(value)}`);
  }
  if (!Number.isFinite(value)) {
    throw new RangeError(`${name} must be finite, got ${value}`);
  }
  return value;
}

export function positive(value: number, name: string): number {
  if (finite(value, name) <= 0) {
    throw new RangeError(`${name} must be greater than 0, got ${value}`);
  }
  return value;
}

export function nonNegative(value: number, name: string): number {
  if (finite(value, name) < 0) {
    throw new RangeError(`${name} must not be negative, got ${value}`);
  }
  return value;
}

export function inRange(value: number, min: number, max: number, name: string): number {
  if (finite(value, name) < min || value > max) {
    throw new RangeError(`${name} must be between ${min} and ${max}, got ${value}`);
  }
  return value;
}

/** A proportion written as a decimal, e.g. `0.7` for 70%. */
export function fraction(value: number, name: string): number {
  return inRange(value, 0, 1, name);
}

/** Body height in meters. The upper bound catches values passed in cm or inches. */
export function height(value: number, name = 'height (m)'): number {
  return inRange(value, 0.3, 3, name);
}

/** Body circumference in meters. The upper bound catches values passed in cm. */
export function circumference(value: number, name: string): number {
  return inRange(value, 0.05, 4, name);
}

/** Age in years. */
export function age(value: number): number {
  return inRange(value, 0, 130, 'age (years)');
}

/** Heart rate in beats per minute. */
export function heartRate(value: number, name = 'heart rate (bpm)'): number {
  return inRange(value, 20, 260, name);
}

export function gender(value: Gender): Gender {
  if (value !== Gender.Male && value !== Gender.Female) {
    throw new TypeError(`gender must be Gender.Male or Gender.Female, got ${String(value)}`);
  }
  return value;
}

export function pal(value: PAL): PAL {
  if (PAL[value] === undefined || typeof value !== 'number') {
    throw new TypeError(`pal must be a PAL value, got ${String(value)}`);
  }
  return value;
}
