/**
 * VO2max from field, step, walking and treadmill tests, and the oxygen cost of walking, running, cycling and stepping.
 *
 * **Not medical advice.** Maximal and submaximal exercise tests carry risk; people with symptoms or heart, lung or metabolic disease need medical clearance first.
 *
 * ## Choosing a test
 *
 * Pick the test you can actually run on someone like your subject. Values from different tests are not interchangeable, so retest with the same one.
 *
 * | You can do | Method | Studied in |
 * |---|---|---|
 * | 12-minute run | {@link VO2MaxEstimation.cooper} | healthy adults |
 * | 1-mile walk | {@link VO2MaxEstimation.kline} | adults, suits low fitness |
 * | 1-mile run, children | {@link VO2MaxEstimation.curetonChild} | ages 8 to 17 |
 * | 20 m shuttle run | {@link VO2MaxEstimation.leger} | ages 8 to 19 |
 * | Treadmill to exhaustion | {@link VO2MaxEstimation.bruceMale}, {@link VO2MaxEstimation.bruceFemale}, {@link VO2MaxEstimation.balke} | adults |
 * | Submaximal treadmill | {@link VO2MaxEstimation.ebbelingTreadmill}, {@link VO2MaxEstimation.treadmillSubmaxSingleStage} | low-risk adults |
 * | Step test | {@link VO2MaxEstimation.qcStep}, {@link VO2MaxEstimation.astrandStep} | young adults |
 * | No exercise, heart rates only | {@link VO2MaxEstimation.usop} | well-trained men |
 * | A race result | {@link VO2MaxEstimation.gilbertDaniels} | runners |
 *
 * {@link EnergyCostEstimation} answers the reverse question: how much oxygen a given activity uses.
 *
 * @module
 */
import * as check from '../../validation.js';
import { Gender } from "../../enums.js";

const KG_PER_LB = 0.45359237;

/**
 * VO2max from a fitness test for one person, with one method per test protocol.
 *
 * Create it with sex, age (years), weight (kg) and height (m), then call the method for the test you ran. All results are in mL/kg/min. See the {@link cardiovascular.vo2 | table of tests}.
 *
 * @example
 * const subject = new VO2MaxEstimation(Gender.Male, 30, 75, 1.78);
 * subject.cooper(2800); // ≈ 51.31
 */
export class VO2MaxEstimation {
  private gender: Gender;
  private age: number;
  private weight: number;
  private height: number;

  /**
   * @param gender - biological sex used to select the regression coefficients
   * @param age - age in years
   * @param weight - weight in kg
   * @param height - height in meters
   *
   * @example
   * // gender, age in years, weight in kg, height in meters
   * const vo2max = new cardiovascular.vo2.VO2MaxEstimation(Gender.Male, 30, 70, 1.75);
   */
  constructor(gender: Gender, age: number, weight: number, height: number) {
    this.gender = check.gender(gender);
    this.age = check.age(age);
    this.weight = check.positive(weight, 'weight (kg)');
    this.height = check.height(height);
  }

  /**
   * Normalizes an absolute VO2 by body weight.
   *
   * @param millilitersPerMinute - VO2 in mL/min
   * @returns VO2 in mL/kg/min
   */
  private perKg(millilitersPerMinute: number): number {
    return millilitersPerMinute / this.weight;
  }

  /**
   * Cooper 12-minute run: the farther you run in 12 minutes, the higher the estimate.
   *
   * `(distance − 504.9) / 44.73`, distance in meters. Needs a maximal, well-paced effort; short distances give values near or below zero.
   *
   * Source: Cooper (1968), *JAMA* 203:135–138. **Unverified:** constants come from this library's code and were not checked against the source.
   *
   * @param distance - Meters covered in 12 minutes.
   * @returns VO2max in mL/kg/min.
   *
   * @example
   * new VO2MaxEstimation(Gender.Male, 30, 75, 1.78).cooper(2800); // ≈ 51.31
   */
  cooper(distance: number): number {
    check.positive(distance, 'distance');
    return (distance - 504.9) / 44.73;
  }

