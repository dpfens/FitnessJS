/**
 * VO2max estimates from field and laboratory tests, and the oxygen cost of common exercise.
 *
 * @module
 */
import * as check from '../../validation.js';
import { Gender } from "../../enums.js";

const KG_PER_LB = 0.45359237;

/**
 * VO2max estimation formulas. Each method corresponds to a distinct fitness
 * test protocol and takes whatever inputs that protocol produces — these are
 * not interchangeable strategies, since you can't estimate VO2max from a
 * step-test heart rate using a formula that expects a 12-minute run distance.
 *
 * Every method returns VO2max in mL/kg/min.
 * Constructor units: age in years, weight in kg, height in meters.
 *
 * @example
 * // gender, age in years, weight in kg, height in meters
 * const vo2max = new cardiovascular.vo2.VO2MaxEstimation(Gender.Male, 30, 70, 1.75);
 * vo2max.cooper(2800); // ≈ 51.31 (mL/kg/min from a 2800 m, 12-minute run)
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
   * Cooper 12-minute run test.
   * @param distance - distance covered in 12 minutes, in meters
   *
   * @remarks
   * Healthy adults.
   * @see Cooper (1968), JAMA 203:135-138.
   *
   * @example
   * const vo2max = new cardiovascular.vo2.VO2MaxEstimation(Gender.Male, 30, 70, 1.75);
   * // meters covered in 12 minutes
   * vo2max.cooper(2800); // ≈ 51.31 (mL/kg/min)
   */
  cooper(distance: number): number {
    check.positive(distance, 'distance');
    return (distance - 504.9) / 44.73;
  }

  /**
   * Balke treadmill protocol.
   * @param time - test duration in minutes
   *
   * @see Men: Pollock et al. (1976), Am Heart J 92:39-46.
   * @see Women: Pollock et al. (1982), Am Heart J 103(3):363-373.
   *
   * @example
   * const vo2max = new cardiovascular.vo2.VO2MaxEstimation(Gender.Male, 30, 70, 1.75);
   * // test duration in minutes
   * vo2max.balke(15); // ≈ 36.65 (mL/kg/min)
   */
  balke(time: number): number {
    check.positive(time, 'time');
    if (this.gender === Gender.Female) {
      return 1.38 * time + 5.22;
    }
    return 1.444 * time + 14.99;
  }

  /**
   * Balke 15-minute run test.
   * @param distance - distance covered in 15 minutes, in meters
   *
   * @example
   * const vo2max = new cardiovascular.vo2.VO2MaxEstimation(Gender.Male, 30, 70, 1.75);
   * // meters covered in 15 minutes
   * vo2max.balke15MinRun(3500); // ≈ 71.9 (mL/kg/min)
   */
  balke15MinRun(distance: number): number {
    check.positive(distance, 'distance');
    return 0.0178 * distance + 9.6;
  }

  /**
   * Bruce protocol, male-specific multi-term regression.
   * @param time - total test time in minutes
   * @param time2 - time^2 term (as used in the original regression)
   * @param time3 - time^3 term (as used in the original regression)
   *
   * @remarks
   * Active and sedentary men on the standard (not modified) Bruce protocol. Standard error of estimate 3.35 mL/kg/min.
   * @see Foster et al. (1984), Am Heart J 107(6):1229-1234.
   *
   * @example
   * const vo2max = new cardiovascular.vo2.VO2MaxEstimation(Gender.Male, 30, 70, 1.75);
   * // time in minutes, then its square and cube
   * vo2max.bruceMale(12, 12 ** 2, 12 ** 3); // ≈ 42.42 (mL/kg/min)
   */
  bruceMale(time: number, time2: number, time3: number): number {
    check.positive(time, 'time');
    check.positive(time2, 'time2');
    check.positive(time3, 'time3');
    return 14.76 - 1.379 * time + 0.451 * time2 - 0.012 * time3;
  }

  /**
   * Bruce protocol, female-specific regression.
   * @param time - total test time in minutes
   *
   * @remarks
   * Active and sedentary women on the standard (not modified) Bruce protocol. Standard error of estimate 2.7 mL/kg/min.
   * @see Pollock et al. (1982), Am Heart J 103(3):363-373.
   *
   * @example
   * const vo2max = new cardiovascular.vo2.VO2MaxEstimation(Gender.Female, 30, 70, 1.75);
   * // total test time in minutes
   * vo2max.bruceFemale(10); // ≈ 39.9 (mL/kg/min)
   */
  bruceFemale(time: number): number {
    check.positive(time, 'time');
    return 4.38 * time - 3.9;
  }

  /**
   * Bruce protocol, elderly/cardiac (EC) population regression.
   * @param time - total test time in minutes
   *
   * @remarks
   * Cardiac and elderly patients walking while holding the handrails. Standard error of estimate 4.9 mL/kg/min.
   * @see McConnell and Clark (1987), Journal of Cardiopulmonary Rehabilitation.
   *
   * @example
   * const vo2max = new cardiovascular.vo2.VO2MaxEstimation(Gender.Male, 30, 70, 1.75);
   * // total test time in minutes
   * vo2max.bruceEC(9); // ≈ 29.08 (mL/kg/min)
   */
  bruceEC(time: number): number {
    check.positive(time, 'time');
    return 2.282 * time + 8.545;
  }

  /**
   * Léger 20m shuttle run (beep test).
   * @param speed - final stage speed in km/h
   *
   * @remarks
   * Ages 8 to 19.
   * @see Léger et al. (1988), J Sports Sci 6(2):93-101. {@link https://pubmed.ncbi.nlm.nih.gov/3184250/ | PMID 3184250}
   *
   * @example
   * const vo2max = new cardiovascular.vo2.VO2MaxEstimation(Gender.Male, 30, 70, 1.75);
   * // final stage speed in km/h
   * vo2max.leger(13); // ≈ 35.58 (mL/kg/min)
   */
  leger(speed: number): number {
    check.positive(speed, 'speed');
    return 31.025 + 3.238 * speed - 3.248 * this.age + 0.1536 * (this.age * speed);
  }

  /**
   * Åstrand-Rhyming single-stage step test.
   * @param hr - steady-state heart rate during the step test
   *
   * @remarks
   * Heart rate in beats per minute.
   * @see Marley and Linnerud (1976), Br J Sports Med 10(2):76-79.
   *
   * @example
   * const vo2max = new cardiovascular.vo2.VO2MaxEstimation(Gender.Male, 30, 70, 1.75);
   * // heart rate during the step test
   * vo2max.astrandStep(150); // ≈ 45.58 (mL/kg/min)
   */
  astrandStep(hr: number): number {
    check.inRange(hr, 70, 260, 'hr');
    if (this.gender === Gender.Female) {
      return this.perKg(3.75 * ((this.weight + 3) / (hr - 65)) * 1000);
    }
    return this.perKg(3.744 * ((this.weight + 5) / (hr - 62)) * 1000);
  }

  /**
   * Queens College (QC) step test.
   * @param hr - recovery heart rate
   *
   * @remarks
   * Heart rate in beats per minute.
   * @see McArdle et al. (1972), Med Sci Sports 4:182-186.
   *
   * @example
   * const vo2max = new cardiovascular.vo2.VO2MaxEstimation(Gender.Male, 30, 70, 1.75);
   * // recovery heart rate
   * vo2max.qcStep(150); // ≈ 48.33 (mL/kg/min)
   */
  qcStep(hr: number): number {
    check.heartRate(hr, 'hr');
    if (this.gender === Gender.Female) {
      return 65.81 - 0.1847 * hr;
    }
    return 111.33 - 0.42 * hr;
  }

  /**
   * George submaximal treadmill walk test.
   * George et al. (1993), Med Sci Sports Exerc 25(3):401-406.
   * @param speed - speed in mph
   * @param hr - steady-state heart rate
   *
   * @remarks
   * Speed in mph, heart rate in beats per minute.
   *
   * @example
   * const vo2max = new cardiovascular.vo2.VO2MaxEstimation(Gender.Male, 30, 70, 1.75);
   * // speed in mph, steady-state heart rate
   * vo2max.georgeTreadmill(6, 160); // ≈ 51.14 (mL/kg/min)
   */
  georgeTreadmill(speed: number, hr: number): number {
    check.positive(speed, 'speed');
    check.heartRate(hr, 'hr');
    const genderTerm = this.gender === Gender.Female ? 0 : 7.062;
    return 54.07 - 0.1938 * this.weight + 4.47 * speed - 0.1453 * hr + genderTerm;
  }

  /**
   * George ratio-weighted (RW) walk test.
   * @param time - walk time in minutes
   *
   * @remarks
   * Walk time in minutes.
   * @see George et al. (1993), Med Sci Sports Exerc 25(3):401-406.
   *
   * @example
   * const vo2max = new cardiovascular.vo2.VO2MaxEstimation(Gender.Male, 30, 70, 1.75);
   * // 1-mile walk time in minutes
   * vo2max.georgeRW(14); // ≈ 41.5 (mL/kg/min)
   */
  georgeRW(time: number): number {
    check.positive(time, 'time');
    const genderTerm = this.gender === Gender.Female ? 0 : 3.716;
    return 88.02 - 0.1656 * this.weight - 2.76 * time + genderTerm;
  }

  /**
   * George steady-state jog test.
   * @param time - jog time in minutes
   * @param hr - steady-state heart rate
   *
   * @remarks
   * Jog time in minutes, heart rate in beats per minute.
   * @see George et al. (1993), Med Sci Sports Exerc 25(3):401-406.
   *
   * @example
   * const vo2max = new cardiovascular.vo2.VO2MaxEstimation(Gender.Male, 30, 70, 1.75);
   * // jog time in minutes, steady-state heart rate
   * vo2max.georgeSteady(9, 160); // ≈ 53.6 (mL/kg/min)
   */
  georgeSteady(time: number, hr: number): number {
    check.positive(time, 'time');
    check.heartRate(hr, 'hr');
    const genderTerm = this.gender === Gender.Female ? 0 : 8.344;
    return 100.5 - 0.1636 * this.weight - 1.438 * time - 0.1928 * hr + genderTerm;
  }

  /**
   * Kline (Rockport) walk test.
   * @param time - walk time in minutes
   * @param hrPeak - heart rate at end of walk
   *
   * @remarks
   * Time in minutes, heart rate in beats per minute.
   * @see Kline et al. (1987), Med Sci Sports Exerc 19(3).
   *
   * @example
   * const vo2max = new cardiovascular.vo2.VO2MaxEstimation(Gender.Male, 30, 70, 1.75);
   * // walk time in minutes, heart rate at the end
   * vo2max.kline(14, 130); // ≈ 49.62 (mL/kg/min)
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
   * Larsen walk/jog test.
   * @param time - test time in minutes
   * @param hr - steady-state heart rate
   *
   * @remarks
   * Young adults aged 18 to 29. Standard error of estimate 2.5 mL/kg/min.
   * @see Larsen et al. (2002), Res Q Exerc Sport 73(1):66-72.
   *
   * @example
   * const vo2max = new cardiovascular.vo2.VO2MaxEstimation(Gender.Male, 30, 70, 1.75);
   * // test time in minutes, heart rate
   * vo2max.larsen(13, 150); // ≈ 55.99 (mL/kg/min)
   */
  larsen(time: number, hr: number): number {
    check.positive(time, 'time');
    check.heartRate(hr, 'hr');
    const genderTerm = this.gender === Gender.Female ? 0 : 7.3;
    return 100.16 + genderTerm - 0.164 * this.weight - 1.273 * time - 0.1563 * hr;
  }

  /**
   * Ebbeling single-stage submaximal treadmill test.
   * @param speed - treadmill speed in mph
   * @param hr - steady-state heart rate
   *
   * @remarks
   * Low-risk healthy adults aged 20 to 59.
   * @see Ebbeling et al. (1991), Med Sci Sports Exerc 23(8). {@link https://pubmed.ncbi.nlm.nih.gov/1956273/ | PMID 1956273}
   *
   * @example
   * const vo2max = new cardiovascular.vo2.VO2MaxEstimation(Gender.Male, 30, 70, 1.75);
   * // speed in mph, steady-state heart rate
   * vo2max.ebbelingTreadmill(3.5, 130); // ≈ 46.91 (mL/kg/min)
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
   * Cureton child/adolescent 1-mile run test.
   *
   * Note: fixes a duplicated term present in the original implementation
   * (the `108.94 - 8.41 * time` expression was being added twice).
   * @param time - 1-mile run time in minutes
   *
   * @remarks
   * Ages 8 to 17.
   * @see Cureton et al. (1995), Med Sci Sports Exerc 27:445-451.
   *
   * @example
   * const vo2max = new cardiovascular.vo2.VO2MaxEstimation(Gender.Male, 30, 70, 1.75);
   * // 1-mile run time in minutes
   * vo2max.curetonChild(9); // ≈ 47.89 (mL/kg/min)
   */
  curetonChild(time: number): number {
    check.positive(time, 'time');
    const bmi = this.weight / Math.pow(this.height, 2);
    const ageTerm = this.gender === Gender.Female ? 0 : 0.21 * this.age;
    return 108.94 - 8.41 * time + 0.34 * Math.pow(time, 2) + ageTerm - 0.84 * bmi;
  }

  /**
   * Fox single-stage submaximal ergometry test.
   * @param hr5 - heart rate at 5 minutes
   *
   * @remarks
   * Healthy adults.
   * @see Fox (1973), J Appl Physiol 35:914-916.
   *
   * @example
   * const vo2max = new cardiovascular.vo2.VO2MaxEstimation(Gender.Male, 30, 70, 1.75);
   * // heart rate at 5 minutes
   * vo2max.foxErgometry(150); // ≈ 48.73 (mL/kg/min)
   */
  foxErgometry(hr5: number): number {
    check.heartRate(hr5, 'hr5');
    // Fox's equation gives mL/min.
    return this.perKg(6300.0 - 19.26 * hr5);
  }

  /**
   * Uth-Sørensen-Overgaard-Pedersen (USOP) estimate from the heart rate ratio.
   * @param hrMax - maximum heart rate
   * @param restingHR - resting heart rate
   *
   * @remarks
   * Well-trained men aged 21 to 51. Most reliable with a measured, not age-predicted, maximum heart rate.
   * @see Uth et al. (2004), Eur J Appl Physiol 91(1):111-115. {@link https://doi.org/10.1007/s00421-003-0988-y | doi:10.1007/s00421-003-0988-y}
   *
   * @example
   * const vo2max = new cardiovascular.vo2.VO2MaxEstimation(Gender.Male, 30, 70, 1.75);
   * // maximum and resting heart rate
   * vo2max.usop(190, 60); // ≈ 48.45 (mL/kg/min)
   */
  usop(hrMax: number, restingHR: number): number {
    check.heartRate(hrMax, 'hrMax');
    check.heartRate(restingHR, 'restingHR');
    return 15.3 * (hrMax / restingHR);
  }

  /**
   * Single-stage submaximal treadmill extrapolation.
   * @param sm1 - submaximal VO2 measured at stage 1
   * @param hr1 - heart rate at stage 1
   * @param hrmax - maximum (or age-predicted max) heart rate
   *
   * @see Heyward (2010), Advanced Fitness Assessment and Exercise Prescription, 6th ed.
   *
   * @example
   * const vo2max = new cardiovascular.vo2.VO2MaxEstimation(Gender.Male, 30, 70, 1.75);
   * // submaximal VO2, heart rate at that stage, maximum heart rate
   * vo2max.treadmillSubmaxSingleStage(25, 130, 190); // ≈ 46.74 (mL/kg/min)
   */
  treadmillSubmaxSingleStage(sm1: number, hr1: number, hrmax: number): number {
    check.positive(sm1, 'sm1');
    check.inRange(hr1, 80, 260, 'hr1');
    check.heartRate(hrmax, 'hrmax');
    const restingHR = this.gender === Gender.Female ? 72 : 61;
    return sm1 * ((hrmax - restingHR) / (hr1 - restingHR));
  }

  /**
   * Multistage submaximal treadmill extrapolation via linear regression
   * between two submaximal stages.
   * @param sm1 - submaximal VO2 at stage 1
   * @param hr1 - heart rate at stage 1
   * @param sm2 - submaximal VO2 at stage 2
   * @param hr2 - heart rate at stage 2
   * @param hrMax - maximum (or age-predicted max) heart rate
   *
   * @see Heyward (2010), Advanced Fitness Assessment and Exercise Prescription, 6th ed.
   *
   * @example
   * const vo2max = new cardiovascular.vo2.VO2MaxEstimation(Gender.Male, 30, 70, 1.75);
   * // VO2 and heart rate for two stages, then maximum heart rate
   * vo2max.treadmillSubmaxVO2Multistage(25, 125, 35, 150, 190); // 51 (mL/kg/min)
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
   * Gilbert & Daniels running economy / VO2 model.
   * @param velocity - running velocity
   * @param time - race/effort duration in minutes
   *
   * @remarks
   * Velocity in meters/minute, time in minutes.
   * @see Daniels (2005), Daniels' Running Formula, 2nd ed., p. 48.
   *
   * @example
   * const vo2max = new cardiovascular.vo2.VO2MaxEstimation(Gender.Male, 30, 70, 1.75);
   * // velocity in m/min, duration in minutes
   * vo2max.gilbertDaniels(250, 20); // ≈ 49.81 (mL/kg/min)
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
 * Energy cost (VO2) estimation for specific activities and modalities.
 * Each method models a different activity, not alternate estimates of
 * the same quantity, so these stay as distinct methods rather than
 * interchangeable strategies.
 *
 * @example
 * const cost = new cardiovascular.vo2.EnergyCostEstimation(0.3); // step height in meters
 * cost.runningGross(200, 0.01); // ≈ 45.3 (mL/kg/min at 200 m/min on a 1% grade)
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
   * Gross VO2 cost of walking (ACSM metabolic equation).
   * @param speed - walking speed in m/min
   * @param grade - treadmill grade as a decimal fraction (e.g. 0.05 for 5%)
   *
   * @remarks
   * For speeds of 50 to 100 m/min. Result in mL/kg/min.
   * @see Heyward (2010), Advanced Fitness Assessment and Exercise Prescription, 6th ed.
   *
   * @example
   * const cost = new cardiovascular.vo2.EnergyCostEstimation(0.3); // step height in meters
   * // speed in m/min, grade as a decimal
   * cost.walkingGross(80, 0.05); // ≈ 18.7
   */
  walkingGross(speed: number, grade: number): number {
    check.nonNegative(speed, 'speed');
    check.inRange(grade, -1, 1, 'grade');
    return 0.1 * speed + 1.8 * speed * grade + 3.5;
  }

  /**
   * Gross VO2 cost of running (ACSM metabolic equation).
   * @param speed - running speed in m/min
   * @param grade - treadmill grade as a decimal fraction
   *
   * @remarks
   * For speeds above 134 m/min, or 80 to 134 m/min when jogging. Result in mL/kg/min.
   * @see Heyward (2010), Advanced Fitness Assessment and Exercise Prescription, 6th ed.
   *
   * @example
   * const cost = new cardiovascular.vo2.EnergyCostEstimation(0.3); // step height in meters
   * // speed in m/min, grade as a decimal
   * cost.runningGross(200, 0.01); // ≈ 45.3
   */
  runningGross(speed: number, grade: number): number {
    check.nonNegative(speed, 'speed');
    check.inRange(grade, -1, 1, 'grade');
    return 0.2 * speed + 0.9 * speed * grade + 3.5;
  }

  /**
   * Gross VO2 cost of leg ergometry.
   * @param mass - body mass in kg
   * @param work - work rate in kgm/min
   *
   * @remarks
   * Result in mL/kg/min.
   * @see Heyward (2010), Advanced Fitness Assessment and Exercise Prescription, 6th ed.
   *
   * @example
   * const cost = new cardiovascular.vo2.EnergyCostEstimation(0.3); // step height in meters
   * // body mass in kg, work rate in kgm/min
   * cost.legErgometryGross(70, 900); // ≈ 30.14
   */
  legErgometryGross(mass: number, work: number): number {
    check.positive(mass, 'mass');
    check.nonNegative(work, 'work');
    return 1.8 * (work / mass) + 7;
  }

  /**
   * Gross VO2 cost of arm ergometry.
   * @param mass - body mass in kg
   * @param work - work rate in kgm/min
   *
   * @remarks
   * Result in mL/kg/min.
   * @see Heyward (2010), Advanced Fitness Assessment and Exercise Prescription, 6th ed.
   *
   * @example
   * const cost = new cardiovascular.vo2.EnergyCostEstimation(0.3); // step height in meters
   * // body mass in kg, work rate in kgm/min
   * cost.armErgometryGross(70, 450); // ≈ 22.79
   */
  armErgometryGross(mass: number, work: number): number {
    check.positive(mass, 'mass');
    check.nonNegative(work, 'work');
    return 3.0 * (work / mass) + 3.5;
  }

  /**
   * Gross VO2 cost of bench/step stepping.
   * @param frequency - stepping rate in steps/min
   *
   * @remarks
   * Bench height in meters. Result in mL/kg/min.
   * @see Heyward (2010), Advanced Fitness Assessment and Exercise Prescription, 6th ed.
   *
   * @example
   * const cost = new cardiovascular.vo2.EnergyCostEstimation(0.3); // step height in meters
   * // steps per minute
   * cost.steppingGross(24); // ≈ 25.54
   */
  steppingGross(frequency: number): number {
    check.nonNegative(frequency, 'frequency');
    return 0.2 * frequency + frequency * this.height * 1.8 * 1.33 + 3.5;
  }
}

