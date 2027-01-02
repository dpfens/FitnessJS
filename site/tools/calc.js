// The logic behind the tools in site/tools. Each one answers with whatever it has
// been told, gets more specific as details are added, and says what the next
// detail would change. It takes the library as an argument, so tests can run it.
//
// Every `next` entry has `measured`: true only when a published figure backs the
// claim about accuracy. Do not add figures that have not been checked.
(function (scope) {
  const LB = 0.45359237;
  const MILE = 1609.344;

  const known = (...values) => values.every((v) => v !== undefined && v !== '' && !Number.isNaN(v));
  const round = (value, step = 1) => Math.round(value / step) * step;
  const median = (values) => {
    const sorted = [...values].sort((a, b) => a - b);
    const mid = Math.floor(sorted.length / 2);
    return sorted.length % 2 ? sorted[mid] : (sorted[mid - 1] + sorted[mid]) / 2;
  };
  const mean = (values) => values.reduce((a, b) => a + b, 0) / values.length;
  const clock = (total) => {
    const s = Math.round(total);
    const h = Math.floor(s / 3600);
    const m = Math.floor((s % 3600) / 60);
    const pad = (n) => String(n).padStart(2, '0');
    return h ? `${h}:${pad(m)}:${pad(s % 60)}` : `${m}:${pad(s % 60)}`;
  };

  // ---------------------------------------------------------------- strength

  const GENERAL = ['Epley', 'Brzycki', 'Landers', 'Lombardi', 'Mayhew', 'OConnor', 'Wathan'];
  const MACHINES = {
    chestPress: { formula: 'ReynoldsCP', error: 2.98 },
    legPress: { formula: 'ReynoldsLP', error: 16.16 },
  };

  /** Input in kg; `units` is only used to write the answer. */
  function strength(Fit, v) {
    if (!known(v.load, v.reps)) return { missing: 'Enter the load and the number of repetitions.' };
    if (!(v.load > 0)) return { missing: 'The load must be more than zero.' };
    if (!Number.isInteger(v.reps) || v.reps < 1 || v.reps > 20) {
      return { missing: 'Use a set of 1 to 20 repetitions. Longer sets say little about maximum strength.' };
    }
    const unit = v.units === 'lb' ? 'lb' : 'kg';
    const show = (kg) => `${Math.round(unit === 'lb' ? kg / LB : kg)} ${unit}`;
    const result = { rows: [], notes: [], next: [] };
    const done = (kg, basis) => {
      result.value = kg;
      result.headline = `About ${show(kg)}`;
      result.basis = basis;
      result.table = [50, 60, 70, 80, 85, 90].map((p) => [`${p}%`, show((kg * p) / 100)]);
      return result;
    };
    if (v.reps === 1) return done(v.load, 'One full repetition to failure is the maximum itself.');

    const hasPerson = known(v.gender, v.age);
    const names = GENERAL.filter((name) => {
      const formula = Fit.strength.getEstimator(name);
      if (name === 'Mayhew' && !hasPerson) return false; // studied on a narrow age band
      return formula.isValid(hasPerson ? v.gender : Fit.Gender.Male, hasPerson ? v.age : 30, v.reps, v.load);
    });
    const estimate = (name) => new (Fit.strength.getEstimator(name))().estimate1RM(v.load, v.reps);
    const values = names.map(estimate);
    let value = median(values);
    let basis = `The middle of ${names.length} general formulas, which range from ${show(Math.min(...values))} to ${show(Math.max(...values))}.`;

    if (v.exercise === 'bench') {
      value = mean([estimate('Mayhew'), estimate('Wathan')]);
      basis = 'The average of the two formulas reported as closest on the bench press (a study of college students, known to us only through summaries).';
    } else if (v.exercise === 'squat') {
      value = estimate('Wathan');
      basis = 'The formula reported as closest on the squat (a study of college students, known to us only through summaries).';
    } else if (v.exercise === 'deadlift') {
      result.notes.push('Summaries of one study report that general formulas underestimate the deadlift by about 10%, so the true maximum may be higher.');
    }

    const machine = MACHINES[v.exercise];
    if (machine && v.reps === 5 && (!known(v.age) || (v.age >= 18 && v.age <= 69))) {
      value = estimate(machine.formula);
      basis = `From a study of adults aged 18 to 69 on this machine. Its standard error was ${show(machine.error)}: about two in three estimates fell within that of the tested maximum.`;
    }

    if (known(v.reps2, v.load2)) {
      if (v.reps2 === v.reps || v.reps2 < 1 || v.reps2 > 20 || !(v.load2 > 0)) {
        result.notes.push('The second set needs a different number of repetitions, from 1 to 20, and a load above zero.');
      } else {
        const own = new Fit.strength.Brzycki().twoSet(v.reps, v.load, v.reps2, v.load2);
        if (own >= Math.max(v.load, v.load2) && own < value * 1.5) {
          value = own;
          basis = 'Worked out from how this person’s repetitions changed between the two loads (Brzycki two-set method).';
        } else {
          result.notes.push('The two sets do not fit together, so the second was ignored. Check that both were taken to failure.');
        }
      }
    }

    if (v.reps > 10) {
      result.notes.push('This is a rough guide: prediction formulas are less accurate above 10 repetitions.');
      result.next.push({ field: 'reps', ask: 'Use a heavier set of 10 or fewer', gain: 'Studies find clearly smaller errors at 10 repetitions or fewer.', measured: true });
    }
    if (machine && v.reps !== 5) {
      result.next.push({ field: 'reps', ask: 'Test a 5-repetition maximum on this machine', gain: `Unlocks an estimate with a published error of ${show(machine.error)}.`, measured: true });
    }
    if (!known(v.exercise)) {
      result.next.push({ field: 'exercise', ask: 'Say which exercise it was', gain: 'Picks formulas that suit the lift. Chest and leg press machines can unlock a published error figure.', measured: false });
    }
    if (!known(v.reps2, v.load2)) {
      result.next.push({ field: 'reps2', ask: 'Add a second set at a different load', gain: 'Fits the estimate to this person instead of an average lifter. How much that helps has not been measured here.', measured: false });
    }
    if (!hasPerson) {
      result.next.push({ field: 'age', ask: 'Add age and sex', gain: 'A small change: it only matters for formulas studied on particular ages, such as 18 to 24.', measured: false });
    }
    result.notes.push('These formulas assume the set was taken to failure with good form.');
    return done(value, basis);
  }

  // ------------------------------------------------------------------ energy

  /** Input in kg, meters and percent body fat. */
  function energy(Fit, v) {
    if (!known(v.gender, v.weight)) return { missing: 'Enter sex and body weight.' };
    if (!(v.weight >= 30 && v.weight <= 300)) return { missing: 'Enter a body weight from 30 to 300 kg (66 to 660 lb).' };
    if (known(v.age) && !(v.age >= 18 && v.age <= 110)) {
      return { missing: 'These equations are for adults. Ask a qualified professional about energy needs under 18.' };
    }
    if (known(v.height) && !(v.height >= 1.2 && v.height <= 2.3)) return { missing: 'Enter a height from 120 to 230 cm (47 to 90 in).' };
    if (known(v.bodyFat) && !(v.bodyFat >= 3 && v.bodyFat <= 65)) return { missing: 'Enter body fat from 3 to 65 percent.' };

    const kcal = (x) => `${round(x, 10)} kcal a day`;
    const { bmr, rmr, tee } = Fit.cardiovascular.energy;
    const result = { rows: [], notes: [], next: [] };
    let value = new rmr.QuickRMREstimator().estimate(v.gender, v.weight);
    let basis = 'A rule of thumb from body weight and sex alone. Treat it as a starting point.';
    result.title = 'Energy used at rest';

    const full = known(v.age, v.height);
    if (full) {
      value = new bmr.MSJ(v.gender).predict(v.age, v.weight, v.height);
      basis = 'Mifflin–St Jeor. A review found it came within 10% of measured resting energy in more adults than the other equations it tested.';
      result.rows.push(['Revised Harris–Benedict, for comparison', kcal(new bmr.RevisedHB(v.gender).predict(v.age, v.weight, v.height))]);
      if (v.age < 19 || v.age > 78) result.notes.push('Mifflin–St Jeor was developed on people aged 19 to 78, so this age is outside what was studied.');
    }
    if (known(v.bodyFat)) {
      const lean = new rmr.KatchMcArdleEstimator().estimate(v.weight * (1 - v.bodyFat / 100));
      if (full) {
        result.rows.push(['Katch–McArdle, from lean mass', kcal(lean)]);
      } else {
        value = lean;
        basis = 'Katch–McArdle, from lean body mass.';
      }
    }
    if (full && known(v.activity)) {
      const total = new tee.AdultTEE(v.gender, v.activity).predict({ age: v.age, weight: v.weight, height: v.height });
      result.rows.unshift(['Resting energy', kcal(value)]);
      result.title = 'Energy used in a day';
      basis = `Includes the activity level chosen. Resting energy underneath it: ${basis}`;
      value = total;
      if (v.age < 19) result.notes.push('The daily total uses adult equations, written for ages 19 and over.');
    }

    if (!full) {
      result.next.push({ field: 'height', ask: 'Add age and height', gain: 'Moves from a rule of thumb to the equation with the best published record.', measured: true });
    }
    if (!known(v.activity)) {
      result.next.push({ field: 'activity', ask: 'Add an activity level (with age and height)', gain: 'Turns resting energy into a total for the whole day.', measured: false });
    }
    if (!known(v.bodyFat)) {
      result.next.push({ field: 'bodyFat', ask: 'Add body fat percentage', gain: 'Adds a view based on lean mass, useful for unusually muscular or lean people. Only as good as the body fat reading.', measured: false });
    }
    result.notes.push('Even good equations can be out by more than 10% for one person. Measured resting energy (indirect calorimetry) is the way to know.');
    result.value = value;
    result.headline = `About ${kcal(value)}`;
    result.basis = basis;
    return result;
  }

  // ------------------------------------------------------------- performance

  const MARATHON = 42195;

  /** Distances in meters, times in seconds, mileage in miles a week. */
  function performance(Fit, v) {
    if (!known(v.distance, v.seconds, v.target)) return { missing: 'Enter a distance, a finish time and the distance to predict.' };
    const swim = v.sport === 'swimming';
    const plausible = (d, t) => d > 0 && t > 0 && d / t <= (swim ? 2.5 : 7.5) && d / t >= (swim ? 0.2 : 0.8);
    if (!plausible(v.distance, v.seconds)) return { missing: 'Check the distance and time: enter the time as mm:ss or h:mm:ss.' };
    if (!(v.target > 0 && v.target <= 100000)) return { missing: 'Enter a distance to predict, up to 100 km.' };

    const { Riegel, Cameron, VV } = Fit.models.aerobic;
    const result = { rows: [], notes: [], next: [] };
    const marathon = !swim && Math.abs(v.target - MARATHON) < 100;
    const hasPerson = known(v.gender, v.age);
    const cohort = () => {
      const female = v.gender === Fit.Gender.Female;
      if (swim) return female ? Riegel.SWIMMINGWOMEN : Riegel.SWIMMINGMEN;
      if (female) return Riegel.RUNNINGWOMEN;
      const band = v.age >= 70 ? '70' : v.age >= 60 ? '60' : v.age >= 50 ? '50' : v.age >= 40 ? '40' : '';
      return Riegel[`RUNNINGMEN${band}`];
    };
    const riegel = (factor) => new Riegel(v.distance, v.seconds, factor).time(v.target);

    let value = riegel();
    let basis = 'Riegel’s formula, which assumes everyone slows by the same amount as races get longer.';
    if (!swim) {
      result.rows.push(['Cameron’s model, for comparison', clock(new Cameron(v.distance / MILE, v.seconds).time(v.target / MILE))]);
    }
    if (hasPerson) {
      result.rows.unshift(['Riegel, same figure for everyone', clock(value)]);
      value = riegel(cohort());
      basis = `Riegel’s formula with a fatigue figure for ${swim ? 'swimmers of this sex' : 'runners of this sex and age group'}.`;
    }

    const second = known(v.distance2, v.seconds2) && plausible(v.distance2, v.seconds2) && v.distance2 !== v.distance;
    if (known(v.distance2, v.seconds2) && !second) result.notes.push('The second race was ignored: it needs a different distance and a believable time.');

    let usedMileage = false;
    if (marathon && known(v.mileage) && v.mileage >= 0 && v.mileage <= 200 && v.distance < MARATHON - 100) {
      usedMileage = true;
      result.rows.unshift(['Riegel, without your training', clock(value)]);
      const first = new VV(v.distance, v.seconds);
      if (second && v.distance2 < MARATHON - 100) {
        value = first.time2(v.mileage, v.distance2, v.seconds2, MARATHON);
        basis = 'A model built on recreational runners, using two races and weekly distance.';
      } else {
        value = first.time(v.mileage);
        basis = 'A model built on recreational runners, using one race and weekly distance.';
      }
    } else if (second) {
      const exponent = Math.log(v.seconds2 / v.seconds) / Math.log(v.distance2 / v.distance);
      if (exponent >= 1 && exponent <= 1.3) {
        result.rows.unshift(['From one race only', clock(value)]);
        value = riegel(exponent);
        basis = `Your own fatigue figure (${exponent.toFixed(3)}), worked out from your two races.`;
      } else {
        result.notes.push('The two races imply an unusual fatigue pattern, so the second was ignored. One may not have been a full effort.');
      }
    }

    if (marathon && !usedMileage) {
      result.notes.push('Be careful: in a study of recreational runners, Riegel predicted marathons at least 10 minutes too fast for half of them.');
      result.next.push({ field: 'mileage', ask: 'Add your weekly distance', gain: 'In that study, adding weekly training made the typical marathon prediction error about 23% smaller than Riegel’s.', measured: true });
    }
    if (marathon && usedMileage && !second) {
      result.next.push({ field: 'distance2', ask: 'Add a second race at another distance', gain: 'In the same study, a second race trimmed the typical error by about another 5%.', measured: true });
    }
    if (!marathon && !second) {
      result.next.push({ field: 'distance2', ask: 'Add a second race at another distance', gain: 'Uses how much you actually slow down, instead of an average. How much that helps has not been measured here.', measured: false });
    }
    if (!hasPerson && !usedMileage && !second) {
      result.next.push({ field: 'age', ask: 'Add age and sex', gain: 'Uses a fatigue figure for a group closer to you. How much that helps has not been measured here.', measured: false });
    }
    if (!usedMileage && (value < 210 || value > 13800)) result.notes.push('Riegel’s formula is meant for efforts of about 3½ to 230 minutes, and this is outside that.');
    result.notes.push('Assumes a similar course and conditions, and training suited to the distance.');
    result.value = value;
    result.headline = `About ${clock(value)}`;
    result.basis = basis;
    return result;
  }

  scope.FitTools = { LB, MILE, MARATHON, clock, strength, energy, performance };
})(globalThis);
