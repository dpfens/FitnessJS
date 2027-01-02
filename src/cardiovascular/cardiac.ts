/**
 * Maximum heart rate from age, training target heart rates and mean arterial pressure, with a comparison of the twelve formulas.
 *
 * **Not medical advice.** A predicted maximum can be off by 10 to 20 beats per minute for a healthy person, and more with heart disease or drugs such as beta blockers. Get clearance before hard exercise if you have a heart or lung condition.
 *
 * ## Choosing a maximum heart rate formula
 *
 * - General adults: {@link TMS} or {@link Gellish}
 * - Women: {@link Gulati}
 * - Older adults: {@link TMS}, which falls more slowly with age than {@link HF}
 * - Matching an existing plan or device: whichever it used, often {@link HF}
 *
 * A measured maximum from a supervised test beats all of them.
 *
 * | Formula | Equation | Age 20 | Age 40 | Age 70 |
 * |---|---|---|---|---|
 * | {@link Astrand} | `216.6 − 0.84 × age` | 199.8 | 183 | 157.8 |
 * | {@link HF} | `220 − age` | 200 | 180 | 150 |
 * | {@link Gellish} | `207 − 0.7 × age` | 193 | 179 | 158 |
 * | {@link Gulati} | `206 − 0.88 × age` | 188.4 | 170.8 | 144.4 |
 * | {@link LM} | `206.3 − 0.711 × age` | 192.1 | 177.9 | 156.5 |
 * | {@link Miller} | `217 − 0.85 × age` | 200 | 183 | 157.5 |
 * | {@link Nes} | `211 − 0.64 × age` | 198.2 | 185.4 | 166.2 |
 * | {@link OaklandL} | `206.9 − 0.67 × age` | 193.5 | 180.1 | 160 |
 * | {@link OaklandNL1} | `191.5 − 0.007 × age²` | 188.7 | 180.3 | 157.2 |
 * | {@link OaklandNL2} | `163 + 1.16 × age − 0.018 × age²` | 179 | 180.6 | 156 |
 * | {@link RL} | `205.8 − 0.685 × age` | 192.1 | 178.4 | 157.9 |
 * | {@link TMS} | `208 − 0.7 × age` | 194 | 180 | 159 |
 *
 * ## Training targets
 *
 * {@link karvonen} uses heart rate reserve (maximum minus resting). {@link zoladz} subtracts a fixed number of beats from the maximum.
 *
 * @module
 */
