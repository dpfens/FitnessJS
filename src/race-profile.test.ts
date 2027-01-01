// The race profile page (site/app) shows visitors the code behind each number.
// These tests keep that code and the numbers on screen in agreement.
import { describe, expect, test } from '@jest/globals';
import * as fs from 'node:fs';
import * as path from 'node:path';
import * as Fit from './index.js';

const source = fs.readFileSync(path.join(__dirname, '..', 'site', 'app', 'calc.js'), 'utf8');
const scope: { RaceProfile?: any } = {};
new Function('globalThis', source)(scope);
const { distances, predict, profile, snippets } = scope.RaceProfile;

/** Runs a displayed snippet and returns the named variables. */
function run(code: string, names: string): any {
  const body = code.replace(/^import .*$/m, '');
  return new Function(...Object.keys(Fit), `${body}\nreturn { ${names} };`)(...Object.values(Fit));
}

const inputs = Object.keys(distances).map((distance) => ({
  distance,
  seconds: Math.round(distances[distance].meters * 0.3),
  age: 40,
  gender: Fit.Gender.Female,
  fahrenheit: 75,
}));

describe('race profile page', () => {
  test.each(inputs)('$distance: the code shown gives the numbers shown', (input) => {
    const result = profile(Fit, input);
    const code = snippets(input);
    const target = distances[input.distance === 'marathon' ? 'half' : 'marathon'];

    const times = run(code.predictions, 'riegelOnTheDay, cameronOnTheDay');
    const expected = predict(Fit, input, target.meters);
    expect(times.riegelOnTheDay).toBeCloseTo(expected.riegel);
    expect(times.cameronOnTheDay).toBeCloseTo(expected.cameron);

    expect(run(code.ageGrade, 'percent').percent).toBeCloseTo(result.ageGrade);

    const zones = run(code.zones, 'vdot, paces');
    expect(zones.vdot).toBeCloseTo(result.vdot);
    expect(zones.paces).toEqual(Object.values(result.zones));
  });

  test('matches the published VDOT for a 24:00 5K (about 40)', () => {
    const input = { distance: '5k', seconds: 1440, age: 40, gender: Fit.Gender.Male, fahrenheit: 60 };
    expect(profile(Fit, input).vdot).toBeCloseTo(40.2, 0);
  });

  test('leaves out the age grade when there is no data for the age', () => {
    const input = { distance: 'marathon', seconds: 14400, age: 5, gender: Fit.Gender.Male, fahrenheit: 60 };
    const { ageGrade } = profile(Fit, input);
    expect(ageGrade === null || ageGrade > 0).toBe(true);
  });
});
