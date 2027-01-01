/**
 * One-repetition maximum (1RM) estimates, jump power and bodyweight-adjusted lifting scores.
 *
 * @module
 */
import * as check from '../validation.js';
import { Gender } from "../enums.js";

/**
   * Represents a class for comparing and calculating various exercise physiology metrics.
   * This class is useful for researchers, trainers, and athletes to evaluate performance
   * across different weight classes and genders.
 *
 * @group Strength scoring
 *
 * @example
 * const athlete = new strength.Compare(Gender.Male, 80);
 * athlete.oCarroll(150); // ≈ 42.17
 */
export class Compare {
  private gender: Gender;
  private weight: number;

  /**
   * Creates a new Compare instance.
   * @param gender - The gender of the athlete (Male or Female).
   * @param weight - The body weight of the athlete in kilograms.
   * 
   * @example
   * const athlete = new Compare(Gender.Male, 80);
   */
  constructor(gender: Gender, weight: number) {
      this.gender = check.gender(gender);
      this.weight = check.positive(weight, 'body weight (kg)');
  }

  /**
   * Calculates the O'Carroll coefficient for a given weight lifted.
   * Used to compare strength across different body weights.
   * 
   * @param weightLifted - The weight lifted by the athlete in kilograms.
   * @returns The O'Carroll coefficient.
   * 
   * @example
   * const athlete = new Compare(Gender.Male, 80);
   * const oCarrollCoeff = athlete.oCarroll(150);
   */
  oCarroll(weightLifted: number): number {
    check.nonNegative(weightLifted, 'weightLifted (kg)');
    if (this.weight <= 35) {
        throw new RangeError('oCarroll requires a body weight over 35 kg');
    }
      return weightLifted/Math.pow(this.weight-35, 1/3);
  }

  /**
   * Calculates the Siff weight coefficient.
   * Used in powerlifting to compare performances across different weight classes.
   * 
   * @returns The Siff weight coefficient.
   * 
   * @example
   * const athlete = new Compare(Gender.Female, 65);
   * const siffWeightCoeff = athlete.siffWeight();
   *
   * @remarks
   * Body weight in kg.
   * @see Siff and Verkhoshansky (1998), Supertraining, ch. 3.3.
   */
  siffWeight(): number {
      let a: number = 512.245;
      let b: number = 146230;
      let c: number = 1.605;
      if(this.gender === Gender.Female) {
          a = 943.063;
          b = 0.05142;
          c = 257.314;
          return c-a*Math.exp(-b*this.weight);
      }
      return a-b*Math.pow(this.weight, -c);
  }

  /**
   * Calculates the Siff power coefficient.
   * Used in powerlifting to compare power output across different weight classes.
   * Published for male athletes only; throws a RangeError for female athletes.
   * 
   * @returns The Siff power coefficient.
   * 
   * @example
   * const athlete = new Compare(Gender.Male, 90);
   * const siffPowerCoeff = athlete.siffPower();
   *
   * @remarks
   * Body weight in kg.
   * @see Siff and Verkhoshansky (1998), Supertraining, ch. 3.3.
   */
  siffPower(): number {
      const a: number = 512.245;
      const b: number = 172970;
      const c: number = 1.3925;
      if(this.gender === Gender.Female) {
          throw new RangeError('siffPower is only defined for male athletes');
      }
      return a-b*Math.pow(this.weight, -c);
  }

  /**
   * Calculates either the Siff weight or power coefficient based on the input parameter.
   * 
   * @param power - If true, calculates the power coefficient; otherwise, calculates the weight coefficient.
   * @returns The Siff coefficient (weight or power).
   * 
   * @example
   * const athlete = new Compare(Gender.Male, 75);
   * const siffWeightCoeff = athlete.siff();
   * const siffPowerCoeff = athlete.siff(true);
   *
   * @remarks
   * Body weight in kg.
   * @see Siff and Verkhoshansky (1998), Supertraining, ch. 3.3.
   */
  siff(power: boolean=false): number {
      if(power) {
          return this.siffPower();
      }
      return this.siffWeight();
  }

  /**
   * Calculates the Sinclair total for a given total weight lifted, using the
   * coefficients for the 2025-2028 Olympiad.
   * Used in Olympic weightlifting to compare performances across different weight classes.
   * 
   * @param obtainedTotal - The total weight lifted by the athlete in kilograms.
   * @returns The Sinclair coefficient.
   * 
   * @example
   * const athlete = new Compare(Gender.Female, 58);
   * const sinclairCoeff = athlete.sinclair(200);
   *
   * @see {@link https://en.wikipedia.org/wiki/Sinclair_Coefficients | Sinclair coefficients}
   */
  sinclair(obtainedTotal: number): number {
    check.nonNegative(obtainedTotal, 'obtainedTotal (kg)');
      let coefficientA: number = 0.700767819;
      let coefficientB: number = 201.159;
      if(this.gender === Gender.Female) {
          coefficientA = 0.674107991;
          coefficientB = 163.918;
      }
      if(this.weight > coefficientB) {
            return obtainedTotal;
      }
      const exponent: number = coefficientA * Math.pow( Math.log10(this.weight/coefficientB), 2 );
      const multiplier: number = Math.pow(10, exponent);
      return multiplier * obtainedTotal;
  }

  /**
   * Calculates the Wilks coefficient for a given weight lifted.
   * Used in powerlifting to compare performances across different weight classes and genders.
   * 
   * @param weightLifted - The weight lifted by the athlete in kilograms.
   * @returns The Wilks coefficient.
   * 
   * @example
   * const athlete = new Compare(Gender.Male, 100);
   * const wilksCoeff = athlete.wilks(250);
   *
   * @remarks
   * Body weight and weight lifted in kg.
   * @see Validation of the Wilks powerlifting formula. {@link https://pubmed.ncbi.nlm.nih.gov/10613442/ | PMID 10613442}
   */
  wilks(weightLifted: number): number {
    check.nonNegative(weightLifted, 'weightLifted (kg)');
      let a: number = -216.0475144;
      let b: number = 16.2606339;
      let c: number = -0.002388645;
      let d: number = -0.00113732;
      let e: number = 7.01863E-06;
      let f: number = -1.291E-08;

      if(this.gender === Gender.Female) {
          a = 594.31747775582;
          b = -27.23842536447;
          c = 0.82112226871;
          d = -0.00930733913;
          e = 4.731582E-05;
          f = -9.054E-08;
      }
      const coefficient: number = 500/(a + b*this.weight + c * Math.pow(this.weight, 2) + d * Math.pow(this.weight, 3) + e * Math.pow(this.weight, 4) + f * Math.pow(this.weight, 5) );
      return coefficient * weightLifted;
  }
}

