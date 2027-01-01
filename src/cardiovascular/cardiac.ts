/**
 * Maximum heart rate estimators, training-zone heart rates and mean arterial pressure.
 *
 * @module
 */
import * as check from '../validation.js';
/**
 * Formula relating age to maximum heart rate.
 *
 * @group Maximum heart rate
 */
export interface CardiacEstimator {
  /**
   * Predicts the maximum heart rate from age.
   * @param age Age in years.
   * @returns The predicted maximum heart rate.
   *
   * @example
   * const estimator = new cardiovascular.cardiac.Gellish();
   * estimator.predict(40); // 179
   */
  predict(age: number): number;

  /**
   * Calculates the age based on the given heart rate.
   * @param hr The heart rate.
   * @returns The calculated age.
   *
   * @example
   * const estimator = new cardiovascular.cardiac.Gellish();
   * estimator.age(180); // ≈ 38.57
   */
  age(hr: number): number;
}

/**
 * Astrand's formula for estimating maximum heart rate.
 * Use this when a more conservative estimate is needed for general population.
 *
 * @remarks
 * Age in years; heart rate in beats per minute. Intended for ages 4 to 34.
 * @see {@link http://www.dtic.mil/dtic/tr/fulltext/u2/a062385.pdf | Astrand source report (DTIC)}
 *
 * @group Maximum heart rate
 *
 * @example
 * const astrand = new cardiovascular.cardiac.Astrand();
 * astrand.predict(25); // ≈ 195.6
 */
export class Astrand implements CardiacEstimator {
  /**
   * Predicts the maximum heart rate using Astrand's formula.
   * @param age Age in years.
   * @returns The predicted maximum heart rate.
   * @example
   * const astrand = new cardiovascular.cardiac.Astrand();
   * const maxHR = astrand.predict(35); // Returns the predicted max HR
   */
  predict(age: number): number {
    check.age(age);
    return 216.6 - (0.84 * age);
  }

  /**
   * Calculates the age based on the given heart rate using Astrand's formula.
   * @param hr The heart rate.
   * @returns The calculated age.
   * @example
   * const astrand = new cardiovascular.cardiac.Astrand();
   * const age = astrand.age(180); // Returns the calculated age
   */
  age(hr: number): number {
    check.heartRate(hr);
    return check.age((hr - 216.6) / -0.84);
  }
}

/**
 * HF (Heart and Fitness) formula for estimating maximum heart rate.
 * Use this for a simple, widely recognized estimate suitable for general population.
 *
 * @remarks
 * Age in years; heart rate in beats per minute. Haskell and Fox; recommended for older adults.
 * @see {@link https://en.wikipedia.org/wiki/Heart_rate#Haskell_and_Fox | Haskell and Fox formula}
 *
 * @group Maximum heart rate
 *
 * @example
 * const hF = new cardiovascular.cardiac.HF();
 * hF.predict(40); // 180
 */
export class HF implements CardiacEstimator {
  /**
   * Predicts the maximum heart rate using the HF formula.
   * @param age Age in years.
   * @returns The predicted maximum heart rate.
   * @example
   * const hf = new cardiovascular.cardiac.HF();
   * const maxHR = hf.predict(35); // Returns the predicted max HR
   */
  predict(age: number): number {
    check.age(age);
    return 220 - age;
  }

  /**
   * Calculates the age based on the given heart rate using the HF formula.
   * @param hr The heart rate.
   * @returns The calculated age.
   * @example
   * const hf = new cardiovascular.cardiac.HF();
   * const age = hf.age(180); // Returns the calculated age
   */
  age(hr: number): number {
    check.heartRate(hr);
    return check.age(220 - hr);
  }
}

/**
 * Gellish formula for estimating maximum heart rate.
 * Use this for a more recent and well-researched estimate suitable for general adult population.
 *
 * @remarks
 * Age in years; heart rate in beats per minute. Adults in a fitness program, across a broad range of age and fitness.
 * @see Gellish et al. (2007), Med Sci Sports Exerc 39(5):822-829. {@link https://doi.org/10.1097/mss.0b013e31803349c6 | doi:10.1097/mss.0b013e31803349c6}
 *
 * @group Maximum heart rate
 *
 * @example
 * const gellish = new cardiovascular.cardiac.Gellish();
 * gellish.predict(40); // 179
 */