import * as check from '../validation.js';
/**
 * Common shape of the maximum heart rate formulas: age to heart rate, and back.
 *
 * `age(hr)` inverts the formula and throws a `RangeError` if the answer is not an age from 0 to 130. It says what age the formula associates with that maximum, not anything about a person's fitness.
 *
 * @example
 * const formula: cardiovascular.CardiacEstimator = new TMS();
 * formula.predict(40); // 180
 * formula.age(180); // 40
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
 * Maximum heart rate by the Astrand formula, `216.6 − 0.84 × age`.
 *
 * ## Equation
 *
 * `HRmax = 216.6 − 0.84 × age`, age in years, result in beats per minute.
 *
 * ## Study population
 *
 * Astrand's work covered ages 4 to 34.
 *
 * ## Limitations
 *
 * Do not rely on it outside that age range.
 *
 * ## Compared with alternatives
 *
 * At age 40 it gives 183 bpm and at 70 157.8 bpm; {@link TMS} gives 180 and 159. See the {@link cardiovascular.cardiac | comparison table}.
 *
 * ## Source
 *
 * Astrand, {@link http://www.dtic.mil/dtic/tr/fulltext/u2/a062385.pdf | source report (DTIC)}. **Unverified:** the constants come from this library's code and were not checked against the original.
 *
 * @example
 * new Astrand().predict(40); // 183
 * new Astrand().age(175); // ≈ 49.52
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
 * Maximum heart rate as `220 − age`, the familiar rule of thumb attributed to Haskell and Fox.
 *
 * ## Equation
 *
 * `HRmax = 220 − age`, age in years, result in beats per minute.
 *
 * ## Study population
 *
 * Not fitted to a defined sample; drawn from earlier studies.
 *
 * ## Limitations
 *
 * Commonly reads high for the young and low for older adults.
 *
 * ## Compared with alternatives
 *
 * At age 40 it gives 180 bpm and at 70 150 bpm; {@link TMS} gives 180 and 159. See the {@link cardiovascular.cardiac | comparison table}.
 *
 * ## Source
 *
 * Haskell and Fox; see {@link https://en.wikipedia.org/wiki/Heart_rate#Haskell_and_Fox | the summary}. **Unverified:** the constants come from this library's code and were not checked against the original.
 *
 * @example
 * new HF().predict(40); // 180
 * new HF().age(175); // 45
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
 * Maximum heart rate by the Gellish linear formula, `207 − 0.7 × age`, from longitudinal data on adults.
 *
 * ## Equation
 *
 * `HRmax = 207 − 0.7 × age`, age in years, result in beats per minute.
 *
 * ## Study population
 *
 * Adults in a fitness program, across a broad range of age and fitness.
 *
 * ## Limitations
 *
 * A population average; individuals commonly differ by 10 beats per minute or more.
 *
 * ## Compared with alternatives
 *
 * At age 40 it gives 179 bpm and at 70 158 bpm; {@link TMS} gives 180 and 159. See the {@link cardiovascular.cardiac | comparison table}.
 *
 * ## Source
 *
 * Gellish et al. (2007), {@link https://doi.org/10.1097/mss.0b013e31803349c6 | Med Sci Sports Exerc 39:822–829}. **Unverified:** the constants come from this library's code and were not checked against the original.
 *
 * @example
 * new Gellish().predict(40); // 179
 * new Gellish().age(175); // ≈ 45.71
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
 * Maximum heart rate for women by the Gulati formula, `206 − 0.88 × age`.
 *
 * ## Equation
 *
 * `HRmax = 206 − 0.88 × age`, age in years, result in beats per minute.
 *
 * ## Study population
 *
 * Asymptomatic middle-aged women referred for stress testing.
 *
 * ## Limitations
 *
 * Women only; the class does not check sex.
 *
 * ## Compared with alternatives
 *
 * At age 40 it gives 170.8 bpm and at 70 144.4 bpm; {@link TMS} gives 180 and 159. See the {@link cardiovascular.cardiac | comparison table}.
 *
 * ## Source
 *
 * Gulati et al. (2010), {@link https://doi.org/10.1161/CIRCULATIONAHA.110.939249 | Circulation 122:130–137}. **Unverified:** the constants come from this library's code and were not checked against the original.
 *
 * @example
 * new Gulati().predict(40); // 170.8
 * new Gulati().age(175); // ≈ 35.23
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
 * Maximum heart rate by Londeree and Moeschberger, `206.3 − 0.711 × age`.
 *
 * ## Equation
 *
 * `HRmax = 206.3 − 0.711 × age`, age in years, result in beats per minute.
 *
 * ## Study population
 *
 * Pooled data from published studies.
 *
 * ## Limitations
 *
 * Training status and test type also affect maximum heart rate.
 *
 * ## Compared with alternatives
 *
 * At age 40 it gives 177.9 bpm and at 70 156.5 bpm; {@link TMS} gives 180 and 159. See the {@link cardiovascular.cardiac | comparison table}.
 *
 * ## Source
 *
 * Londeree and Moeschberger (1982), *Research Quarterly for Exercise and Sport* 53:297–304. **Unverified:** the constants come from this library's code and were not checked against the original.
 *
 * @example
 * new LM().predict(40); // ≈ 177.9
 * new LM().age(175); // ≈ 44.02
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
 * Maximum heart rate by the Miller formula, `217 − 0.85 × age`.
 *
 * ## Equation
 *
 * `HRmax = 217 − 0.85 × age`, age in years, result in beats per minute.
 *
 * ## Study population
 *
 * Not documented.
 *
 * ## Limitations
 *
 * No population information is available, so prefer a better documented formula.
 *
 * ## Compared with alternatives
 *
 * At age 40 it gives 183 bpm and at 70 157.5 bpm; {@link TMS} gives 180 and 159. See the {@link cardiovascular.cardiac | comparison table}.
 *
 * ## Source
 *
 * Miller et al. (1993). **Unverified:** the constants come from this library's code and were not checked against the original.
 *
 * @example
 * new Miller().predict(40); // 183
 * new Miller().age(175); // ≈ 49.41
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
 * Maximum heart rate by Nes, `211 − 0.64 × age`, from a large healthy Norwegian sample.
 *
 * ## Equation
 *
 * `HRmax = 211 − 0.64 × age`, age in years, result in beats per minute.
 *
 * ## Study population
 *
 * Healthy adults in the HUNT Fitness Study.
 *
 * ## Limitations
 *
 * Gives higher values than most formulas at older ages.
 *
 * ## Compared with alternatives
 *
 * At age 40 it gives 185.4 bpm and at 70 166.2 bpm; {@link TMS} gives 180 and 159. See the {@link cardiovascular.cardiac | comparison table}.
 *
 * ## Source
 *
 * Nes et al. (2013), *Scand J Med Sci Sports* 23:697–704. **Unverified:** the constants come from this library's code and were not checked against the original.
 *
 * @example
 * new Nes().predict(40); // 185.4
 * new Nes().age(175); // 56.25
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
 * The Oakland University linear formula, `206.9 − 0.67 × age`, for maximum heart rate.
 *
 * ## Equation
 *
 * `HRmax = 206.9 − 0.67 × age`, age in years, result in beats per minute.
 *
 * ## Study population
 *
 * Adults followed longitudinally at Oakland University.
 *
 * ## Limitations
 *
 * Nearly the same as other linear fits.
 *
 * ## Compared with alternatives
 *
 * At age 40 it gives 180.1 bpm and at 70 160 bpm; {@link TMS} gives 180 and 159. See the {@link cardiovascular.cardiac | comparison table}.
 *
 * ## Source
 *
 * Gellish et al. (2007), {@link https://doi.org/10.1097/mss.0b013e31803349c6 | Med Sci Sports Exerc 39:822–829}. **Unverified:** the constants come from this library's code and were not checked against the original.
 *
 * @example
 * new OaklandL().predict(40); // 180.1
 * new OaklandL().age(175); // ≈ 47.61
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
 * The first Oakland University curved formula, `191.5 − 0.007 × age²`, for maximum heart rate.
 *
 * ## Equation
 *
 * `HRmax = 191.5 − 0.007 × age²`, age in years, result in beats per minute.
 *
 * ## Study population
 *
 * Adults followed longitudinally at Oakland University.
 *
 * ## Limitations
 *
 * Reads low for young adults; do not use for children.
 *
 * ## Compared with alternatives
 *
 * At age 40 it gives 180.3 bpm and at 70 157.2 bpm; {@link TMS} gives 180 and 159. See the {@link cardiovascular.cardiac | comparison table}.
 *
 * ## Source
 *
 * Gellish et al. (2007), {@link https://doi.org/10.1097/mss.0b013e31803349c6 | Med Sci Sports Exerc 39:822–829}. **Unverified:** the constants come from this library's code and were not checked against the original.
 *
 * @example
 * new OaklandNL1().predict(40); // 180.3
 * new OaklandNL1().age(175); // ≈ 48.55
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
 * The second Oakland University curved formula, a quadratic that peaks near age 32.
 *
 * ## Equation
 *
 * `HRmax = 163 + 1.16 × age − 0.018 × age²`, age in years, result in beats per minute.
 *
 * ## Study population
 *
 * Adults followed longitudinally at Oakland University.
 *
 * ## Limitations
 *
 * Falls off steeply outside the adult ages studied. `age()` cannot solve heart rates above about 181.7 and returns the older of the two ages.
 *
 * ## Compared with alternatives
 *
 * At age 40 it gives 180.6 bpm and at 70 156 bpm; {@link TMS} gives 180 and 159. See the {@link cardiovascular.cardiac | comparison table}.
 *
 * ## Source
 *
 * Gellish et al. (2007), {@link https://doi.org/10.1097/mss.0b013e31803349c6 | Med Sci Sports Exerc 39:822–829}. **Unverified:** the constants come from this library's code and were not checked against the original.
 *
 * @example
 * new OaklandNL2().predict(40); // 180.6
 * new OaklandNL2().age(175); // ≈ 12.95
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
 * Maximum heart rate by Robergs and Landwehr, `205.8 − 0.685 × age`.
 *
 * ## Equation
 *
 * `HRmax = 205.8 − 0.685 × age`, age in years, result in beats per minute.
 *
 * ## Study population
 *
 * A review of published equations rather than new subjects.
 *
 * ## Limitations
 *
 * The authors noted that no formula predicts individuals well.
 *
 * ## Compared with alternatives
 *
 * At age 40 it gives 178.4 bpm and at 70 157.9 bpm; {@link TMS} gives 180 and 159. See the {@link cardiovascular.cardiac | comparison table}.
 *
 * ## Source
 *
 * Robergs and Landwehr (2002), *JEPonline* 5(2):1–10. **Unverified:** the constants come from this library's code and were not checked against the original.
 *
 * @example
 * new RL().predict(40); // 178.4
 * new RL().age(175); // ≈ 44.96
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
 * Maximum heart rate by Tanaka, Monahan and Seals, `208 − 0.7 × age`, from a meta-analysis and laboratory study of healthy adults.
 *
 * ## Equation
 *
 * `HRmax = 208 − 0.7 × age`, age in years, result in beats per minute.
 *
 * ## Study population
 *
 * Healthy men and women across the adult age range.
 *
 * ## Limitations
 *
 * The spread between individuals is about 10 beats per minute.
 *
 * ## Compared with alternatives
 *
 * At age 40 it gives 180 bpm, against 180 from {@link HF}. See the {@link cardiovascular.cardiac | comparison table}.
 *
 * ## Source
 *
 * Tanaka, Monahan and Seals (2001), {@link https://doi.org/10.1016/S0735-1097(00)01054-8 | J Am Coll Cardiol 37:153–156}. **Unverified:** the constants come from this library's code and were not checked against the original.
 *
 * @example
 * new TMS().predict(40); // 180
 * new TMS().age(175); // ≈ 47.14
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
 * Mean arterial pressure estimated from systolic and diastolic blood pressure.
 *
 * `MAP = (2 × diastolic + systolic) / 3`. The weighting reflects that the heart spends about twice as long relaxing as contracting, so it is less accurate at fast heart rates.
 *
 * Note the argument order: **diastolic first**. Use one pressure unit, usually mmHg. Not for clinical decisions.
 *
 * @param diastolic_bp - Diastolic pressure.
 * @param systolic_bp - Systolic pressure.
 * @returns Mean arterial pressure in the same unit.
 *
 * @example
 * mean_arterial_pressure(80, 120); // ≈ 93.33
 */