/**
 * Represents a Jump class for various exercise physiology calculations.
 * This class provides methods to calculate power output and force production
 * during vertical jumps using different formulas from exercise science literature.
 *
 * @group Jump power
 *
 * @example
 * const jump = new strength.Jump(70, 1.75); // kg, meters
 * jump.sayer(0.5); // 4151 (from a 0.5 m jump)
 */
export class Jump {
  /** Body weight in kg. */
  public weight: number;
  /** Height in meters. */
  public height: number;

    /**
   * Creates a new Jump instance.
   * @param weight - The weight of the individual in kilograms.
   * @param height - The height of the individual in meters.
   *
   * @example
   * // weight in kg, height in meters
   * const jump = new strength.Jump(70, 1.75);
   */
    constructor(weight: number, height: number) {
        this.weight = check.positive(weight, 'body weight (kg)');
        this.height = check.height(height);
    }

    /**
   * Calculates power output using the Bosco formula.
   *
   * Use this method for repeated jump tests to assess anaerobic power.
   *
   * @param duration - Total duration of the test in seconds.
   * @param jump_count - Number of jumps performed during the test.
   * @param total_flight_time - Total flight time of all jumps in seconds.
   * @returns Mean power per kilogram of body mass, in W/kg.
   * 
   * @example
   * const jump = new Jump(70, 1.75);
   * const power = jump.bosco(60, 30, 25);
   * console.log(power); // Output: Power in W/kg
   * 
     *
     * @remarks
     * Result is in W/kg, unlike the other jump formulas.
     * @see Bosco, Luhtanen and Komi (1983), Eur J Appl Physiol 50:273-282.
   */
    bosco(duration: number, jump_count: number, total_flight_time: number): number {
        check.positive(duration, 'duration (s)');
        check.positive(jump_count, 'jump_count');
        check.inRange(total_flight_time, 0, duration, 'total_flight_time (s)');
        if (total_flight_time === duration) {
            throw new RangeError('total_flight_time must be less than duration');
        }
        return (total_flight_time * duration * Math.pow(9.81,2)) / (4 * jump_count * (duration - total_flight_time) );
    }

    /**
   * Calculates power output using the Lewis formula.
   *
   * Use this method for quick power assessments based on vertical jump height.
   *
   * @param vJumpHeight - Vertical jump height in meters.
   * @returns Power output in watts.
   * 
   * @example
   * const jump = new Jump(70, 1.75);
   * const power = jump.lewis(0.5);
   * console.log(power); // Output: Power in watts
   * 
     *
     * @see Fox and Mathews (1974), The Interval Training, pp. 257-258.
   */
    lewis(vJumpHeight: number): number {
        check.nonNegative(vJumpHeight, 'vJumpHeight (m)');
        return Math.sqrt(4.9) * this.weight * Math.sqrt(vJumpHeight) * 9.81;
    }

    /**
   * Calculates power output using the Harman formula.
   *
   * Use this method when you need to differentiate between peak and average power.
   *
   * @param vJumpHeight - Vertical jump height in meters.
   * @param peak - If true, calculates peak power; if false, calculates average power.
   * @returns Power output in watts.
   * 
   * @example
   * const jump = new Jump(70, 1.75);
   * const peakPower = jump.harman(0.5, true);
   * const avgPower = jump.harman(0.5);
   * console.log(peakPower, avgPower);
   * 
     *
     * @see Harman et al. (1991), J Appl Sport Sci Res 5(3):116-120.
   */
    harman(vJumpHeight: number, peak: boolean=false): number {
        check.nonNegative(vJumpHeight, 'vJumpHeight (m)');
        const vJumpHeightCm: number = vJumpHeight * 100;
        if(peak) {
            return 61.9*vJumpHeightCm + 36*this.weight - 1822;
        }
        return 21.2*vJumpHeightCm + 23*this.weight - 1393;
    }

    /**
   * Calculates power output using the Johnson & Bahamonde (JB) formula.
   *
   * Use this method when you need to account for body height in power calculations.
   *
   * @param vJumpHeight - Vertical jump height in meters.
   * @param peak - If true, calculates peak power; if false, calculates average power.
   * @returns Power output in watts.
   * 
   * @example
   * const jump = new Jump(70, 1.75);
   * const peakPower = jump.jb(0.5, true);
   * const avgPower = jump.jb(0.5);
   * console.log(peakPower, avgPower);
   * 
     *
     * @see Johnson and Bahamonde (1996), J Strength Cond Res 10(3):161-166.
   */
    jb(vJumpHeight: number, peak: boolean=false): number {
        check.nonNegative(vJumpHeight, 'vJumpHeight (m)');
        const bodyHeightCm: number = this.height * 100;
        const vJumpHeightCm: number = vJumpHeight * 100;
        if(peak) {
            return 78.6*vJumpHeightCm +60.3*this.weight - 15.3*bodyHeightCm - 1308;
        }
        return 43.8*vJumpHeightCm + 32.7*this.weight - 16.8*bodyHeightCm + 431;
    }

    /**
   * Calculates power output using the Sayer formula.
   *
   * Use this method as an alternative to other power calculation formulas.
   *
   * @param vJumpHeight - Vertical jump height in meters.
   * @returns Power output in watts.
   * 
   * @example
   * const jump = new Jump(70, 1.75);
   * const power = jump.sayer(0.5);
   * console.log(power); // Output: Power in watts
   * 
     *
     * @see Sayers et al. (1999), Med Sci Sports Exerc 31:572.
   */
    sayer(vJumpHeight: number): number {
        check.nonNegative(vJumpHeight, 'vJumpHeight (m)');
        const vJumpHeightCm: number = vJumpHeight * 100;
        return 60.7*vJumpHeightCm + 45.3*this.weight - 2055;
    }