  /**
   * Balke treadmill test: VO2max from the time lasted on an incline protocol.
   *
   * Men `1.444 × time + 14.99`; women `1.38 × time + 5.22`, time in minutes. Use the exact protocol of the source.
   *
   * Source: Pollock et al. (1976), *Am Heart J* 92:39–46 (men); (1982) 103:363–373 (women). **Unverified:** constants come from this library's code and were not checked against the source.
   *
   * @param time - Minutes completed.
   * @returns VO2max in mL/kg/min.
   *
   * @example
   * new VO2MaxEstimation(Gender.Male, 30, 75, 1.78).balke(15); // 36.65
   */
  balke(time: number): number {
    check.positive(time, 'time');
    if (this.gender === Gender.Female) {
      return 1.38 * time + 5.22;
    }
    return 1.444 * time + 14.99;
  }

  /**
   * VO2max from the distance covered in a 15-minute run.
   *
   * `0.0178 × distance + 9.6`, distance in meters. Sex is not used. No study population is documented.
   *
   * Source: attributed to the Balke 15-minute run. **Unverified:** constants come from this library's code and were not checked against the source.
   *
   * @param distance - Meters covered in 15 minutes.
   * @returns VO2max in mL/kg/min.
   *
   * @example
   * new VO2MaxEstimation(Gender.Male, 30, 75, 1.78).balke15MinRun(3500); // 71.9
   */
  balke15MinRun(distance: number): number {
    check.positive(distance, 'distance');
    return 0.0178 * distance + 9.6;
  }

  /**
   * Bruce treadmill protocol for men, a cubic in test time.
   *
   * `14.76 − 1.379·T + 0.451·T² − 0.012·T³`. Pass the time in minutes three times: as `T`, `T²` and `T³`. Standard protocol, active and sedentary men; standard error 3.35 mL/kg/min.
   *
   * Source: Foster et al. (1984), *Am Heart J* 107:1229–1234. **Unverified:** constants come from this library's code and were not checked against the source.
   *
   * @param time - Test time T in minutes.
   * @param time2 - T squared.
   * @param time3 - T cubed.
   * @returns VO2max in mL/kg/min.
   *
   * @example
   * new VO2MaxEstimation(Gender.Male, 30, 75, 1.78).bruceMale(10, 100, 1000); // 34.07
   */
  bruceMale(time: number, time2: number, time3: number): number {
    check.positive(time, 'time');
    check.positive(time2, 'time2');
    check.positive(time3, 'time3');
    return 14.76 - 1.379 * time + 0.451 * time2 - 0.012 * time3;
  }

  /**
   * Bruce treadmill protocol for women.
   *
   * `4.38 × time − 3.9`, time in minutes on the standard protocol. Active and sedentary women; standard error 2.7 mL/kg/min.
   *
   * Source: Pollock et al. (1982), *Am Heart J* 103:363–373. **Unverified:** constants come from this library's code and were not checked against the source.
   *
   * @param time - Minutes completed.
   * @returns VO2max in mL/kg/min.
   *
   * @example
   * new VO2MaxEstimation(Gender.Female, 30, 60, 1.65).bruceFemale(9); // 35.52
   */
  bruceFemale(time: number): number {
    check.positive(time, 'time');
    return 4.38 * time - 3.9;
  }

  /**
   * Bruce protocol for elderly and cardiac patients who hold the handrails.
   *
   * `2.282 × time + 8.545`, time in minutes; standard error 4.9 mL/kg/min. For clinical settings with supervision.
   *
   * Source: McConnell and Clark (1987), *J Cardiopulm Rehabil*. **Unverified:** constants come from this library's code and were not checked against the source.
   *
   * @param time - Minutes completed.
   * @returns VO2max in mL/kg/min.
   *
   * @example
   * new VO2MaxEstimation(Gender.Male, 30, 75, 1.78).bruceEC(6); // ≈ 22.24
   */
  bruceEC(time: number): number {
    check.positive(time, 'time');
    return 2.282 * time + 8.545;
  }

