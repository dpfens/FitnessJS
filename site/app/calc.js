// Calculations behind the race profile page. It takes the library as an argument
// (the UMD global `Fit` in the browser), so that tests can run it against the source.
(function (scope) {
  const MILE = 1609.344;
  const distances = {
    mile: { label: '1 mile', short: 'Mile', meters: MILE, event: '1Mile' },
    '5k': { label: '5K', short: '5K', meters: 5000, event: '5kmRoad' },
    '10k': { label: '10K', short: '10K', meters: 10000, event: '10kmRoad' },
    half: { label: 'Half marathon', short: 'Half', meters: 21097.5, event: 'Half.Mar' },
    marathon: { label: 'Marathon', short: 'Marathon', meters: 42195, event: 'Marathon' },
  };
  const zoneNames = ['easy', 'marathon', 'threshold', 'interval'];

  /** Predicted race-day seconds over `meters`, by both models. */
  function predict(Fit, input, meters) {
    const { Riegel, Cameron } = Fit.models.aerobic;
    const from = distances[input.distance].meters;
    const heat = (s) => Fit.sport.running.adjustment.temperature(s, input.fahrenheit);
    return {
      riegel: heat(new Riegel(from, input.seconds).time(meters)),
      cameron: heat(new Cameron(from / MILE, input.seconds).time(meters / MILE)),
    };
  }

  function profile(Fit, input) {
    const { jackDaniels, grading } = Fit.sport.running;
    const from = distances[input.distance];
    const minutes = input.seconds / 60;
    const vdot = jackDaniels.vO2(from.meters / minutes) / jackDaniels.vO2Percentage(minutes);

    let ageGrade = null;
    try {
      const grade = new grading.RunningAgeGrade(input.gender, input.age);
      ageGrade = 100 / grade.normalize(from.event, input.seconds);
    } catch (error) {
      if (!(error instanceof RangeError)) throw error; // no data for this age
    }

    return {
      vdot,
      ageGrade,
      zones: Object.fromEntries(zoneNames.map((name) => [name, jackDaniels[name](vdot)])),
      predictions: Object.entries(distances).map(([key, d]) => ({
        key, ...d, ...predict(Fit, input, d.meters),
      })),
    };
  }

  /** The library calls behind each panel, filled in with the visitor's numbers. */
  function snippets(input) {
    const from = distances[input.distance];
    const to = distances[input.distance === 'marathon' ? 'half' : 'marathon'];
    const gender = input.gender === 0 ? 'Gender.Male' : 'Gender.Female';
    return {
      predictions: `import { models, sport } from 'fitnessjs';

// Your ${from.label} in seconds, predicted over ${to.meters} m
const riegel = new models.aerobic.Riegel(${from.meters}, ${input.seconds}).time(${to.meters});
// Cameron works in miles
const cameron = new models.aerobic.Cameron(${from.meters} / ${MILE}, ${input.seconds})
  .time(${to.meters} / ${MILE});

// Adjusted for a race day at ${input.fahrenheit} °F
const riegelOnTheDay = sport.running.adjustment.temperature(riegel, ${input.fahrenheit});
const cameronOnTheDay = sport.running.adjustment.temperature(cameron, ${input.fahrenheit});`,
      ageGrade: `import { Gender, sport } from 'fitnessjs';

const grade = new sport.running.grading.RunningAgeGrade(${gender}, ${input.age});
const percent = 100 / grade.normalize('${from.event}', ${input.seconds});`,
      zones: `import { sport } from 'fitnessjs';

const { vO2, vO2Percentage, easy, marathon, threshold, interval } = sport.running.jackDaniels;
// VDOT: oxygen cost of your race speed (m/min), over the fraction of VO2max you held
const vdot = vO2(${from.meters} / (${input.seconds} / 60)) / vO2Percentage(${input.seconds} / 60);

// Each is [slowest, fastest] in minutes per km
const paces = [easy(vdot), marathon(vdot), threshold(vdot), interval(vdot)];`,
    };
  }

  scope.RaceProfile = { MILE, distances, zoneNames, predict, profile, snippets };
})(globalThis);