    /**
   * Calculates power output using the MK formula.
   *
   * Use this method when you have data on the time taken to reach maximum jump height.
   *
   * @param vJumpHeight - Vertical jump height in meters.
   * @param time - Time to reach the maximum height in seconds.
   * @returns Power output in watts.
   * 
   * @example
   * const jump = new Jump(70, 1.75);
   * const power = jump.mk(0.5, 0.3);
   * console.log(power); // Output: Power in watts
   * 
     *
     * @remarks
     * Margaria-Kalamen test. Height in meters, time in seconds.
     * @see Margaria et al. (1966), J Appl Physiol 21:1662-1664.
     * @see Kalamen (1968), doctoral dissertation, Ohio State University.
   */
    mk(vJumpHeight: number, time: number): number {
        check.nonNegative(vJumpHeight, 'vJumpHeight (m)');
        check.positive(time, 'time (s)');
        return (this.weight * (vJumpHeight/time)) * 9.81;
    }
  }


/**
 * Contract every 1RM estimator must satisfy on the *instance* side.
 * Pure/stateless — an instance holds no data of its own, it's just a
 * vehicle for the strategy's `estimate1RM` implementation.
 *
 * @group 1RM formulas
 */
export interface OneRMEstimator {
  /**
   * Estimate a 1-rep max from a set of `reps` performed at `weight`.
   *
   * @param weight - Weight lifted for the set, in kilograms.
   * @param reps - Number of repetitions performed at that weight.
   * @returns The estimated 1-rep max, in kilograms.
   *
   * @example
   * const epley = new Epley();
   * const oneRM = epley.estimate1RM(100, 5); // ~116.5
   */
  estimate1RM(weight: number, reps: number): number;
}

/**
 * Optional second capability: given a target 1RM and a rep count, back out
 * the working weight expected to produce it. Not every formula has a clean
 * algebraic inverse (Brzycki, Epley, Mayhew, and the Reynolds formulas
 * don't), so this is a separate interface rather than a required part of
 * `OneRMEstimator`
 *
 * @group 1RM formulas
 */
export interface WeightEstimator {
  /**
   * Back out the working weight expected to produce `oneRM` for a set of `reps`.
   *
   * @param oneRM - Target/known 1-rep max, in kilograms.
   * @param reps - Number of repetitions the set will be performed for.
   * @returns The working weight to use, in kilograms.
   *
   * @example
   * const baechle = new Baechle();
   * const workingWeight = baechle.estimateWeight(150, 8); // weight for a set of 8 at a 150kg 1RM
   */
  estimateWeight(oneRM: number, reps: number): number;
}

/**
 * Contract every 1RM estimator must satisfy on the *static* side.
 * `implements` in TypeScript only checks the instance side of a class, so
 * static members like `isValid` have to be verified separately — see
 * `checkEstimators` below.
 *
 * @group 1RM formulas
 */
export interface OneRMEstimatorClass<T extends OneRMEstimator = OneRMEstimator> {
  /**
   * @example
   * const Formula = strength.getEstimator('Epley');
   * new Formula().estimate1RM(100, 8); // ≈ 126.4
   */
  new (): T;
  /** Display name; doubles as the registry key / `FormulaName` literal. */
  readonly formulaName: string;
  /** Human-readable note on what the formula is for and its critical factors/limits. */
  readonly description: string;
  /**
   * Whether this formula is appropriate for the given lifter/set.
   *
   * @param gender - The lifter's gender.
   * @param age - The lifter's age, in years.
   * @param reps - Number of repetitions performed.
   * @param weight - Weight lifted, in kilograms.
   * @returns `true` if this formula is valid to use for the given inputs.
   *
   * @example
   * // static side of a formula class
   * strength.Brzycki.isValid(Gender.Male, 30, 8, 100); // true
   */
  isValid(gender: Gender, age: number, reps: number, weight: number): boolean;
}

/**
 * Validates an array of classes against `OneRMEstimatorClass` and returns
 * it with its full literal tuple type intact — the static-side analogue of
 * the old `formula()` helper. A missing/mistyped static member (`isValid`,
 * `formulaName`, ...) is still a build error, while instance extras like
 * `twoSet`, `percent`, or `football` stay callable on the specific classes
 * that define them.
 *
 * @param classes - The strategy classes to validate, as a tuple (pass with `as const`).
 * @returns The same tuple, with its literal type preserved.
 */
function checkEstimators<T extends readonly OneRMEstimatorClass[]>(classes: T): T {
  return classes;
}

/**
 * Abadie method.
 * Young adult females (18–24) performing 5–10 repetitions.
 *
 * @example
 * const abadie = new Abadie();
 * abadie.estimate1RM(50, 8);
 *
 * @remarks
 * Weights in kg. Studied in 30 college-aged women.
 * @see {@link http://www.unm.edu/~rrobergs/478RMStrengthPrediction.pdf | 1RM strength prediction equations (University of New Mexico)}
 *
 * @group 1RM formulas
 */
export class Abadie implements OneRMEstimator, WeightEstimator {
  /** Name used to look the formula up. */
  static readonly formulaName = "Abadie";
  /** Who and what the formula is suited to. */
  static readonly description = "Young adult females (18–24) performing 5–10 repetitions.";

  /**
   * @inheritDoc OneRMEstimatorClass.isValid
   *
   * @example
   * // gender, age, reps, weight in kg
   * strength.Abadie.isValid(Gender.Female, 21, 8, 60); // true
   * strength.Abadie.isValid(Gender.Female, 21, 15, 40); // false
   */
  static isValid(gender: Gender, age: number, reps: number, _weight: number): boolean {
    return gender === Gender.Female && reps >= 5 && reps <= 10 && age > 17 && age < 25;
  }

  /**
   * @inheritDoc OneRMEstimator.estimate1RM
   *
   * @example
   * const formula = new strength.Abadie();
   * formula.estimate1RM(100, 8); // ≈ 112.2 (kg, from 8 reps at 100 kg)
   */
  estimate1RM(weight: number, _reps: number): number {
    check.nonNegative(weight, 'weight (kg)');
    check.inRange(_reps, 1, 100, 'reps');
    return 7.24 + 1.05 * weight;
  }