  /**
   * 20 m shuttle run (beep test) for children and teenagers.
   *
   * `31.025 + 3.238·S − 3.248·A + 0.1536·A·S`, S the final stage speed in km/h and A age in years. For ages 8 to 19; adults need a different equation, which is not implemented.
   *
   * Source: Léger et al. (1988), {@link https://pubmed.ncbi.nlm.nih.gov/3184250/ | PMID 3184250}. **Unverified:** constants come from this library's code and were not checked against the source.
   *
   * @param speed - Speed of the last completed stage in km/h.
   * @returns VO2max in mL/kg/min.
   *
   * @example
   * new VO2MaxEstimation(Gender.Male, 12, 40, 1.5).leger(11); // ≈ 47.94
   */
  leger(speed: number): number {
    check.positive(speed, 'speed');
    return 31.025 + 3.238 * speed - 3.248 * this.age + 0.1536 * (this.age * speed);
  }

  /**
   * Åstrand–Rhyming step test from the heart rate reached while stepping.
   *
   * Men `3.744 × (weight + 5) / (HR − 62)`; women `3.75 × (weight + 3) / (HR − 65)` in L/min, then divided by weight. Heart rates near 62 or 65 give huge or negative values.
   *
   * **Check before use:** the women's equation is often printed with `weight − 3`, not `+ 3`.
   *
   * Source: Marley and Linnerud (1976), *Br J Sports Med* 10:76–79. **Unverified:** constants come from this library's code and were not checked against the source.
   *
   * @param hr - Exercise heart rate in bpm.
   * @returns VO2max in mL/kg/min.
   *
   * @example
   * new VO2MaxEstimation(Gender.Male, 30, 75, 1.78).astrandStep(150); // ≈ 45.38
   */
  astrandStep(hr: number): number {
    check.inRange(hr, 70, 260, 'hr');
    if (this.gender === Gender.Female) {
      return this.perKg(3.75 * ((this.weight + 3) / (hr - 65)) * 1000);
    }
    return this.perKg(3.744 * ((this.weight + 5) / (hr - 62)) * 1000);
  }

  /**
   * Queens College step test from recovery heart rate.
   *
   * Men `111.33 − 0.42 × HR`; women `65.81 − 0.1847 × HR`. Developed in college students, with a fixed step height and cadence.
   *
   * Source: McArdle et al. (1972), *Med Sci Sports* 4:182–186. **Unverified:** constants come from this library's code and were not checked against the source.
   *
   * @param hr - Recovery heart rate in bpm.
   * @returns VO2max in mL/kg/min.
   *
   * @example
   * new VO2MaxEstimation(Gender.Male, 30, 75, 1.78).qcStep(150); // 48.33
   */
  qcStep(hr: number): number {
    check.heartRate(hr, 'hr');
    if (this.gender === Gender.Female) {
      return 65.81 - 0.1847 * hr;
    }
    return 111.33 - 0.42 * hr;
  }

  /**
   * George submaximal treadmill test from a steady speed and heart rate.
   *
   * `54.07 − 0.1938·weight + 4.47·speed − 0.1453·HR + 7.062 (men)`, speed in mph.
   *
   * Source: George et al. (1993), *Med Sci Sports Exerc* 25:401–406. **Unverified:** constants come from this library's code and were not checked against the source.
   *
   * @param speed - Treadmill speed in mph.
   * @param hr - Steady-state heart rate in bpm.
   * @returns VO2max in mL/kg/min.
   *
   * @example
   * new VO2MaxEstimation(Gender.Male, 30, 75, 1.78).georgeTreadmill(4, 150); // ≈ 42.68
   */
  georgeTreadmill(speed: number, hr: number): number {
    check.positive(speed, 'speed');
    check.heartRate(hr, 'hr');
    const genderTerm = this.gender === Gender.Female ? 0 : 7.062;
    return 54.07 - 0.1938 * this.weight + 4.47 * speed - 0.1453 * hr + genderTerm;
  }