export function mean_arterial_pressure(diastolic_bp: number, systolic_bp: number): number {
  check.positive(diastolic_bp, 'diastolic_bp');
  check.positive(systolic_bp, 'systolic_bp');
  check.inRange(diastolic_bp, 0, systolic_bp, 'diastolic_bp');
  return ((2 * diastolic_bp) + systolic_bp) / 3;
}

/**
 * Target training heart rate by the Karvonen method, which takes resting heart rate into account.
 *
 * `target = intensity × (maximum − rest) + rest`. Typical intensities run from 0.5 (easy) to 0.85 (hard). Measure resting heart rate on waking.
 *
 * Source: Karvonen, Kentala and Mustala (1957), *Ann Med Exp Biol Fenn* 35:307–315. **Unverified** against the paper.
 *
 * @param intensity - Fraction of heart rate reserve, as a decimal.
 * @param rest - Resting heart rate in bpm.
 * @param maximum - Maximum heart rate in bpm, measured or predicted.
 * @returns Target heart rate in bpm.
 *
 * @example
 * karvonen(0.7, 60, 180); // 144
 */
export function karvonen(intensity: number, rest: number, maximum: number): number {
  check.fraction(intensity, 'intensity');
  check.heartRate(maximum, 'maximum heart rate');
  check.inRange(rest, 20, maximum, 'resting heart rate');
  return intensity * (maximum - rest) + rest;
}

/**
 * Training zone heart rate by the Zoladz method: a fixed number of beats below maximum.
 *
 * `target = maximum − adjuster`. Zones 1 to 5 use adjusters of 50, 40, 30, 20 and 10, each zone spanning about 5 bpm either side. Unlike {@link karvonen} it ignores resting heart rate.
 *
 * **Unverified:** attributed to Jerzy Zoladz; the original publication was not checked.
 *
 * @param hrMax - Maximum heart rate in bpm.
 * @param adjuster - Beats below maximum for the zone.
 * @returns The zone's center heart rate in bpm.
 *
 * @example
 * zoladz(185, 30); // 155
 */
export function zoladz(hrMax: number, adjuster: number): number {
  check.heartRate(hrMax, 'hrMax');
  check.inRange(adjuster, 0, hrMax, 'adjuster');
  return hrMax - adjuster;
}