  /**
   * @inheritDoc WeightEstimator.estimateWeight
   *
   * @example
   * const formula = new strength.Abadie();
   * formula.estimateWeight(120, 8); // ≈ 107.4 (kg to lift for 8 reps with a 120 kg 1RM)
   */
  estimateWeight(oneRM: number, _reps: number): number {
    check.nonNegative(oneRM, 'oneRM (kg)');
    check.inRange(_reps, 1, 100, 'reps');
    return (4 / 105) * (25 * oneRM - 181);
  }
}

/**
 * Baechle method.
 * General purpose — no specific limitations.
 *
 * @example
 * const baechle = new Baechle();
 * baechle.estimate1RM(100, 8);
 *
 * @remarks
 * Weights in kg.
 * @see Baechle, Earle and Wathen (2000), in Essentials of Strength Training and Conditioning, 2nd ed., pp. 395-425.
 *
 * @group 1RM formulas
 */
export class Baechle implements OneRMEstimator, WeightEstimator {
  /** Name used to look the formula up. */
  static readonly formulaName = "Baechle";
  /** Who and what the formula is suited to. */
  static readonly description = "General purpose — no specific limitations.";

  /**
   * @inheritDoc OneRMEstimatorClass.isValid
   *
   * @example
   * // gender, age, reps, weight in kg
   * strength.Baechle.isValid(Gender.Male, 21, 8, 60); // true
   */
  static isValid(_gender: Gender, _age: number, _reps: number, _weight: number): boolean {
    return true;
  }

  /**
   * @inheritDoc OneRMEstimator.estimate1RM
   *
   * @example
   * const formula = new strength.Baechle();
   * formula.estimate1RM(100, 8); // ≈ 126.4 (kg, from 8 reps at 100 kg)
   */
  estimate1RM(weight: number, reps: number): number {
    check.nonNegative(weight, 'weight (kg)');
    check.inRange(reps, 1, 100, 'reps');
    return weight * (1 + 0.033 * reps);
  }

  /**
   * @inheritDoc WeightEstimator.estimateWeight
   *
   * @example
   * const formula = new strength.Baechle();
   * formula.estimateWeight(120, 8); // ≈ 94.94 (kg to lift for 8 reps with a 120 kg 1RM)
   */
  estimateWeight(oneRM: number, reps: number): number {
    check.nonNegative(oneRM, 'oneRM (kg)');
    check.inRange(reps, 1, 100, 'reps');
    return (1000 * oneRM) / (33 * reps + 1000);
  }
}

/**
 * Brzycki method.
 * General purpose — no specific limitations. Also supports two-set estimation.
 *
 * @example
 * const brzycki = new Brzycki();
 * brzycki.estimate1RM(100, 8);
 *
 * @remarks
 * Weights in kg. Below 10 repetitions it estimates slightly higher than Epley.
 * @see Brzycki (1995), A Practical Approach to Strength Training.
 * @see Two-set method: Brzycki (2000), Fitness Management 16(7):34-37.
 *
 * @group 1RM formulas
 */
export class Brzycki implements OneRMEstimator {
  /** Name used to look the formula up. */
  static readonly formulaName = "Brzycki";
  /** Who and what the formula is suited to. */
  static readonly description =
    "General purpose — no specific limitations. Supports two-set estimation.";

  /**
   * @inheritDoc OneRMEstimatorClass.isValid
   *
   * @example
   * // gender, age, reps, weight in kg
   * strength.Brzycki.isValid(Gender.Male, 21, 8, 60); // true
   */
  static isValid(_gender: Gender, _age: number, reps: number, _weight: number): boolean {
    return reps >= 1 && reps <= 36;
  }

  /**
   * @inheritDoc OneRMEstimator.estimate1RM
   *
   * @example
   * const formula = new strength.Brzycki();
   * formula.estimate1RM(100, 8); // ≈ 124.2 (kg, from 8 reps at 100 kg)
   */
  estimate1RM(weight: number, reps: number): number {
    check.nonNegative(weight, 'weight (kg)');
    check.inRange(reps, 1, 36, 'reps');
    return weight / (1.0278 - 0.0278 * reps);
  }

  /**
   * Estimate 1RM from two different sets (reps/weight pairs) instead of one.
   *
   * @param reps1 - Repetitions performed in the first set.
   * @param weight1 - Weight lifted in the first set, in kilograms.
   * @param reps2 - Repetitions performed in the second set.
   * @param weight2 - Weight lifted in the second set, in kilograms.
   * @returns The estimated 1-rep max, in kilograms.
   *
   * @example
   * const brzycki = new Brzycki();
   * brzycki.twoSet(8, 100, 3, 115);
   */
  twoSet(reps1: number, weight1: number, reps2: number, weight2: number): number {
    check.inRange(reps1, 1, 100, 'reps1');
    check.inRange(reps2, 1, 100, 'reps2');
    check.nonNegative(weight1, 'weight1 (kg)');
    check.nonNegative(weight2, 'weight2 (kg)');
    if (reps1 === reps2) {
      throw new RangeError('reps1 and reps2 must differ');
    }
    return ((weight1 - weight2) / (reps2 - reps1)) * (reps1 - 1) + weight1;
  }
}

/**
 * Epley method.
 * General purpose — no specific limitations.
 *
 * @example
 * const epley = new Epley();
 * epley.estimate1RM(100, 8);
 *
 * @remarks
 * Weights in kg. Below 10 repetitions it estimates slightly lower than Brzycki.
 * @see Epley (1985), Poundage Chart. Boyd Epley Workout.
 *
 * @group 1RM formulas
 */
export class Epley implements OneRMEstimator {
  /** Name used to look the formula up. */
  static readonly formulaName = "Epley";
  /** Who and what the formula is suited to. */
  static readonly description = "General purpose — no specific limitations.";

  /**
   * @inheritDoc OneRMEstimatorClass.isValid
   *
   * @example
   * // gender, age, reps, weight in kg
   * strength.Epley.isValid(Gender.Male, 21, 8, 60); // true
   */
  static isValid(_gender: Gender, _age: number, _reps: number, _weight: number): boolean {
    return true;
  }

  /**
   * @inheritDoc OneRMEstimator.estimate1RM
   *
   * @example
   * const formula = new strength.Epley();
   * formula.estimate1RM(100, 8); // ≈ 126.4 (kg, from 8 reps at 100 kg)
   */
  estimate1RM(weight: number, reps: number): number {
    check.nonNegative(weight, 'weight (kg)');
    check.inRange(reps, 1, 100, 'reps');
    return weight * reps * 0.033 + weight;
  }
}