  /**
   * George run/walk test from completion time.
   *
   * `88.02 − 0.1656·weight − 2.76·time + 3.716 (men)`. The test distance is not stated in the code; the constants match the published 1.5-mile test.
   *
   * Source: George et al. (1993), *Med Sci Sports Exerc* 25:401–406. **Unverified:** constants come from this library's code and were not checked against the source.
   *
   * @param time - Completion time in minutes.
   * @returns VO2max in mL/kg/min.
   *
   * @example
   * new VO2MaxEstimation(Gender.Male, 30, 75, 1.78).georgeRW(11); // ≈ 48.96
   */
  georgeRW(time: number): number {
    check.positive(time, 'time');
    const genderTerm = this.gender === Gender.Female ? 0 : 3.716;
    return 88.02 - 0.1656 * this.weight - 2.76 * time + genderTerm;
  }

  /**
   * George steady-state jog test, submaximal, from time and heart rate.
   *
   * `100.5 − 0.1636·weight − 1.438·time − 0.1928·HR + 8.344 (men)`. Intended for a comfortable jog over 1 mile.
   *
   * Source: George et al. (1993), *Med Sci Sports Exerc* 25:401–406. **Unverified:** constants come from this library's code and were not checked against the source.
   *
   * @param time - Jog time in minutes.
   * @param hr - Heart rate in bpm.
   * @returns VO2max in mL/kg/min.
   *
   * @example
   * new VO2MaxEstimation(Gender.Male, 30, 75, 1.78).georgeSteady(10, 150); // ≈ 53.27
   */
  georgeSteady(time: number, hr: number): number {
    check.positive(time, 'time');
    check.heartRate(hr, 'hr');
    const genderTerm = this.gender === Gender.Female ? 0 : 8.344;
    return 100.5 - 0.1636 * this.weight - 1.438 * time - 0.1928 * hr + genderTerm;
  }

  /**
   * Rockport 1-mile walk test, suited to people who cannot run.
   *
   * `132.853 − 0.0769·weight(lb) − 0.3877·age + 6.315 (men) − 3.2649·time − 0.1565·HR`. Pass weight in kg; it is converted.
   *
   * Source: Kline et al. (1987), *Med Sci Sports Exerc* 19(3). **Unverified:** constants come from this library's code and were not checked against the source.
   *
   * @param time - Walk time for 1 mile in minutes.
   * @param hrPeak - Heart rate at the end in bpm.
   * @returns VO2max in mL/kg/min.
   *
   * @example
   * new VO2MaxEstimation(Gender.Male, 30, 75, 1.78).kline(15, 130); // ≈ 45.5
   */
  kline(time: number, hrPeak: number): number {
    check.positive(time, 'time');
    check.heartRate(hrPeak, 'hrPeak');
    const genderTerm = this.gender === Gender.Female ? 0 : 6.315;
    return (
      132.853 -
      0.0769 * (this.weight / KG_PER_LB) -
      0.3877 * this.age +
      genderTerm -
      3.2649 * time -
      0.1565 * hrPeak
    );
  }