export class Gellish implements CardiacEstimator {
  /**
   * Predicts the maximum heart rate using Gellish's formula.
   * @param age Age in years.
   * @returns The predicted maximum heart rate.
   * @example
   * const gellish = new cardiovascular.cardiac.Gellish();
   * const maxHR = gellish.predict(35); // Returns the predicted max HR
   */
  predict(age: number): number {
    check.age(age);
    return 207 - (0.7 * age);
  }

  /**
   * Calculates the age based on the given heart rate using Gellish's formula.
   * @param hr The heart rate.
   * @returns The calculated age.
   * @example
   * const gellish = new cardiovascular.cardiac.Gellish();
   * const age = gellish.age(180); // Returns the calculated age
   */
  age(hr: number): number {
    check.heartRate(hr);
    return check.age((hr - 207.0) / -0.7);
  }
}


/**
 * Gulati formula for estimating maximum heart rate in women.
 * Use this specifically for female subjects, as it's based on a large study of women.
 *
 * @remarks
 * Age in years; heart rate in beats per minute. Derived from asymptomatic middle-aged women referred for stress testing.
 * @see Gulati et al. (2010), Circulation 122(2):130-137. {@link https://doi.org/10.1161/CIRCULATIONAHA.110.939249 | doi:10.1161/CIRCULATIONAHA.110.939249}
 *
 * @group Maximum heart rate
 *
 * @example
 * const gulati = new cardiovascular.cardiac.Gulati();
 * gulati.predict(40); // ≈ 170.8
 */
export class Gulati implements CardiacEstimator {
  /**
   * Predicts the maximum heart rate for women using Gulati's formula.
   * @param age Age in years.
   * @returns The predicted maximum heart rate.
   * @example
   * const gulati = new cardiovascular.cardiac.Gulati();
   * const maxHR = gulati.predict(35); // Returns the predicted max HR for a woman
   */
  predict(age: number): number {
    check.age(age);
    return 206 - (0.88 * age);
  }

  /**
   * Calculates the age based on the given heart rate using Gulati's formula.
   * @param hr The heart rate.
   * @returns The calculated age.
   * @example
   * const gulati = new cardiovascular.cardiac.Gulati();
   * const age = gulati.age(180); // Returns the calculated age for a woman
   */
  age(hr: number): number {
    check.heartRate(hr);
    return check.age((hr - 206.0) / -0.88);
  }
}

/**
 * Londeree and Moeschberger (LM) formula for estimating maximum heart rate.
 * Use this for a more precise estimate that accounts for slight variations across different populations.
 *
 * @remarks
 * Age in years; heart rate in beats per minute.
 *
 * @group Maximum heart rate
 *
 * @example
 * const lM = new cardiovascular.cardiac.LM();
 * lM.predict(40); // ≈ 177.9
 */
export class LM implements CardiacEstimator {
  /**
   * Predicts the maximum heart rate using the Londeree and Moeschberger formula.
   * @param age Age in years.
   * @returns The predicted maximum heart rate.
   * @example
   * const lm = new cardiovascular.cardiac.LM();
   * const maxHR = lm.predict(35); // Returns the predicted max HR
   */
  predict(age: number): number {
    check.age(age);
    return 206.3 - (0.711 * age);
  }

  /**
   * Calculates the age based on the given heart rate using the LM formula.
   * @param hr The heart rate.
   * @returns The calculated age.
   * @example
   * const lm = new cardiovascular.cardiac.LM();
   * const age = lm.age(180); // Returns the calculated age
   */
  age(hr: number): number {
    check.heartRate(hr);
    return check.age((hr - 206.3) / -0.711);
  }
}

/**
 * Miller formula for estimating maximum heart rate.
 * Use this as an alternative to the standard 220-age formula, offering a slightly different slope.
 *
 * @remarks
 * Age in years; heart rate in beats per minute.
 *
 * @group Maximum heart rate
 *
 * @example
 * const miller = new cardiovascular.cardiac.Miller();
 * miller.predict(40); // 183
 */