/**
 * Landers method.
 * General purpose — no specific limitations. Also exposes `percent` for %1RM at a given rep count.
 *
 * @example
 * const landers = new Landers();
 * landers.estimate1RM(100, 8);
 *
 * @remarks
 * Weights in kg.
 * @see Landers (1985), National Strength and Conditioning Association Journal 6:60-61.
 *
 * @group 1RM formulas
 */
export class Landers implements OneRMEstimator, WeightEstimator {
  /** Name used to look the formula up. */
  static readonly formulaName = "Landers";
  /** Who and what the formula is suited to. */
  static readonly description = "General purpose — no specific limitations.";

  /**
   * @inheritDoc OneRMEstimatorClass.isValid
   *
   * @example
   * // gender, age, reps, weight in kg
   * strength.Landers.isValid(Gender.Male, 21, 8, 60); // true
   */
  static isValid(_gender: Gender, _age: number, reps: number, _weight: number): boolean {
    return reps >= 1 && reps <= 37;
  }

  /**
   * @inheritDoc OneRMEstimator.estimate1RM
   *
   * @example
   * const formula = new strength.Landers();
   * formula.estimate1RM(100, 8); // ≈ 125.1 (kg, from 8 reps at 100 kg)
   */
  estimate1RM(weight: number, reps: number): number {
    check.nonNegative(weight, 'weight (kg)');
    check.inRange(reps, 1, 37, 'reps');
    return weight / (1.013 - 0.0267123 * reps);
  }

  /**
   * @inheritDoc WeightEstimator.estimateWeight
   *
   * @example
   * const formula = new strength.Landers();
   * formula.estimateWeight(120, 8); // ≈ 95.92 (kg to lift for 8 reps with a 120 kg 1RM)
   */
  estimateWeight(oneRM: number, reps: number): number {
    check.nonNegative(oneRM, 'oneRM (kg)');
    check.inRange(reps, 1, 37, 'reps');
    return oneRM * (1.013 - 0.0267123 * reps);
  }

  /**
   * Percentage of 1RM expected at a given rep count.
   *
   * @param reps - Number of repetitions.
   * @returns The fraction of 1RM (e.g. `0.85` for 85%) expected at that rep count.
   *
   * @example
   * const landers = new Landers();
   * landers.percent(5); // ~0.88
   */
  percent(reps: number): number {
    check.inRange(reps, 1, 37, 'reps');
    return (101.3 - 2.67123 * reps) / 100;
  }
}

/**
 * Lombardi method.
 * Repetitions must be under 11 — accuracy degrades outside that range.
 *
 * @example
 * const lombardi = new Lombardi();
 * lombardi.estimate1RM(100, 8);
 *
 * @remarks
 * Weights in kg. Intended for fewer than 11 repetitions.
 * @see Compared in LeSuer et al. (1997), J Strength Cond Res 11(4):211-213. {@link https://doi.org/10.1519/00124278-199711000-00001 | doi:10.1519/00124278-199711000-00001}
 *
 * @group 1RM formulas
 */
export class Lombardi implements OneRMEstimator, WeightEstimator {
  /** Name used to look the formula up. */
  static readonly formulaName = "Lombardi";
  /** Who and what the formula is suited to. */
  static readonly description = "Repetitions must be under 11.";

  /**
   * @inheritDoc OneRMEstimatorClass.isValid
   *
   * @example
   * // gender, age, reps, weight in kg
   * strength.Lombardi.isValid(Gender.Male, 21, 8, 60); // true
   * strength.Lombardi.isValid(Gender.Male, 21, 15, 60); // false
   */
  static isValid(_gender: Gender, _age: number, reps: number, _weight: number): boolean {
    return reps < 11;
  }

  /**
   * @inheritDoc OneRMEstimator.estimate1RM
   *
   * @example
   * const formula = new strength.Lombardi();
   * formula.estimate1RM(100, 8); // ≈ 123.1 (kg, from 8 reps at 100 kg)
   */
  estimate1RM(weight: number, reps: number): number {
    check.nonNegative(weight, 'weight (kg)');
    check.inRange(reps, 1, 100, 'reps');
    return weight * Math.pow(reps, 0.1);
  }

  /**
   * @inheritDoc WeightEstimator.estimateWeight
   *
   * @example
   * const formula = new strength.Lombardi();
   * formula.estimateWeight(120, 8); // ≈ 97.47 (kg to lift for 8 reps with a 120 kg 1RM)
   */
  estimateWeight(oneRM: number, reps: number): number {
    check.nonNegative(oneRM, 'oneRM (kg)');
    check.inRange(reps, 1, 100, 'reps');
    return oneRM / Math.pow(reps, 0.1);
  }
}

/**
 * Mayhew method.
 * Young adults (18–24) performing under 15 repetitions. Also exposes a
 * `football`-specific regression.
 *
 * @example
 * const mayhew = new Mayhew();
 * mayhew.estimate1RM(100, 8);
 *
 * @remarks
 * Weights in kg. Studied in 434 college students; intended for fewer than 15 repetitions.
 * @see Mayhew et al. (1992), J Appl Sport Sci Res 6:200-206.
 * @see Football variant (NFL-225 test): Mayhew et al. (1999), J Strength Cond Res 13(2):130-134.
 *
 * @group 1RM formulas
 */
export class Mayhew implements OneRMEstimator {
  /** Name used to look the formula up. */
  static readonly formulaName = "Mayhew";
  /** Who and what the formula is suited to. */
  static readonly description = "Young adults (18–24) performing under 15 repetitions.";

  /**
   * @inheritDoc OneRMEstimatorClass.isValid
   *
   * @example
   * // gender, age, reps, weight in kg
   * strength.Mayhew.isValid(Gender.Male, 21, 8, 60); // true
   * strength.Mayhew.isValid(Gender.Male, 40, 8, 60); // false
   */
  static isValid(_gender: Gender, age: number, reps: number, _weight: number): boolean {
    return reps < 15 && age > 17 && age < 25;
  }