  /**
   * Larsen run test for young adults, from time and heart rate.
   *
   * `100.16 + 7.3 (men) − 0.164·weight − 1.273·time − 0.1563·HR`. Ages 18 to 29; standard error 2.5 mL/kg/min. The study used a 1.5-mile effort.
   *
   * Source: Larsen et al. (2002), *Res Q Exerc Sport* 73:66–72. **Unverified:** constants come from this library's code and were not checked against the source.
   *
   * @param time - Completion time in minutes.
   * @param hr - Heart rate in bpm.
   * @returns VO2max in mL/kg/min.
   *
   * @example
   * new VO2MaxEstimation(Gender.Male, 30, 75, 1.78).larsen(12, 160); // ≈ 54.88
   */
  larsen(time: number, hr: number): number {
    check.positive(time, 'time');
    check.heartRate(hr, 'hr');
    const genderTerm = this.gender === Gender.Female ? 0 : 7.3;
    return 100.16 + genderTerm - 0.164 * this.weight - 1.273 * time - 0.1563 * hr;
  }

  /**
   * Ebbeling single-stage treadmill walk, for low-risk adults.
   *
   * `15.1 + 21.8·speed − 0.327·HR − 0.263·speed·age + 0.00504·HR·age + 5.98 (men)`, speed in mph. Ages 20 to 59.
   *
   * Source: Ebbeling et al. (1991), {@link https://pubmed.ncbi.nlm.nih.gov/1956273/ | PMID 1956273}. **Unverified:** constants come from this library's code and were not checked against the source.
   *
   * @param speed - Walking speed in mph.
   * @param hr - Steady-state heart rate in bpm.
   * @returns VO2max in mL/kg/min.
   *
   * @example
   * new VO2MaxEstimation(Gender.Male, 30, 75, 1.78).ebbelingTreadmill(3.5, 130); // ≈ 46.91
   */
  ebbelingTreadmill(speed: number, hr: number): number {
    check.positive(speed, 'speed');
    check.heartRate(hr, 'hr');
    const genderTerm = this.gender === Gender.Female ? 0 : 5.98;
    return (
      15.1 +
      21.8 * speed -
      0.327 * hr -
      0.263 * speed * this.age +
      0.00504 * (hr * this.age) +
      genderTerm
    );
  }

  /**
   * 1-mile run/walk equation for children and teenagers.
   *
   * `108.94 − 8.41·time + 0.34·time² + 0.21·age (boys) − 0.84·BMI`. Ages 8 to 17.
   *
   * Source: Cureton et al. (1995), *Med Sci Sports Exerc* 27:445–451. **Unverified:** constants come from this library's code and were not checked against the source.
   *
   * @param time - Mile time in minutes.
   * @returns VO2max in mL/kg/min.
   *
   * @example
   * new VO2MaxEstimation(Gender.Male, 12, 40, 1.5).curetonChild(9); // ≈ 48.38
   */
  curetonChild(time: number): number {
    check.positive(time, 'time');
    const bmi = this.weight / Math.pow(this.height, 2);
    const ageTerm = this.gender === Gender.Female ? 0 : 0.21 * this.age;
    return 108.94 - 8.41 * time + 0.34 * Math.pow(time, 2) + ageTerm - 0.84 * bmi;
  }

  /**
   * Fox cycle ergometer test from heart rate at minute five.
   *
   * `(6300 − 19.26 × HR) / weight`. Uses a fixed 150 W workload in the original protocol; for healthy young adults.
   *
   * Source: Fox (1973), *J Appl Physiol* 35:914–916. **Unverified:** constants come from this library's code and were not checked against the source.
   *
   * @param hr5 - Heart rate in the fifth minute, bpm.
   * @returns VO2max in mL/kg/min.
   *
   * @example
   * new VO2MaxEstimation(Gender.Male, 30, 75, 1.78).foxErgometry(150); // 45.48
   */
  foxErgometry(hr5: number): number {
    check.heartRate(hr5, 'hr5');
    // Fox's equation gives mL/min.
    return this.perKg(6300.0 - 19.26 * hr5);
  }