export class Miller implements CardiacEstimator {
  /**
   * Predicts the maximum heart rate using Miller's formula.
   * @param age Age in years.
   * @returns The predicted maximum heart rate.
   * @example
   * const miller = new cardiovascular.cardiac.Miller();
   * const maxHR = miller.predict(35); // Returns the predicted max HR
   */
  predict(age: number): number {
    check.age(age);
    return 217 - (0.85 * age);
  }

  /**
   * Calculates the age based on the given heart rate using Miller's formula.
   * @param hr The heart rate.
   * @returns The calculated age.
   * @example
   * const miller = new cardiovascular.cardiac.Miller();
   * const age = miller.age(180); // Returns the calculated age
   */
  age(hr: number): number {
    check.heartRate(hr);
    return check.age((hr - 217) / -0.85);
  }
}

/**
  * Nes formula for estimating maximum heart rate.
  * Use this for a formula derived from a large, healthy population study.
 *
 * @remarks
 * Age in years; heart rate in beats per minute. Derived from healthy subjects.
 * @see Nes et al. (2013), Scand J Med Sci Sports 23(6):697-704.
 *
 * @group Maximum heart rate
 *
 * @example
 * const nes = new cardiovascular.cardiac.Nes();
 * nes.predict(40); // ≈ 185.4
 */
export class Nes implements CardiacEstimator {
  /**
    * Predicts the maximum heart rate using Nes' formula.
    * @param age Age in years.
    * @returns The predicted maximum heart rate.
    * @example
    * const nes = new cardiovascular.cardiac.Nes();
    * const maxHR = nes.predict(35); // Returns the predicted max HR
    */
  predict(age: number): number {
    check.age(age);
    return 211 - (0.64 * age);
  }

  /**
    * Calculates the age based on the given heart rate using Nes' formula.
    * @param hr The heart rate.
    * @returns The calculated age.
    * @example
    * const nes = new cardiovascular.cardiac.Nes();
    * const age = nes.age(180); // Returns the calculated age
    */
  age(hr: number): number {
    check.heartRate(hr);
    return check.age((hr - 211) / -0.64);
  }
}

/**
  * Oakland University Linear formula for estimating maximum heart rate.
  * Use this for a formula derived from meta-analysis of multiple studies.
 *
 * @remarks
 * Age in years; heart rate in beats per minute.
 * @see Gellish et al. (2007), Med Sci Sports Exerc 39(5):822-829. {@link https://doi.org/10.1097/mss.0b013e31803349c6 | doi:10.1097/mss.0b013e31803349c6}
 *
 * @group Maximum heart rate
 *
 * @example
 * const oaklandL = new cardiovascular.cardiac.OaklandL();
 * oaklandL.predict(40); // ≈ 180.1
 */
export class OaklandL implements CardiacEstimator {
  /**
    * Predicts the maximum heart rate using the Oakland University Linear formula.
    * @param age Age in years.
    * @returns The predicted maximum heart rate.
    * @example
    * const oaklandL = new cardiovascular.cardiac.OaklandL();
    * const maxHR = oaklandL.predict(35); // Returns the predicted max HR
    */
  predict(age: number): number {
    check.age(age);
    return 206.9 - (0.67 * age);
  }

  /**
    * Calculates the age based on the given heart rate using the Oakland University Linear formula.
    * @param hr The heart rate.
    * @returns The calculated age.
    * @example
    * const oaklandL = new cardiovascular.cardiac.OaklandL();
    * const age = oaklandL.age(180); // Returns the calculated age
    */
  age(hr: number): number {
    check.heartRate(hr);
    return check.age((hr - 206.9) / -0.67);
  }
}

/**
  * Oakland University Non-Linear 1 formula for estimating maximum heart rate.
  * Use this for a non-linear approach that may better fit certain populations.
 *
 * @remarks
 * Age in years; heart rate in beats per minute.
 * @see Gellish et al. (2007), Med Sci Sports Exerc 39(5):822-829. {@link https://doi.org/10.1097/mss.0b013e31803349c6 | doi:10.1097/mss.0b013e31803349c6}
 *
 * @group Maximum heart rate
 *
 * @example
 * const oaklandNL1 = new cardiovascular.cardiac.OaklandNL1();
 * oaklandNL1.predict(40); // ≈ 180.3
 */