  /**
   * @inheritDoc OneRMEstimator.estimate1RM
   *
   * @example
   * const formula = new strength.Mayhew();
   * formula.estimate1RM(100, 8); // ≈ 126.3 (kg, from 8 reps at 100 kg)
   */
  estimate1RM(weight: number, reps: number): number {
    check.nonNegative(weight, 'weight (kg)');
    check.inRange(reps, 1, 100, 'reps');
    return (100 * weight) / (52.2 + 41.9 * Math.exp(-0.055 * reps));
  }

  /**
   * Percentage of 1RM expected at a given rep count.
   *
   * @param reps - Number of repetitions.
   * @returns The fraction of 1RM (e.g. `0.85` for 85%) expected at that rep count.
   *
   * @example
   * new strength.Mayhew().percent(8); // ≈ 0.7919 (fraction of 1RM)
   */
  percent(reps: number): number {
    check.inRange(reps, 1, 100, 'reps');
    return (52.2 + 41.9 * Math.exp(-0.055 * reps)) / 100;
  }

  /**
   * Football-specific regression variant.
   *
   * @param reps - Number of repetitions performed.
   * @returns The estimated 1-rep max, in kilograms, for a football-specific bench press population.
   *
   * @example
   * new strength.Mayhew().football(10); // ≈ 135 (estimated 1RM in kg)
   */
  football(reps: number): number {
    check.inRange(reps, 1, 100, 'reps');
    // The published regression is in pounds.
    return (226.7 + 7.1 * reps) * 0.45359237;
  }
}

/**
 * McGlothin method.
 * General purpose — no specific limitations.
 *
 * @example
 * const mcGlothin = new McGlothin();
 * mcGlothin.estimate1RM(100, 8);
 *
 * @remarks
 * Weights in kg.
 * @see Compared in LeSuer et al. (1997), J Strength Cond Res 11(4):211-213. {@link https://doi.org/10.1519/00124278-199711000-00001 | doi:10.1519/00124278-199711000-00001}
 *
 * @group 1RM formulas
 */
export class McGlothin implements OneRMEstimator, WeightEstimator {
  /** Name used to look the formula up. */
  static readonly formulaName = "McGlothin";
  /** Who and what the formula is suited to. */
  static readonly description = "General purpose — no specific limitations.";

  /**
   * @inheritDoc OneRMEstimatorClass.isValid
   *
   * @example
   * // gender, age, reps, weight in kg
   * strength.McGlothin.isValid(Gender.Male, 21, 8, 60); // true
   */
  static isValid(_gender: Gender, _age: number, reps: number, _weight: number): boolean {
    return reps >= 1 && reps <= 37;
  }

  /**
   * @inheritDoc OneRMEstimator.estimate1RM
   *
   * @example
   * const formula = new strength.McGlothin();
   * formula.estimate1RM(100, 8); // ≈ 125.1 (kg, from 8 reps at 100 kg)
   */
  estimate1RM(weight: number, reps: number): number {
    check.nonNegative(weight, 'weight (kg)');
    check.inRange(reps, 1, 37, 'reps');
    return (100 * weight) / (101.3 - 2.67123 * reps);
  }

  /**
   * @inheritDoc WeightEstimator.estimateWeight
   *
   * @example
   * const formula = new strength.McGlothin();
   * formula.estimateWeight(120, 8); // ≈ 95.92 (kg to lift for 8 reps with a 120 kg 1RM)
   */
  estimateWeight(oneRM: number, reps: number): number {
    check.nonNegative(oneRM, 'oneRM (kg)');
    check.inRange(reps, 1, 37, 'reps');
    return (oneRM * (101.3 - 2.67123 * reps)) / 100;
  }
}

/**
 * O'Connor method.
 * General purpose — no specific limitations.
 *
 * @example
 * const oConnor = new OConnor();
 * oConnor.estimate1RM(100, 8);
 *
 * @remarks
 * Weights in kg.
 * @see Compared in LeSuer et al. (1997), J Strength Cond Res 11(4):211-213. {@link https://doi.org/10.1519/00124278-199711000-00001 | doi:10.1519/00124278-199711000-00001}
 *
 * @group 1RM formulas
 */
export class OConnor implements OneRMEstimator, WeightEstimator {
  /** Name used to look the formula up. */
  static readonly formulaName = "OConnor";
  /** Who and what the formula is suited to. */
  static readonly description = "General purpose — no specific limitations.";

  /**
   * @inheritDoc OneRMEstimatorClass.isValid
   *
   * @example
   * // gender, age, reps, weight in kg
   * strength.OConnor.isValid(Gender.Male, 21, 8, 60); // true
   */
  static isValid(_gender: Gender, _age: number, _reps: number, _weight: number): boolean {
    return true;
  }

  /**
   * @inheritDoc OneRMEstimator.estimate1RM
   *
   * @example
   * const formula = new strength.OConnor();
   * formula.estimate1RM(100, 8); // 120 (kg, from 8 reps at 100 kg)
   */
  estimate1RM(weight: number, reps: number): number {
    check.nonNegative(weight, 'weight (kg)');
    check.inRange(reps, 1, 100, 'reps');
    return weight * (1 + 0.025 * reps);
  }

  /**
   * @inheritDoc WeightEstimator.estimateWeight
   *
   * @example
   * const formula = new strength.OConnor();
   * formula.estimateWeight(120, 8); // 100 (kg to lift for 8 reps with a 120 kg 1RM)
   */
  estimateWeight(oneRM: number, reps: number): number {
    check.nonNegative(oneRM, 'oneRM (kg)');
    check.inRange(reps, 1, 100, 'reps');
    return (40 * oneRM) / (reps + 40);
  }
}

/**
 * Reynolds CP (chest press) method.
 * Use specifically for chest press exercises.
 *
 * @example
 * const reynoldsCP = new ReynoldsCP();
 * reynoldsCP.estimate1RM(100, 8);
 *
 * @remarks
 * Weights in kg. Chest press only. The input weight is a 5-repetition maximum.
 * @see {@link http://www.unm.edu/~rrobergs/478RMStrengthPrediction.pdf | 1RM strength prediction equations (University of New Mexico)}
 *
 * @group 1RM formulas
 */