  /**
   * Uth–Sørensen–Overgaard–Pedersen estimate from maximum and resting heart rate, with no exercise test.
   *
   * `15.3 × HRmax / HRrest`. Studied in well-trained men aged 21 to 51; using an age-predicted maximum adds error.
   *
   * Source: Uth et al. (2004), {@link https://doi.org/10.1007/s00421-003-0988-y | Eur J Appl Physiol 91:111–115}. **Unverified:** constants come from this library's code and were not checked against the source.
   *
   * @param hrMax - Maximum heart rate in bpm.
   * @param restingHR - Resting heart rate in bpm.
   * @returns VO2max in mL/kg/min.
   *
   * @example
   * new VO2MaxEstimation(Gender.Male, 30, 75, 1.78).usop(190, 60); // 48.45
   */
  usop(hrMax: number, restingHR: number): number {
    check.heartRate(hrMax, 'hrMax');
    check.heartRate(restingHR, 'restingHR');
    return 15.3 * (hrMax / restingHR);
  }

  /**
   * Extrapolates VO2max from one submaximal treadmill stage.
   *
   * `VO2(stage) × (HRmax − b) / (HR(stage) − b)`, where b is taken as 61 bpm for men and 72 for women. Assumes heart rate rises linearly with oxygen use.
   *
   * Source: Heyward (2010), *Advanced Fitness Assessment and Exercise Prescription*, 6th ed. **Unverified:** constants come from this library's code and were not checked against the source.
   *
   * @param sm1 - VO2 of the stage in mL/kg/min.
   * @param hr1 - Heart rate at that stage.
   * @param hrmax - Maximum heart rate.
   * @returns VO2max in mL/kg/min.
   *
   * @example
   * new VO2MaxEstimation(Gender.Male, 30, 75, 1.78).treadmillSubmaxSingleStage(30, 140, 190); // ≈ 48.99
   */
  treadmillSubmaxSingleStage(sm1: number, hr1: number, hrmax: number): number {
    check.positive(sm1, 'sm1');
    check.inRange(hr1, 80, 260, 'hr1');
    check.heartRate(hrmax, 'hrmax');
    const restingHR = this.gender === Gender.Female ? 72 : 61;
    return sm1 * ((hrmax - restingHR) / (hr1 - restingHR));
  }

  /**
   * Extrapolates VO2max from the line through two submaximal stages.
   *
   * `VO2₂ + slope × (HRmax − HR₂)`, slope = (VO2₂ − VO2₁)/(HR₂ − HR₁). The two heart rates must differ; stages in the steady range (about 115 to 150 bpm) work best.
   *
   * Source: Heyward (2010), 6th ed. **Unverified:** constants come from this library's code and were not checked against the source.
   *
   * @param sm1 - VO2 of stage 1.
   * @param hr1 - Heart rate at stage 1.
   * @param sm2 - VO2 of stage 2.
   * @param hr2 - Heart rate at stage 2.
   * @param hrMax - Maximum heart rate.
   * @returns VO2max in mL/kg/min.
   *
   * @example
   * new VO2MaxEstimation(Gender.Male, 30, 75, 1.78).treadmillSubmaxVO2Multistage(25, 125, 35, 150, 190); // 51
   */
  treadmillSubmaxVO2Multistage(
    sm1: number,
    hr1: number,
    sm2: number,
    hr2: number,
    hrMax: number
  ): number {
    check.positive(sm1, 'sm1');
    check.positive(sm2, 'sm2');
    check.heartRate(hr1, 'hr1');
    check.heartRate(hr2, 'hr2');
    check.heartRate(hrMax, 'hrMax');
    if (hr1 === hr2) {
      throw new RangeError('hr1 and hr2 must differ');
    }
    const b = (sm2 - sm1) / (hr2 - hr1);
    return sm2 + b * (hrMax - hr2);
  }