export class OaklandNL1 implements CardiacEstimator {
  /**
    * Predicts the maximum heart rate using the Oakland University Non-Linear 1 formula.
    * @param age Age in years.
    * @returns The predicted maximum heart rate.
    * @example
    * const oaklandNL1 = new cardiovascular.cardiac.OaklandNL1();
    * const maxHR = oaklandNL1.predict(35); // Returns the predicted max HR
    */
  predict(age: number): number {
    check.age(age);
    return 191.5 - (0.007 * Math.pow(age, 2));
  }

  /**
    * Calculates the age based on the given heart rate using the Oakland University Non-Linear 1 formula.
    * @param hr The heart rate.
    * @returns The calculated age.
    * @example
    * const oaklandNL1 = new cardiovascular.cardiac.OaklandNL1();
    * const age = oaklandNL1.age(180); // Returns the calculated age
    */
  age(hr: number): number {
    check.heartRate(hr);
    return check.age(Math.sqrt((191.5 - hr) / 0.007));
  }
}

/**
  * Oakland University Non-Linear 2 formula for estimating maximum heart rate.
  * Use this for another non-linear approach that may better fit certain populations.
 *
 * @remarks
 * Age in years; heart rate in beats per minute.
 * @see Gellish et al. (2007), Med Sci Sports Exerc 39(5):822-829. {@link https://doi.org/10.1097/mss.0b013e31803349c6 | doi:10.1097/mss.0b013e31803349c6}
 *
 * @group Maximum heart rate
 *
 * @example
 * const oaklandNL2 = new cardiovascular.cardiac.OaklandNL2();
 * oaklandNL2.predict(40); // ≈ 180.6
 */
export class OaklandNL2 implements CardiacEstimator {
  /**
    * Predicts the maximum heart rate using the Oakland University Non-Linear 2 formula.
    * @param age Age in years.
    * @returns The predicted maximum heart rate.
    * @example
    * const oaklandNL2 = new cardiovascular.cardiac.OaklandNL2();
    * const maxHR = oaklandNL2.predict(35); // Returns the predicted max HR
    */
  predict(age: number): number {
    check.age(age);
    return 163 + (1.16 * age) - (0.018 * Math.pow(age, 2));
  }

  /**
    * Calculates the age based on the given heart rate using the Oakland University Non-Linear 2 formula.
    * @param hr The heart rate.
    * @returns The calculated age.
    * @example
    * const oaklandNL2 = new cardiovascular.cardiac.OaklandNL2();
    * const age = oaklandNL2.age(180); // Returns the calculated age
    */
  age(hr: number): number {
    check.heartRate(hr);
    return check.age((-10. / 9) * (Math.sqrt(8176 - 45 * hr) - 29));
  }
}

/**
  * Robergs and Landwehr (RL) formula for estimating maximum heart rate.
  * Use this for a formula derived from a comprehensive review of max HR literature.
 *
 * @remarks
 * Age in years; heart rate in beats per minute.
 * @see Robergs and Landwehr (2002), Journal of Exercise Physiology 5(2):1-10.
 *
 * @group Maximum heart rate
 *
 * @example
 * const rL = new cardiovascular.cardiac.RL();
 * rL.predict(40); // ≈ 178.4
 */
export class RL implements CardiacEstimator {
  /**
    * Predicts the maximum heart rate using the Robergs and Landwehr formula.
    * @param age Age in years.
    * @returns The predicted maximum heart rate.
    * @example
    * const rl = new cardiovascular.cardiac.RL();
    * const maxHR = rl.predict(35); // Returns the predicted max HR
    */
  predict(age: number): number {
    check.age(age);
    return 205.8 - (0.685 * age);
  }

  /**
    * Calculates the age based on the given heart rate using the RL formula.
    * @param hr The heart rate.
    * @returns The calculated age.
    * @example
    * const rl = new cardiovascular.cardiac.RL();
    * const age = rl.age(180); // Returns the calculated age
    */
  age(hr: number): number {
    check.heartRate(hr);
    return check.age((hr - 205.8) / -0.685);
  }
}