export class ReynoldsCP implements OneRMEstimator {
  /** Name used to look the formula up. */
  static readonly formulaName = "ReynoldsCP";
  /** Who and what the formula is suited to. */
  static readonly description = "Chest press exercises specifically.";

  /**
   * @inheritDoc OneRMEstimatorClass.isValid
   *
   * @example
   * // gender, age, reps, weight in kg
   * strength.ReynoldsCP.isValid(Gender.Male, 21, 8, 60); // true
   */
  static isValid(_gender: Gender, _age: number, _reps: number, _weight: number): boolean {
    return true;
  }

  /**
   * @inheritDoc OneRMEstimator.estimate1RM
   *
   * @example
   * const formula = new strength.ReynoldsCP();
   * formula.estimate1RM(100, 8); // ≈ 113.8 (kg, from 8 reps at 100 kg)
   */
  estimate1RM(weight: number, _reps: number): number {
    check.nonNegative(weight, 'weight (kg)');
    check.inRange(_reps, 1, 100, 'reps');
    return 1.1307 * weight + 0.6998;
  }
}

/**
 * Reynolds LP (leg press) method.
 * Use specifically for leg press exercises.
 *
 * @example
 * const reynoldsLP = new ReynoldsLP();
 * reynoldsLP.estimate1RM(150, 8);
 *
 * @remarks
 * Weights in kg. Leg press only. The input weight is a 5-repetition maximum.
 * @see {@link http://www.unm.edu/~rrobergs/478RMStrengthPrediction.pdf | 1RM strength prediction equations (University of New Mexico)}
 *
 * @group 1RM formulas
 */
export class ReynoldsLP implements OneRMEstimator {
  /** Name used to look the formula up. */
  static readonly formulaName = "ReynoldsLP";
  /** Who and what the formula is suited to. */
  static readonly description = "Leg press exercises specifically.";

  /**
   * @inheritDoc OneRMEstimatorClass.isValid
   *
   * @example
   * // gender, age, reps, weight in kg
   * strength.ReynoldsLP.isValid(Gender.Male, 21, 8, 60); // true
   */
  static isValid(_gender: Gender, _age: number, _reps: number, _weight: number): boolean {
    return true;
  }

  /**
   * @inheritDoc OneRMEstimator.estimate1RM
   *
   * @example
   * const formula = new strength.ReynoldsLP();
   * formula.estimate1RM(100, 8); // ≈ 124 (kg, from 8 reps at 100 kg)
   */
  estimate1RM(weight: number, _reps: number): number {
    check.nonNegative(weight, 'weight (kg)');
    check.inRange(_reps, 1, 100, 'reps');
    return 1.09703 * weight + 14.2546;
  }
}

/**
 * Wathan method.
 * General purpose — no specific limitations.
 *
 * @example
 * const wathan = new Wathan();
 * wathan.estimate1RM(100, 8);
 *
 * @remarks
 * Weights in kg. Suited to upper body exercises and the leg press, and to older adults.
 * @see Compared in LeSuer et al. (1997), J Strength Cond Res 11(4):211-213. {@link https://doi.org/10.1519/00124278-199711000-00001 | doi:10.1519/00124278-199711000-00001}
 *
 * @group 1RM formulas
 */
export class Wathan implements OneRMEstimator, WeightEstimator {
  /** Name used to look the formula up. */
  static readonly formulaName = "Wathan";
  /** Who and what the formula is suited to. */
  static readonly description = "General purpose — no specific limitations.";

  /**
   * @inheritDoc OneRMEstimatorClass.isValid
   *
   * @example
   * // gender, age, reps, weight in kg
   * strength.Wathan.isValid(Gender.Male, 21, 8, 60); // true
   */
  static isValid(_gender: Gender, _age: number, _reps: number, _weight: number): boolean {
    return true;
  }

  /**
   * @inheritDoc OneRMEstimator.estimate1RM
   *
   * @example
   * const formula = new strength.Wathan();
   * formula.estimate1RM(100, 8); // ≈ 127.7 (kg, from 8 reps at 100 kg)
   */
  estimate1RM(weight: number, reps: number): number {
    check.nonNegative(weight, 'weight (kg)');
    check.inRange(reps, 1, 100, 'reps');
    return (100 * weight) / (48.8 + 53.8 * Math.exp(-0.075 * reps));
  }

  /**
   * @inheritDoc WeightEstimator.estimateWeight
   *
   * @example
   * const formula = new strength.Wathan();
   * formula.estimateWeight(120, 8); // ≈ 93.99 (kg to lift for 8 reps with a 120 kg 1RM)
   */
  estimateWeight(oneRM: number, reps: number): number {
    check.nonNegative(oneRM, 'oneRM (kg)');
    check.inRange(reps, 1, 100, 'reps');
    return (oneRM * (48.8 + 53.8 * Math.exp(-0.075 * reps))) / 100;
  }
}

/**
 * Registry of all known strategies, type-checked as a whole by `checkEstimators`.
 *
 * @group 1RM selection and estimation
 *
 * @example
 * strength.estimators.map((Formula) => Formula.formulaName); // ['Abadie', 'Baechle', 'Brzycki', 'Epley', 'Landers', 'Lombardi', 'Mayhew', 'McGlothin', 'OConnor', 'ReynoldsCP', 'ReynoldsLP', 'Wathan']
 */
export const estimators = checkEstimators([
  Abadie,
  Baechle,
  Brzycki,
  Epley,
  Landers,
  Lombardi,
  Mayhew,
  McGlothin,
  OConnor,
  ReynoldsCP,
  ReynoldsLP,
  Wathan,
] as const);

/**
 * Union of every registered strategy's `formulaName`, e.g. `"Epley" | "Brzycki" | ...`.
 *
 * @group 1RM selection and estimation
 */
export type FormulaName = (typeof estimators)[number]["formulaName"];

/**
 * All strategies applicable to a given lifter/set, in one call.
 *
 * @param gender - The lifter's gender.
 * @param age - The lifter's age, in years.
 * @param reps - Number of repetitions performed.
 * @param weight - Weight lifted, in kilograms.
 * @returns The strategy classes whose `isValid` accepts these inputs.
 *
 * @example
 * const options = applicableEstimators(Gender.Male, 30, 8, 100);
 * options.map((e) => e.formulaName); // e.g. ["Baechle", "Brzycki", "Epley", ...]
 *
 * @group 1RM selection and estimation
 */