  /**
   * Daniels–Gilbert VDOT from a running performance.
   *
   * Oxygen cost of the speed, `−4.6 + 0.182258v + 0.000104v²`, divided by the fraction of VO2max sustainable for the duration, `0.8 + 0.1894393e^(−0.012778t) + 0.2989558e^(−0.1932605t)`, v in m/min and t in minutes. This is a performance index, not a laboratory VO2max. See {@link sport.running.jackDaniels}.
   *
   * Source: Daniels (2005), *Daniels' Running Formula*, 2nd ed. **Unverified:** constants come from this library's code and were not checked against the source.
   *
   * @param velocity - Average speed in m/min.
   * @param time - Duration in minutes.
   * @returns VO2max in mL/kg/min.
   *
   * @example
   * new VO2MaxEstimation(Gender.Male, 30, 75, 1.78).gilbertDaniels(250, 20); // ≈ 49.81
   */
  gilbertDaniels(velocity: number, time: number): number {
    check.positive(velocity, 'velocity');
    check.positive(time, 'time');
    const numerator = 0.000104 * Math.pow(velocity, 2) + 0.182258 * velocity - 4.6;
    const denominator =
      0.2989558 * Math.exp(-0.1932605 * time) +
      0.1894393 * Math.exp(-0.012778 * time) +
      0.8;
    return numerator / denominator;
  }
}

/**
 * Oxygen cost of walking, running, cycling, arm cranking and stepping, using the ACSM metabolic equations.
 *
 * The constructor argument is the **step height in meters** (0 to 1), used only by `steppingGross`. Results are gross VO2 in mL/kg/min, including the 3.5 resting value.
 *
 * @example
 * const cost = new EnergyCostEstimation(0.3);
 * cost.steppingGross(24); // ≈ 25.54
 */
export class EnergyCostEstimation {
  private height: number;

  /**
   * @param height - height of the bench or step in meters (used by steppingGross)
   *
   * @example
   * const cost = new cardiovascular.vo2.EnergyCostEstimation(0.3); // step height in meters
   */
  constructor(height: number) {
    this.height = check.inRange(height, 0, 1, 'step height (m)');
  }

  /**
   * Oxygen cost of walking at a given speed and grade.
   *
   * `0.1·speed + 1.8·speed·grade + 3.5`. For 50 to 100 m/min; not for running.
   *
   * Source: ACSM equations as given in Heyward (2010), 6th ed. **Unverified:** constants come from this library's code and were not checked against the source.
   *
   * @param speed - Meters per minute.
   * @param grade - Slope as a decimal.
   * @returns Gross VO2 in mL/kg/min.
   *
   * @example
   * new EnergyCostEstimation(0.3).walkingGross(80, 0.05); // 18.7
   */
  walkingGross(speed: number, grade: number): number {
    check.nonNegative(speed, 'speed');
    check.inRange(grade, -1, 1, 'grade');
    return 0.1 * speed + 1.8 * speed * grade + 3.5;
  }

  /**
   * Oxygen cost of running at a given speed and grade.
   *
   * `0.2·speed + 0.9·speed·grade + 3.5`. For speeds above 134 m/min, or 80 to 134 m/min when jogging.
   *
   * Source: ACSM equations as given in Heyward (2010), 6th ed. **Unverified:** constants come from this library's code and were not checked against the source.
   *
   * @param speed - Meters per minute.
   * @param grade - Slope as a decimal.
   * @returns Gross VO2 in mL/kg/min.
   *
   * @example
   * new EnergyCostEstimation(0.3).runningGross(200, 0); // 43.5
   */
  runningGross(speed: number, grade: number): number {
    check.nonNegative(speed, 'speed');
    check.inRange(grade, -1, 1, 'grade');
    return 0.2 * speed + 0.9 * speed * grade + 3.5;
  }