/**
  * Tanaka, Monahan, & Seals (TMS) formula for estimating maximum heart rate.
  * Use this for a well-validated formula applicable across a wide age range and fitness levels.
 *
 * @remarks
 * Age in years; heart rate in beats per minute. Healthy men and women.
 * @see Tanaka, Monahan and Seals (2001), J Am Coll Cardiol 37(1):153-156. {@link https://doi.org/10.1016/S0735-1097(00)01054-8 | doi:10.1016/S0735-1097(00)01054-8}
 *
 * @group Maximum heart rate
 *
 * @example
 * const tMS = new cardiovascular.cardiac.TMS();
 * tMS.predict(40); // 180
 */
export class TMS implements CardiacEstimator {
  /**
    * Predicts the maximum heart rate using the Tanaka, Monahan, & Seals formula.
    * @param age Age in years.
    * @returns The predicted maximum heart rate.
    * @example
    * const tms = new cardiovascular.cardiac.TMS();
    * const maxHR = tms.predict(35); // Returns the predicted max HR
    */
  predict(age: number): number {
    check.age(age);
    return 208 - (0.7 * age);
  }

  /**
    * Calculates the age based on the given heart rate using the TMS formula.
    * @param hr The heart rate.
    * @returns The calculated age.
    * @example
    * const tms = new cardiovascular.cardiac.TMS();
    * const age = tms.age(180); // Returns the calculated age
    */
  age(hr: number): number {
    check.heartRate(hr);
    return check.age((hr - 208) / -0.7);
  }
}

/**
  * Calculates the mean arterial pressure.
  * Use this to estimate average blood pressure during a single cardiac cycle.
  * @param diastolic_bp The diastolic blood pressure.
  * @param systolic_bp The systolic blood pressure.
  * @returns The mean arterial pressure.
  * @example
  * const map = mean_arterial_pressure(80, 120); // Returns 93.33
 *
 * @remarks
 * Any pressure unit, typically mmHg; the result is in the same unit.
 *
 * @group Blood pressure
  */
export function mean_arterial_pressure(diastolic_bp: number, systolic_bp: number): number {
  check.positive(diastolic_bp, 'diastolic_bp');
  check.positive(systolic_bp, 'systolic_bp');
  check.inRange(diastolic_bp, 0, systolic_bp, 'diastolic_bp');
  return ((2 * diastolic_bp) + systolic_bp) / 3;
}

/**
  * Calculates the target heart rate using the Karvonen formula.
  * Use this for determining training zones based on heart rate reserve.
  * @param intensity The desired intensity as a decimal (e.g., 0.7 for 70%).
  * @param rest The resting heart rate.
  * @param maximum The maximum heart rate.
  * @returns The target heart rate.
  * @example
  * const targetHR = karvonen(0.7, 60, 180); // Returns the target heart rate at 70% intensity
 *
 * @remarks
 * Heart rates in beats per minute; intensity as a decimal, typically 0.5 to 0.85.
 *
 * @group Training zones
  */
export function karvonen(intensity: number, rest: number, maximum: number): number {
  check.fraction(intensity, 'intensity');
  check.heartRate(maximum, 'maximum heart rate');
  check.inRange(rest, 20, maximum, 'resting heart rate');
  return intensity * (maximum - rest) + rest;
}

/**
  * Calculates the target heart rate using the Zoladz method.
  * Use this for determining training zones based on maximum heart rate.
  * @param hrMax The maximum heart rate.
  * @param adjuster The adjustment value (typically 50 for zone 1, 40 for zone 2, etc.).
  * @returns The target heart rate for the specified zone.
  * @example
  * const targetHR = zoladz(180, 50); // Returns the target heart rate for zone 1
 *
 * @remarks
 * Heart rates in beats per minute. Zones 1 to 5 use adjusters of 50, 40, 30, 20 and 10; zones are accurate to about 5 bpm either way.
 *
 * @group Training zones
  */
export function zoladz(hrMax: number, adjuster: number): number {
  check.heartRate(hrMax, 'hrMax');
  check.inRange(adjuster, 0, hrMax, 'adjuster');
  return hrMax - adjuster;
}