export function applicableEstimators(
  gender: Gender,
  age: number,
  reps: number,
  weight: number,
): OneRMEstimatorClass[] {
  check.gender(gender);
  check.age(age);
  check.positive(reps, 'reps');
  check.nonNegative(weight, 'weight (kg)');
  return estimators.filter((e) => e.isValid(gender, age, reps, weight));
}

/**
 * Look up a strategy class by name (typed, autocompletes against FormulaName).
 *
 * @param name - The strategy's `formulaName`.
 * @returns The matching strategy class.
 * @throws {Error} If no strategy is registered under `name`.
 *
 * @example
 * const Epley = getEstimator("Epley");
 * new Epley().estimate1RM(100, 8);
 *
 * @group 1RM selection and estimation
 */
export function getEstimator(name: FormulaName): OneRMEstimatorClass {
  const found = estimators.find((e) => e.formulaName === name);
  if (!found) throw new Error(`Unknown formula: ${name}`);
  return found;
}

/**
 * Predict 1RM with a named strategy, refusing to run it outside its valid range.
 *
 * @param name - The strategy's `formulaName`.
 * @param gender - The lifter's gender.
 * @param age - The lifter's age, in years.
 * @param reps - Number of repetitions performed.
 * @param weight - Weight lifted, in kilograms.
 * @returns The estimated 1-rep max, in kilograms.
 * @throws {Error} If no strategy is registered under `name`, or if the strategy's
 * `isValid` rejects the given `gender`/`age`/`reps`/`weight`.
 *
 * @example
 * const oneRM = estimate1RM("Epley", Gender.Male, 30, 8, 100);
 *
 * @group 1RM selection and estimation
 */
export function estimate1RM(
  name: FormulaName,
  gender: Gender,
  age: number,
  reps: number,
  weight: number,
): number {
  const Estimator = getEstimator(name);
  check.gender(gender);
  check.age(age);
  if (!Estimator.isValid(gender, age, reps, weight)) {
    throw new Error(`${name} requires: ${Estimator.description}`);
  }
  return new Estimator().estimate1RM(weight, reps);
}


/**
 * Represents various One Repetition Maximum (1RM) estimation methods.
 * Use this class to perform 1RM calculations based on gender and age.
 *
 * @group 1RM selection and estimation
 *
 * @example
 * const rm = new strength.RM(Gender.Male, 30);
 * rm.ymcaUpperBody(10); // ≈ 53.4
 */
export class RM {
  /** Biological sex of the lifter. */
  public gender: Gender;
  /** Age of the lifter in years. */
  public age: number;

  /**
   * Creates a new RM instance.
   * @param gender The gender of the individual.
   * @param age The age of the individual, in years.
   *
   * @example
   * const rm = new strength.RM(Gender.Female, 45);
   */
    constructor(gender: Gender, age: number) {
        this.gender = check.gender(gender);
        this.age = check.age(age);
    }

    /**
   * Estimates 1RM for YMCA upper body exercises.
   * @param reps The number of repetitions performed.
   * @returns The estimated 1RM.
   * @example
   * const rm = new RM(Gender.Male, 35);
   * const oneRM = rm.ymcaUpperBody(10); // Estimates 1RM for 10 reps
     *
     * @remarks
     * YMCA bench press test, ages 22 to 36, with an 80 lb bar (men) or 35 lb bar (women). Result in kg; standard error of estimate 8.0 kg (men), 3.2 kg (women).
     * @see Kim, Mayhew and Peterson (2002), J Strength Cond Res 16(3):440. {@link https://pubmed.ncbi.nlm.nih.gov/12173960/ | PMID 12173960}
   */
    ymcaUpperBody(reps: number): number {
        check.nonNegative(reps, 'reps');
        if(this.gender === Gender.Female) {
            return (0.31 * reps) + 19.2;
        }
        return (1.55 * reps) + 37.9;
    }

    /**
   * Estimates 1RM for middle-aged females.
   * @param reps The number of repetitions performed.
   * @param weight The weight lifted.
   * @returns The estimated 1RM.
     *
     * @remarks
     * Women aged 40 to 50 lifting 45% of body mass. Weights in kg; standard error of estimate 1.85 kg.
     * @see Kuramoto and Payne (1995), Res Q Exerc Sport 66(2):168-172.
   *
   * @example
   * const rm = new strength.RM(Gender.Female, 45);
   * // reps, then weight in kg
   * rm.femaleMiddleAge(12, 30); // ≈ 26.35 (kg)
   */
    femaleMiddleAge(reps: number, weight: number): number {
        check.nonNegative(reps, 'reps');
        check.nonNegative(weight, 'weight (kg)');
        return  (1.06 * weight) + (0.58 * reps) - (0.20 * this.age) - 3.41;
    }

    /**
   * Estimates 1RM for older females.
   * @param reps The number of repetitions performed.
   * @param weight The weight lifted.
   * @returns The estimated 1RM.
     *
     * @remarks
     * Women aged 60 to 70 lifting 45% of body mass. Weights in kg; standard error of estimate 2.04 kg.
     * @see Kuramoto and Payne (1995), Res Q Exerc Sport 66(2):168-172.
   *
   * @example
   * const rm = new strength.RM(Gender.Female, 65);
   * // reps, then weight in kg
   * rm.femaleOlder(12, 28); // ≈ 18.51 (kg)
   */
    femaleOlder(reps: number, weight: number): number {
        check.nonNegative(reps, 'reps');
        check.nonNegative(weight, 'weight (kg)');
        return (0.92 * weight) + (0.79 * reps) - (0.20 * this.age) - 3.73;
    }

    /**
   * Calculates the relative strength (1RM/bodyweight).
   * @param weight The body weight of the individual.
   * @param rm The one-repetition maximum.
   * @returns The relative strength.
   * @example
   * const rm = new RM(Gender.Male, 35);
   * const relativeStrength = rm.relative(80, 100); // Calculates relative strength for 100kg 1RM at 80kg bodyweight
     *
     * @remarks
     * Unitless; both weights in the same unit.
   */
    relative(weight: number, rm: number): number {
        check.positive(weight, 'body weight (kg)');
        check.nonNegative(rm, 'rm (kg)');
        return rm / weight;
    }
}