  /**
   * Oxygen cost of leg cycling.
   *
   * `1.8·(work / mass) + 7`, work rate in kg·m/min (watts × 6.12) and body mass in kg.
   *
   * Source: ACSM equations as given in Heyward (2010), 6th ed. **Unverified:** constants come from this library's code and were not checked against the source.
   *
   * @param mass - Body mass in kg.
   * @param work - Work rate in kg·m/min.
   * @returns Gross VO2 in mL/kg/min.
   *
   * @example
   * new EnergyCostEstimation(0.3).legErgometryGross(70, 900); // ≈ 30.14
   */
  legErgometryGross(mass: number, work: number): number {
    check.positive(mass, 'mass');
    check.nonNegative(work, 'work');
    return 1.8 * (work / mass) + 7;
  }

  /**
   * Oxygen cost of arm cranking.
   *
   * `3·(work / mass) + 3.5`, work rate in kg·m/min.
   *
   * Source: ACSM equations as given in Heyward (2010), 6th ed. **Unverified:** constants come from this library's code and were not checked against the source.
   *
   * @param mass - Body mass in kg.
   * @param work - Work rate in kg·m/min.
   * @returns Gross VO2 in mL/kg/min.
   *
   * @example
   * new EnergyCostEstimation(0.3).armErgometryGross(70, 300); // ≈ 16.36
   */
  armErgometryGross(mass: number, work: number): number {
    check.positive(mass, 'mass');
    check.nonNegative(work, 'work');
    return 3.0 * (work / mass) + 3.5;
  }

  /**
   * Oxygen cost of stepping up and down at the constructor's step height.
   *
   * `0.2·f + 1.33·1.8·height·f + 3.5`, f in steps per minute.
   *
   * Source: ACSM equations as given in Heyward (2010), 6th ed. **Unverified:** constants come from this library's code and were not checked against the source.
   *
   * @param frequency - Steps per minute.
   * @returns Gross VO2 in mL/kg/min.
   *
   * @example
   * new EnergyCostEstimation(0.3).steppingGross(24); // ≈ 25.54
   */
  steppingGross(frequency: number): number {
    check.nonNegative(frequency, 'frequency');
    return 0.2 * frequency + frequency * this.height * 1.8 * 1.33 + 3.5;
  }
}

/**
 * VO2 reserve: the gap between maximal and resting oxygen uptake, used to set exercise intensity.
 *
 * `VO2R = VO2max − VO2rest`, with rest taken as 3.5 mL/kg/min unless given. Percentages of VO2 reserve correspond closely to percentages of heart rate reserve (see {@link cardiovascular.cardiac.karvonen}). Source: ACSM resource manual, 6th ed. (unverified).
 *
 * @param vo2Max - Maximal uptake in mL/kg/min.
 * @param vo2Rest - Resting uptake in mL/kg/min.
 * @returns The reserve in mL/kg/min.
 *
 * @example
 * vo2Reserve(45); // 41.5
 */
export function vo2Reserve(vo2Max: number, vo2Rest: number = 3.5): number {
  check.positive(vo2Max, 'vo2Max');
  check.inRange(vo2Rest, 0, vo2Max, 'vo2Rest');
  return vo2Max - vo2Rest;
}

/**
 * The oxygen uptake to aim for at a chosen fraction of VO2 reserve.
 *
 * `target = intensity × (VO2max − VO2rest) + VO2rest`. Feed the result into an {@link EnergyCostEstimation} equation, solved for speed or work rate, to prescribe a pace.
 *
 * @param vo2Max - Maximal uptake in mL/kg/min.
 * @param vo2Rest - Resting uptake, usually 3.5.
 * @param intensity - Fraction of reserve as a decimal.
 * @returns Target uptake in mL/kg/min.
 *
 * @example
 * vo2Target(45, 3.5, 0.6); // 28.4
 */
export function vo2Target(vo2Max: number, vo2Rest: number, intensity: number): number {
  check.positive(vo2Max, 'vo2Max');
  check.inRange(vo2Rest, 0, vo2Max, 'vo2Rest');
  check.fraction(intensity, 'intensity');
  return intensity * (vo2Max - vo2Rest) + vo2Rest;
}