/**
 * Computes VO2 reserve: the difference between VO2max and resting VO2.
 * @param vo2Max - maximum oxygen uptake
 * @param vo2Rest - resting oxygen uptake (defaults to the standard 1 MET, 3.5 ml/kg/min)
 *
 * @remarks
 * All values in mL/kg/min.
 * @see Ehrman (2010), ACSM's Resource Manual for Guidelines for Exercise Testing and Prescription, 6th ed.
 *
 * @example
 * cardiovascular.vo2.vo2Reserve(50); // ≈ 46.5 (resting VO2 defaults to 3.5 mL/kg/min)
 * cardiovascular.vo2.vo2Reserve(50, 4); // 46
 */
export function vo2Reserve(vo2Max: number, vo2Rest: number = 3.5): number {
  check.positive(vo2Max, 'vo2Max');
  check.inRange(vo2Rest, 0, vo2Max, 'vo2Rest');
  return vo2Max - vo2Rest;
}

/**
 * Computes a target VO2 at a given exercise intensity, using the
 * Karvonen-style VO2 reserve method.
 * @param vo2Max - maximum oxygen uptake
 * @param vo2Rest - resting oxygen uptake
 * @param intensity - target intensity as a decimal fraction (e.g. 0.6 for 60%)
 *
 * @remarks
 * VO2 values in mL/kg/min.
 *
 * @example
 * // 60% of VO2 reserve
 * cardiovascular.vo2.vo2Target(50, 3.5, 0.6); // ≈ 31.4 (mL/kg/min)
 */
export function vo2Target(vo2Max: number, vo2Rest: number, intensity: number): number {
  check.positive(vo2Max, 'vo2Max');
  check.inRange(vo2Rest, 0, vo2Max, 'vo2Rest');
  check.fraction(intensity, 'intensity');
  return intensity * (vo2Max - vo2Rest) + vo2Rest;
}