/**
 * Estimate a one-repetition maximum (1RM), jump power, or a bodyweight-adjusted lifting score, and choose the right formula for the lifter.
 *
 * **Not medical advice.** These are statistical estimates for healthy people. An estimate can be well off for one person. Do not use one to decide that a load is safe, and get clearance from a qualified professional before maximal or near-maximal testing if you have a health condition or injury.
 *
 * ## Choosing a 1RM formula
 *
 * All formulas take the load in kilograms and the repetitions performed to failure, and return kilograms. They agree most closely with few repetitions, so test with a load you can lift 10 times or fewer.
 *
 * | Your situation | Start with | Why |
 * |---|---|---|
 * | Bench press, 10 reps or fewer | {@link Mayhew} or {@link Wathan} | Closest on the bench press in LeSuer et al. (1997) (unverified, see below) |
 * | Squat | {@link Wathan} | Closest on the squat in the same study (unverified) |
 * | Any lift, 10 reps or fewer, simple arithmetic | {@link Epley} or {@link Brzycki} | Widely used; their authors' guidance is under 10 reps |
 * | Women about 19 years old, bench press, many reps | {@link Mayhew} | Did well over 2 to 30 reps in 103 untrained women (Mayhew et al. 2008) |
 * | Chest press or leg press, adults 18 to 69 | {@link ReynoldsCP} or {@link ReynoldsLP} | Built on that sample; needs a 5-repetition maximum |
 * | Fixed-bar YMCA test | {@link RM.ymcaUpperBody} | Predicts from repetitions with a standard bar |
 *
 * The LeSuer findings come from secondary summaries of a study of 67 untrained college students: every equation tested underestimated the deadlift by roughly 10%. The original paper was not checked.
 *
 * ### The same sets, estimated by each formula
 *
 * Estimated 1RM in kg from a 100 kg load:
 *
 * | Formula | Equation (w = load, r = reps) | 3 reps | 5 reps | 8 reps | 10 reps | 15 reps |
 * |---|---|---|---|---|---|---|
 * | {@link Epley}, {@link Baechle} | w(1 + 0.033r) | 109.9 | 116.5 | 126.4 | 133.0 | 149.5 |
 * | {@link Brzycki} | w / (1.0278 − 0.0278r) | 105.9 | 112.5 | 124.2 | 133.4 | 163.7 |
 * | {@link Landers}, {@link McGlothin} | 100w / (101.3 − 2.67123r) | 107.2 | 113.7 | 125.1 | 134.1 | 163.3 |
 * | {@link Lombardi} | w × r^0.10 | 111.6 | 117.5 | 123.1 | 125.9 | 131.1 |
 * | {@link Mayhew} | 100w / (52.2 + 41.9e^(−0.055r)) | 114.0 | 119.0 | 126.3 | 130.9 | 141.7 |
 * | {@link OConnor} | w(1 + 0.025r) | 107.5 | 112.5 | 120.0 | 125.0 | 137.5 |
 * | {@link Wathan} | 100w / (48.8 + 53.8e^(−0.075r)) | 109.0 | 116.6 | 127.7 | 134.7 | 150.9 |
 *
 * Brzycki gives a **lower** estimate than Epley up to 9 repetitions and a **higher** one from 10 upwards. The two cross at about 9.8 repetitions.
 *
 * {@link Abadie}, {@link ReynoldsCP} and {@link ReynoldsLP} are left out of the table: they are linear in the load and ignore the repetition argument.
 *
 * ## Jump power
 *
 * | Method | Estimates | Inputs besides body weight |
 * |---|---|---|
 * | {@link Jump.sayer} | Peak power (W) | Jump height |
 * | {@link Jump.harman} | Peak or average power (W) | Jump height |
 * | {@link Jump.jb} | Peak or average power (W) | Jump height, body height |
 * | {@link Jump.lewis} | Average power (W) | Jump height |
 * | {@link Jump.bosco} | Average power per kg (W/kg) over repeated jumps | Test duration, jump count, flight time |
 * | {@link Jump.mk} | Power on a stair sprint (W) | Vertical rise, time |
 *
 * Results from different methods are not interchangeable: a 70 kg athlete jumping 0.5 m scores about 1,074 W by Harman average, 3,793 W by Harman peak and 4,151 W by Sayers. Compare athletes, or one athlete over time, using a single method.
 *
 * ## Comparing lifters of different body weight
 *
 * | Score | Sport | Notes |
 * |---|---|---|
 * | {@link Compare.sinclair} | Olympic weightlifting total | 2025 to 2028 coefficients |
 * | {@link Compare.wilks} | Powerlifting | Older score, still widely quoted |
 * | {@link Compare.siffWeight}, {@link Compare.siffPower} | Weightlifting, powerlifting | Reference performances; constants not checked against the book |
 * | {@link Compare.oCarroll} | General | Unnormalized cube-root adjustment |
 * | {@link RM.relative} | Any | 1RM divided by body weight; favors lighter lifters |
 *
 * @module
 */
import * as check from '../validation.js';
import { Gender } from "../enums.js";

/** Abadie's chest press intercept, published as 7.24 lb. */
const ABADIE_INTERCEPT_KG = 7.24 * 0.45359237;

/**
 * Bodyweight-adjusted lifting scores (Sinclair, Wilks, Siff, O'Carroll) for ranking lifters of different sizes.
 *
 * Create one per athlete with gender and body weight in kg, then call the score for your sport. Scores from different methods are on different scales and cannot be mixed. See the {@link strength | comparison table}.
 *
 * @group Strength scoring
 *
 * @example
 * new Compare(Gender.Male, 83).wilks(200); // ≈ 133.5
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
   * O'Carroll bodyweight adjustment: `load / (body weight − 35)^(1/3)`, treating 35 kg as non-muscular mass.
   *
   * Published tables usually also multiply by `(75 − 35)^(1/3)`, so that a 75 kg lifter scores the load itself. This method does **not**, so its numbers are about 3.42 times smaller. Rankings are the same either way. The method is the same for men and women.
   *
   * **Unverified:** O'Carroll's original publication was not checked; the form matches {@link https://www.usawa.com/introduction-to-the-lynch-formula/ | the USAWA description}.
   *
   * @param weightLifted - Load or total in kilograms, 0 or more.
   * @returns The adjusted score.
   * @throws {RangeError} If body weight is 35 kg or less.
   *
   * @example
   * new Compare(Gender.Male, 83).oCarroll(200); // ≈ 55.03
   */
  oCarroll(weightLifted: number): number {
    check.nonNegative(weightLifted, 'weightLifted (kg)');
    if (this.weight <= 35) {
        throw new RangeError('oCarroll requires a body weight over 35 kg');
    }
      return weightLifted/Math.pow(this.weight-35, 1/3);
  }

  /**
   * Siff reference performance for the athlete's body weight, for weightlifting totals.
   *
   * For men, `P = 512.245 − 146230 × bodyweight^(−1.605)`, in kg. It is the performance the model expects at that body weight, **not** a multiplier: compare athletes with `total / P`.
   *
   * For women the code uses `P = 257.314 − 943.063 × e^(−0.05142 × bodyweight)`, which turns negative for very light body weights.
   *
   * **Unverified:** neither set of constants has been checked against Siff, *Supertraining*, ch. 3.3. A {@link https://cdn.uksca.org.uk/assets/pdfs/UkscaIqPdfs/who-is-strongest-adjusting-lifting-performance-for-differences-in-body-weight-636821291460710575.pdf | UKSCA review} says Siff gave constants for men only.
   *
   * @returns The reference performance in kilograms.
   *
   * @example
   * const athlete = new Compare(Gender.Male, 83);
   * 300 / athlete.siffWeight(); // ≈ 0.768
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
   * Siff reference performance for powerlifting totals, men only.
   *
   * `P = 1270.4 − 172970 × bodyweight^(−1.3925)`, in kg. It is the total the model expects at that body weight, **not** a multiplier: compare athletes with `total / P`.
   *
   * The constants describe powerlifting results up to 1987, so current elite totals can exceed the reference. The formula is not meaningful for very light body weights, where it turns negative.
   *
   * **Partly verified:** the constants match {@link http://tsampa.org/training/scripts/siff/ | Tsampa.org}, citing Siff, *Supertraining*; the book was not checked.
   *
   * @returns The reference total in kilograms.
   * @throws {RangeError} For female athletes.
   *
   * @example
   * const athlete = new Compare(Gender.Male, 83);
   * athlete.siffPower(); // ≈ 902.6
   * 600 / athlete.siffPower(); // ≈ 0.665
   */
  siffPower(): number {
      const a: number = 1270.4;
      const b: number = 172970;
      const c: number = 1.3925;
      if(this.gender === Gender.Female) {
          throw new RangeError('siffPower is only defined for male athletes');
      }
      return a-b*Math.pow(this.weight, -c);
  }

  /**
   * Shortcut that returns {@link Compare.siffWeight}, or {@link Compare.siffPower} when `power` is `true`. Both are reference performances, not multipliers.
   *
   * @param power - `true` for the powerlifting value.
   * @returns The reference performance in kilograms.
   * @throws {RangeError} If `power` is `true` for a female athlete.
   *
   * @example
   * new Compare(Gender.Male, 83).siff(); // ≈ 390.6
   */
  siff(power: boolean=false): number {
      if(power) {
          return this.siffPower();
      }
      return this.siffWeight();
  }

  /**
   * Sinclair total for Olympic weightlifting: what the total would be worth at the reference (heaviest) body weight, using 2025 to 2028 coefficients.
   *
   * `score = total × 10^(A × log10(bodyweight / b)²)` while bodyweight is at most b; above b the total is unchanged.
   *
   * | | A | b (kg) |
   * |---|---|---|
   * | Men | 0.700767819 | 201.159 |
   * | Women | 0.674107991 | 163.918 |
   *
   * Validated for snatch plus clean and jerk totals, not for single lifts or powerlifting. The coefficients are reissued each Olympiad. **Partly verified:** they match secondary republications; no official IWF document was found.
   *
   * @param obtainedTotal - Competition total in kilograms, 0 or more.
   * @returns The adjusted total in kilograms.
   * @see {@link https://en.wikipedia.org/wiki/Sinclair_Coefficients | Sinclair coefficients}
   *
   * @example
   * new Compare(Gender.Male, 83).sinclair(300); // ≈ 380.8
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
   * Wilks score for powerlifting: the load multiplied by a coefficient from a fifth-degree polynomial in body weight.
   *
   * `score = load × 500 / (a + bx + cx² + dx³ + ex⁴ + fx⁵)`, where x is body weight in kg and the six constants differ by sex.
   *
   * A {@link https://pubmed.ncbi.nlm.nih.gov/10613442/ | 1999 validation} (PMID 10613442) reported no bias for bench press or total, a bias favoring middle-weight women in the squat, and a bias against heavier lifters in the deadlift (from the abstract as summarized in the project wiki). Federations have since adopted newer formulas, so check which one a competition uses. **Unverified:** the constants were not checked against Wilks' publication. The polynomial is not meaningful far outside competitive body weights.
   *
   * @param weightLifted - Load or total in kilograms, 0 or more.
   * @returns The Wilks score in points.
   *
   * @example
   * new Compare(Gender.Male, 83).wilks(200); // ≈ 133.5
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
 * Estimates lower-body power from jump tests (Sayers, Harman, Johnson–Bahamonde, Lewis, Bosco) and the Margaria–Kalamen stair sprint.
 *
 * Create one per athlete with body weight in kg and height in m. Jump heights are in **meters**: the methods convert to centimeters where the equation needs it. The regression equations were fitted on athletes and students, and can return negative values for very small jumps or light bodies. See the {@link strength | method table}.
 *
 * @group Jump power
 *
 * @example
 * new Jump(70, 1.75).sayer(0.5); // ≈ 4151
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
     * Average mechanical power per kilogram over a series of repeated jumps, used to assess anaerobic capacity.
     *
     * `P = (Tf × Ts × 9.81²) / (4 × n × (Ts − Tf))`, where Tf is total flight time, Ts the test duration and n the number of jumps. Unlike the other methods the result is in **W/kg** and does not use body weight. Tests typically last 15 to 60 s.
     *
     * **Unverified:** Bosco, Luhtanen and Komi (1983), *Eur J Appl Physiol* 50:273–282; the paper was not checked.
     *
     * @param duration - Test duration in seconds.
     * @param jump_count - Number of jumps.
     * @param total_flight_time - Combined time in the air in seconds, less than `duration`.
     * @returns Mean power in W/kg.
     *
     * @example
     * new Jump(70, 1.75).bosco(15, 12, 8); // ≈ 34.37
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
     * Lewis formula: average power from body weight and vertical jump height.
     *
     * `P = √4.9 × body weight × √(jump height) × 9.81`, in watts.
     *
     * Do not read it as peak power: Sayers et al. (1999) found it underestimated measured peak power by about 73%.
     *
     * Source: Fox and Mathews (1974), *The Interval Training*, pp. 257–258. **Unverified** against the book.
     *
     * @param vJumpHeight - Jump height in meters, 0 or more.
     * @returns Average power in watts.
     *
     * @example
     * new Jump(70, 1.75).lewis(0.5); // ≈ 1075
     */
    lewis(vJumpHeight: number): number {
        check.nonNegative(vJumpHeight, 'vJumpHeight (m)');
        return Math.sqrt(4.9) * this.weight * Math.sqrt(vJumpHeight) * 9.81;
    }

    /**
     * Harman regression for peak or average power from vertical jump height and body weight.
     *
     * - Peak: `61.9 × jump (cm) + 36 × weight (kg) − 1822`
     * - Average: `21.2 × jump (cm) + 23 × weight (kg) − 1393`
     *
     * Sayers et al. (1999) found the peak equation read 7 to 10% low against a force platform.
     *
     * Source: Harman et al. (1991), *J Appl Sport Sci Res* 5(3):116–120. **Unverified** against the paper; some secondary sources print the constants as additions.
     *
     * @param vJumpHeight - Jump height in meters, 0 or more.
     * @param peak - `true` for peak power; average power by default.
     * @returns Power in watts.
     *
     * @example
     * const jump = new Jump(70, 1.75);
     * jump.harman(0.5, true); // ≈ 3793
     * jump.harman(0.5); // ≈ 1277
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
     * Johnson and Bahamonde regression for peak or average power, which adds body height to jump height and body weight.
     *
     * - Peak: `78.6 × jump (cm) + 60.3 × weight (kg) − 15.3 × height (cm) − 1308`
     * - Average: `43.8 × jump (cm) + 32.7 × weight (kg) − 16.8 × height (cm) + 431`
     *
     * Developed on university athletes with countermovement jumps.
     *
     * **Unverified, sources disagree:** secondary sources print the peak coefficients as either 78.6 and 60.3 (used here) or 78.5 and 60.6. Source: Johnson and Bahamonde (1996), *J Strength Cond Res* 10(3):161–166.
     *
     * @param vJumpHeight - Jump height in meters, 0 or more.
     * @param peak - `true` for peak power; average power by default.
     * @returns Power in watts.
     *
     * @example
     * const jump = new Jump(70, 1.75);
     * jump.jb(0.5, true); // ≈ 4166
     * jump.jb(0.5); // ≈ 1970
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
     * Sayers equation for peak power from vertical jump height and body weight.
     *
     * `P = 60.7 × jump (cm) + 45.3 × weight (kg) − 2055`, in watts.
     *
     * Fitted on squat jumps (no countermovement) by 108 college athletes and physical education students (59 men, 49 women), with a standard error of about 355 to 373 W.
     *
     * Source: Sayers et al. (1999), *Med Sci Sports Exerc* 31(4):572–577. Checked against the paper. The method is named `sayer` for compatibility.
     *
     * @param vJumpHeight - Jump height in meters, 0 or more.
     * @returns Peak power in watts.
     *
     * @example
     * new Jump(70, 1.75).sayer(0.5); // ≈ 4151
     */
    sayer(vJumpHeight: number): number {
        check.nonNegative(vJumpHeight, 'vJumpHeight (m)');
        const vJumpHeightCm: number = vJumpHeight * 100;
        return 60.7*vJumpHeightCm + 45.3*this.weight - 2055;
    }

    /**
     * Margaria–Kalamen stair sprint: power needed to raise body weight through a vertical distance in a measured time.
     *
     * `P = body weight × 9.81 × (vertical rise / time)`, in watts.
     *
     * This is a stair test, not a jump: pass the **vertical** distance between the timed steps, and the time taken to cover it. The result depends on the step spacing and run-up, so compare only tests run the same way.
     *
     * Sources: Margaria et al. (1966), *J Appl Physiol* 21:1662–1664; Kalamen (1968), doctoral dissertation, Ohio State University. **Unverified** against both.
     *
     * @param vJumpHeight - Vertical rise in meters, 0 or more.
     * @param time - Time to cover the rise in seconds.
     * @returns Power in watts.
     *
     * @example
     * new Jump(70, 1.75).mk(1.05, 0.6); // ≈ 1202
     */
    mk(vJumpHeight: number, time: number): number {
        check.nonNegative(vJumpHeight, 'vJumpHeight (m)');
        check.positive(time, 'time (s)');
        return (this.weight * (vJumpHeight/time)) * 9.81;
    }
  }


/**
 * Common shape of every 1RM formula class, so that code can swap one formula for another.
 *
 * Implemented by all twelve formulas in {@link estimators}. Write functions against this type when the formula is chosen at run time.
 *
 * @example
 * const heaviest = (formulas: strength.OneRMEstimator[]) =>
 *   Math.max(...formulas.map((f) => f.estimate1RM(100, 8)));
 * heaviest([new Epley(), new Brzycki()]); // ≈ 126.4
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
 * The reverse calculation: the load to put on the bar for a target number of repetitions, given a 1RM.
 *
 * Implemented by {@link Abadie}, {@link Baechle}, {@link Landers}, {@link Lombardi}, {@link McGlothin}, {@link OConnor} and {@link Wathan}. The other classes do not offer it, so check for the method before calling it on a formula chosen at run time. The result is only as good as the underlying equation, and {@link Abadie} ignores the repetition count.
 *
 * @example
 * const formula: strength.OneRMEstimator = new Wathan();
 * if ('estimateWeight' in formula) {
 *   (formula as unknown as strength.WeightEstimator).estimateWeight(120, 8); // ≈ 93.99
 * }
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
 * The class-level side of a 1RM formula: its name, who it suits, and a test for whether it accepts a given lifter and set.
 *
 * This is what {@link applicableEstimators} and {@link getEstimator} return. Call `new` on it to get a {@link OneRMEstimator}. `isValid` encodes only the limits listed on each formula's page; returning `true` does not mean the formula was studied in people like your lifter.
 *
 * @example
 * const Formula = getEstimator('Mayhew');
 * Formula.isValid(Gender.Male, 40, 8, 100); // false: studied in college students
 * new Formula().estimate1RM(100, 8); // ≈ 126.3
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
 * 1RM estimate from a 5 to 10 repetition set, developed on untrained college-aged women using chest press, shoulder press and knee extension machines.
 *
 * ## Equation
 *
 * `1RM = 3.28 + 1.05w` in kg, where w is the load of a 5 to 10 repetition maximum. The paper gives `7.24 + 1.05w` in pounds; the intercept is converted here. The repetition count is checked but does not change the result.
 *
 * ## Study population
 *
 * 30 untrained women aged 19 to 26 (mean 22). `isValid` accepts women aged 18 to 24 with 5 to 10 repetitions, which is not quite the studied range.
 *
 * ## Limitations
 *
 * - One sex, one age band, machine exercises only.
 * - The paper's chest press equation had r = 0.91. Its shoulder press and knee extension equations have different constants and are not implemented.
 *
 * ## Compared with alternatives
 *
 * For 8 repetitions at 100 kg this gives 108.3 kg, against 126.4 kg from {@link Epley}. The equation was fitted to loads of about 30 kg, so 100 kg is far outside its data. See the {@link strength | comparison table}.
 *
 * ## Source
 *
 * Abadie and Wentworth (2000), {@link https://www.asep.org/asep/asep/JEPonlineABADIE.html | JEPonline 3(3)}. Checked against the paper.
 *
 * @example
 * new Abadie().estimate1RM(30, 8); // ≈ 34.78
 * new Abadie().estimateWeight(34.78, 8); // ≈ 30
 *
 * @group 1RM formulas
 */
export class Abadie implements OneRMEstimator, WeightEstimator {
  /** Name used to look the formula up. */
  static readonly formulaName = "Abadie";
  /** Who and what the formula is suited to. */
  static readonly description = "Untrained women aged 18–24, 5–10 repetitions, machine exercises.";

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
   * formula.estimate1RM(100, 8); // ≈ 108.3 (kg, from 8 reps at 100 kg)
   */
  estimate1RM(weight: number, _reps: number): number {
    check.nonNegative(weight, 'weight (kg)');
    check.inRange(_reps, 1, 100, 'reps');
    return ABADIE_INTERCEPT_KG + 1.05 * weight;
  }

  /**
   * @inheritDoc WeightEstimator.estimateWeight
   *
   * @example
   * const formula = new strength.Abadie();
   * formula.estimateWeight(120, 8); // ≈ 111.2 (kg to lift for 8 reps with a 120 kg 1RM)
   */
  estimateWeight(oneRM: number, _reps: number): number {
    check.nonNegative(oneRM, 'oneRM (kg)');
    check.inRange(_reps, 1, 100, 'reps');
    return (oneRM - ABADIE_INTERCEPT_KG) / 1.05;
  }
}

/**
 * 1RM estimate `w(1 + 0.033r)`, attributed to Baechle and colleagues; it is the same equation this library uses for Epley.
 *
 * ## Equation
 *
 * `1RM = w × (1 + 0.033r)`, with w in kg and r repetitions to failure.
 *
 * ## Study population
 *
 * Not documented in the sources checked for this library.
 *
 * ## Limitations
 *
 * - Linear in repetitions; like other such equations, treat it as unreliable above 10 repetitions.
 * - One repetition returns 103.3% of the load, although a true single is the 1RM.
 * - `isValid` accepts every input.
 *
 * ## Compared with alternatives
 *
 * Identical to {@link Epley}, so using both adds no second opinion. For 8 reps at 100 kg: 126.4 kg, against 124.2 kg from {@link Brzycki} and 120.0 kg from {@link OConnor}.
 *
 * ## Source
 *
 * Baechle, Earle and Wathen (2000), *Essentials of Strength Training and Conditioning*, 2nd ed., pp. 395–425. **Unverified:** the book was not checked.
 *
 * @example
 * new Baechle().estimate1RM(100, 8); // ≈ 126.4
 * new Baechle().estimateWeight(126.4, 8); // ≈ 100
 *
 * @group 1RM formulas
 */
export class Baechle implements OneRMEstimator, WeightEstimator {
  /** Name used to look the formula up. */
  static readonly formulaName = "Baechle";
  /** Who and what the formula is suited to. */
  static readonly description = "Same equation as Epley. Study population not documented; best at 10 repetitions or fewer.";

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
 * 1RM estimate from repetitions to failure with the Brzycki equation, best below 10 repetitions, with an optional two-set method.
 *
 * ## Equation
 *
 * `1RM = w / (1.0278 − 0.0278r)`, with w in kg and r repetitions to failure.
 *
 * ## Study population
 *
 * Not reported: the equation comes from a coaching text, and later reviewers list its sample as unknown.
 *
 * ## Limitations
 *
 * - Published guidance is fewer than 10 repetitions. The code accepts 1 to 36, but the denominator approaches zero there and estimates inflate: 30 reps at 100 kg gives 516 kg.
 * - In 103 untrained women benching 2 to 30 repetitions, it overestimated 1RM substantially (Mayhew et al. 2008).
 *
 * ## Compared with alternatives
 *
 * **Lower than {@link Epley} up to 9 repetitions, higher from 10 upwards.** From 100 kg: 112.5 vs 116.5 kg at 5 reps, 124.2 vs 126.4 kg at 8 reps, 163.7 vs 149.5 kg at 15 reps. At one repetition Brzycki returns the load itself. See the {@link strength | comparison table}.
 *
 * ## Sources
 *
 * Brzycki (1993), *JOPERD* 64:88–90; equation checked as reprinted in {@link https://www.unm.edu/~rrobergs/478RMStrengthPrediction.pdf | Reynolds et al. (2006)}. Two-set method: Brzycki (2000), *Fitness Management* 16(7):34–37, **unverified**.
 *
 * @example
 * const brzycki = new Brzycki();
 * brzycki.estimate1RM(100, 8); // ≈ 124.2
 * brzycki.twoSet(8, 100, 3, 115); // 121
 *
 * @group 1RM formulas
 */
export class Brzycki implements OneRMEstimator {
  /** Name used to look the formula up. */
  static readonly formulaName = "Brzycki";
  /** Who and what the formula is suited to. */
  static readonly description =
    "Best below 10 repetitions; accepts up to 36. Supports two-set estimation.";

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
 * 1RM estimate from repetitions to failure with the Epley equation, a simple linear rule meant for fewer than 10 repetitions.
 *
 * ## Equation
 *
 * `1RM = w × (1 + 0.033r)`, with w in kg and r repetitions to failure. Many calculators use `1 + r/30`, which gives slightly higher results (126.7 rather than 126.4 for 8 reps at 100 kg).
 *
 * ## Study population
 *
 * Not reported: it was published on a gym poundage chart.
 *
 * ## Limitations
 *
 * - Published guidance is fewer than 10 repetitions; `isValid` accepts any count.
 * - One repetition returns 103.3% of the load, although a true single is the 1RM.
 *
 * ## Compared with alternatives
 *
 * **Higher than {@link Brzycki} up to 9 repetitions, lower from 10 upwards.** From 100 kg: 116.5 vs 112.5 kg at 5 reps, 149.5 vs 163.7 kg at 15 reps. {@link Baechle} is the same equation. See the {@link strength | comparison table}.
 *
 * ## Source
 *
 * Epley (1985), *Poundage Chart*, Boyd Epley Workout. Equation checked as reprinted in {@link https://www.unm.edu/~rrobergs/478RMStrengthPrediction.pdf | Reynolds et al. (2006)}; the original was not seen.
 *
 * @example
 * new Epley().estimate1RM(100, 8); // ≈ 126.4
 *
 * @group 1RM formulas
 */
export class Epley implements OneRMEstimator {
  /** Name used to look the formula up. */
  static readonly formulaName = "Epley";
  /** Who and what the formula is suited to. */
  static readonly description = "Best below 10 repetitions. Study population not reported.";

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
 * 1RM estimate and percent-of-1RM table from the Lander equation, which also converts a 1RM back into a training load.
 *
 * ## Equation
 *
 * `%1RM = 101.3 − 2.67123r` and `1RM = w / (%1RM / 100)`, with w in kg.
 *
 * ## Study population
 *
 * Not reported.
 *
 * ## Limitations
 *
 * - The authors give no repetition limit. The code accepts 1 to 37, but as a straight line it drifts at high counts; prefer 10 or fewer.
 * - One repetition is 98.6% of 1RM rather than 100%.
 * - The class is spelled `Landers` for compatibility; the author cited is Lander.
 *
 * ## Compared with alternatives
 *
 * {@link McGlothin} is the same equation. From 100 kg at 8 reps it gives 125.1 kg, between {@link Brzycki} (124.2) and {@link Epley} (126.4).
 *
 * ## Source
 *
 * Lander (1985), *NSCA Journal* 6:60–61. Equation checked as reprinted in {@link https://www.unm.edu/~rrobergs/478RMStrengthPrediction.pdf | Reynolds et al. (2006)}.
 *
 * @example
 * const landers = new Landers();
 * landers.estimate1RM(100, 8); // ≈ 125.1
 * landers.percent(5); // ≈ 0.879
 * landers.estimateWeight(120, 5); // ≈ 105.5
 *
 * @group 1RM formulas
 */
export class Landers implements OneRMEstimator, WeightEstimator {
  /** Name used to look the formula up. */
  static readonly formulaName = "Landers";
  /** Who and what the formula is suited to. */
  static readonly description = "Accepts 1–37 repetitions; prefer 10 or fewer. Study population not reported.";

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
 * 1RM estimate with the Lombardi power curve, which rises slowly with repetitions and is meant for fewer than 11.
 *
 * ## Equation
 *
 * `1RM = w × r^0.10`
 *
 * ## Study population
 *
 * None: Reynolds et al. (2006) note that the textbook gives no data behind the equation.
 *
 * ## Limitations
 *
 * - Intended for fewer than 11 repetitions (`isValid`); the methods accept up to 100.
 * - At high counts it barely rises, so it reads low: 131.1 kg for 15 reps at 100 kg.
 *
 * ## Compared with alternatives
 *
 * The highest of the simple formulas at 3 reps (111.6 kg from 100 kg, vs 105.9 for {@link Brzycki}) and the lowest at 10 (125.9 kg), except {@link OConnor}.
 *
 * ## Source
 *
 * Lombardi (1989), *Beginning Weight Training*, p. 201. Equation checked as reprinted in {@link https://www.unm.edu/~rrobergs/478RMStrengthPrediction.pdf | Reynolds et al. (2006)}.
 *
 * @example
 * new Lombardi().estimate1RM(100, 8); // ≈ 123.1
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
 * Bench press 1RM estimate with the Mayhew exponential equation, developed on college students, plus a football variant for the NFL-225 test.
 *
 * ## Equation
 *
 * `%1RM = 52.2 + 41.9e^(−0.055r)` and `1RM = w / (%1RM / 100)`
 *
 * ## Study population
 *
 * 434 college students (185 men, 249 to 251 women), doing bench press repetitions for up to one minute with 55 to 95% of 1RM.
 *
 * ## Limitations
 *
 * - Intended for fewer than 15 repetitions; `isValid` also requires age 18 to 24.
 * - Bench press data only.
 *
 * ## Compared with alternatives
 *
 * Performed among the best on 2 to 30 repetitions in 103 untrained women (Mayhew et al. 2008). It reads high with very few reps: 108.9 kg for a single at 100 kg.
 *
 * ## Football variant
 *
 * {@link Mayhew.football} takes only the repetitions completed with 225 lb (102 kg) and returns kg, from `1RM (lb) = 226.7 + 7.1r`. The 1999 study tested 142 college players and reported that error grows beyond 10 repetitions. **Unverified:** the constants were not seen in the paper.
 *
 * ## Sources
 *
 * Mayhew et al. (1992), *J Appl Sport Sci Res* 6:200–206; equation checked as reprinted in {@link https://www.unm.edu/~rrobergs/478RMStrengthPrediction.pdf | Reynolds et al. (2006)}. Mayhew et al. (1999), *J Strength Cond Res* 13(2):130–134.
 *
 * @example
 * const mayhew = new Mayhew();
 * mayhew.estimate1RM(100, 8); // ≈ 126.3
 * mayhew.percent(8); // ≈ 0.792
 * mayhew.football(10); // ≈ 135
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
 * 1RM estimate attributed to McGlothin; numerically the same equation as the Lander formula.
 *
 * ## Equation
 *
 * `1RM = 100w / (101.3 − 2.67123r)`
 *
 * ## Study population
 *
 * Not documented.
 *
 * ## Limitations
 *
 * - The code accepts 1 to 37 repetitions; prefer 10 or fewer.
 * - One repetition returns 101.4% of the load.
 *
 * ## Compared with alternatives
 *
 * Identical to {@link Landers}, so use one or the other.
 *
 * ## Source
 *
 * **Unverified:** no primary publication by McGlothin was found. The previously cited LeSuer et al. (1997) comparison was not checked for it.
 *
 * @example
 * new McGlothin().estimate1RM(100, 8); // ≈ 125.1
 *
 * @group 1RM formulas
 */
export class McGlothin implements OneRMEstimator, WeightEstimator {
  /** Name used to look the formula up. */
  static readonly formulaName = "McGlothin";
  /** Who and what the formula is suited to. */
  static readonly description = "Same equation as Landers. Accepts 1–37 repetitions; study population not documented.";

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
 * 1RM estimate with the O'Connor equation, the most conservative of the linear rules.
 *
 * ## Equation
 *
 * `1RM = w × (1 + 0.025r)`
 *
 * ## Study population
 *
 * Not reported: it comes from a textbook.
 *
 * ## Limitations
 *
 * - No stated repetition limit; prefer 10 or fewer.
 * - One repetition returns 102.5% of the load.
 *
 * ## Compared with alternatives
 *
 * Lower than {@link Epley} at every repetition count: 120.0 vs 126.4 kg for 8 reps at 100 kg. Useful when overshooting matters more than precision.
 *
 * ## Source
 *
 * O'Connor, Simmons and O'Shea (1989), *Weight Training Today*. Equation checked as reprinted in {@link https://www.unm.edu/~rrobergs/478RMStrengthPrediction.pdf | Reynolds et al. (2006)}.
 *
 * @example
 * new OConnor().estimate1RM(100, 8); // 120
 * new OConnor().estimateWeight(120, 8); // 100
 *
 * @group 1RM formulas
 */
export class OConnor implements OneRMEstimator, WeightEstimator {
  /** Name used to look the formula up. */
  static readonly formulaName = "OConnor";
  /** Who and what the formula is suited to. */
  static readonly description = "Conservative linear estimate; prefer 10 repetitions or fewer. Study population not reported.";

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
 * Chest press 1RM from a 5-repetition maximum, fitted to 70 adults aged 18 to 69.
 *
 * ## Equation
 *
 * `1RM = 1.1307 × 5RM + 0.6998`, in kg. Pass the 5RM load: the repetition argument is range-checked but **not used**, so a 10-repetition load gives a wrong answer without an error.
 *
 * ## Study population
 *
 * 34 men and 36 women aged 18 to 69 with varied training experience; flat barbell bench press.
 *
 * ## Limitations
 *
 * - Fitted R² = 0.993, standard error of estimate 2.98 kg.
 * - `isValid` accepts every input, including other rep counts.
 *
 * ## Compared with alternatives
 *
 * For a 100 kg 5RM: 113.8 kg, against 116.5 kg from {@link Epley} and 112.5 kg from {@link Brzycki}. For leg press use {@link ReynoldsLP}.
 *
 * ## Source
 *
 * {@link https://www.unm.edu/~rrobergs/478RMStrengthPrediction.pdf | Reynolds, Gordon and Robergs (2006)}, *J Strength Cond Res* 20(3):584–592. Checked against the paper.
 *
 * @example
 * new ReynoldsCP().estimate1RM(100, 5); // ≈ 113.8
 *
 * @group 1RM formulas
 */
export class ReynoldsCP implements OneRMEstimator {
  /** Name used to look the formula up. */
  static readonly formulaName = "ReynoldsCP";
  /** Who and what the formula is suited to. */
  static readonly description = "Chest press 5-repetition maximum, adults 18–69.";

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
 * Leg press 1RM from a 5-repetition maximum, fitted to 70 adults aged 18 to 69.
 *
 * ## Equation
 *
 * `1RM = 1.09703 × 5RM + 14.2546`, in kg. Pass the 5RM load: the repetition argument is range-checked but **not used**.
 *
 * ## Study population
 *
 * 34 men and 36 women aged 18 to 69 with varied training experience, on a plate-loaded leg press.
 *
 * ## Limitations
 *
 * - Fitted R² = 0.974, standard error of estimate 16.16 kg, much wider than the chest press equation.
 * - The intercept dominates at light loads: a load of 0 kg returns 14.25 kg.
 * - Machines differ in sled angle and weight, so results may not transfer.
 *
 * ## Compared with alternatives
 *
 * For a 100 kg 5RM: 124.0 kg, against 116.5 kg from {@link Epley}. For chest press use {@link ReynoldsCP}.
 *
 * ## Source
 *
 * {@link https://www.unm.edu/~rrobergs/478RMStrengthPrediction.pdf | Reynolds, Gordon and Robergs (2006)}, *J Strength Cond Res* 20(3):584–592. Checked against the paper.
 *
 * @example
 * new ReynoldsLP().estimate1RM(100, 5); // ≈ 124
 *
 * @group 1RM formulas
 */
export class ReynoldsLP implements OneRMEstimator {
  /** Name used to look the formula up. */
  static readonly formulaName = "ReynoldsLP";
  /** Who and what the formula is suited to. */
  static readonly description = "Leg press 5-repetition maximum, adults 18–69.";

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
 * 1RM estimate with the Wathan exponential equation, a strong choice for bench press and squat sets of 10 repetitions or fewer.
 *
 * ## Equation
 *
 * `%1RM = 48.8 + 53.8e^(−0.075r)` and `1RM = w / (%1RM / 100)`
 *
 * ## Study population
 *
 * Not reported: it was published in a textbook chapter.
 *
 * ## Limitations
 *
 * - Prefer 10 repetitions or fewer. The methods accept up to 100.
 * - Every equation in LeSuer et al. (1997), this one included, underestimated the deadlift.
 *
 * ## Compared with alternatives
 *
 * The closest to measured bench press and squat 1RM in LeSuer et al. (1997) (secondary summaries; paper not checked). It reads slightly higher than {@link Epley} at 8 reps: 127.7 vs 126.4 kg from 100 kg.
 *
 * ## Source
 *
 * Wathen (1994), in Baechle (ed.), *Essentials of Strength Training and Conditioning*. Equation checked as reprinted in Mayhew et al. (2008), *J Strength Cond Res* 22(5):1570–1577. The class name uses the spelling `Wathan`.
 *
 * @example
 * new Wathan().estimate1RM(100, 8); // ≈ 127.7
 * new Wathan().estimateWeight(120, 8); // ≈ 93.99
 *
 * @group 1RM formulas
 */
export class Wathan implements OneRMEstimator, WeightEstimator {
  /** Name used to look the formula up. */
  static readonly formulaName = "Wathan";
  /** Who and what the formula is suited to. */
  static readonly description = "Best at 10 repetitions or fewer. Study population not reported.";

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
 * The twelve 1RM formula classes, in alphabetical order. Iterate over it to build a formula picker or to compare estimates for one set.
 *
 * @example
 * const results = estimators
 *   .filter((Formula) => Formula.isValid(Gender.Male, 30, 8, 100))
 *   .map((Formula) => [Formula.formulaName, new Formula().estimate1RM(100, 8)]);
 * results.length; // 10
 *
 * @group 1RM selection and estimation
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
 * The accepted names for {@link getEstimator} and {@link estimate1RM}, such as `'Epley'` or `'Wathan'`.
 *
 * A string union built from {@link estimators}, so editors autocomplete it and a typo fails to compile. Names that arrive at run time (from a form, say) need checking against `estimators` first.
 *
 * @example
 * const isFormulaName = (value: string): value is strength.FormulaName =>
 *   estimators.some((Formula) => Formula.formulaName === value);
 * isFormulaName('Epley'); // true
 *
 * @group 1RM selection and estimation
 */
export type FormulaName = (typeof estimators)[number]["formulaName"];

/**
 * Lists the 1RM formulas whose limits accept a given lifter and set, for offering only sensible choices.
 *
 * The filter applies only each formula's `isValid` rules. Several formulas accept everything, so read their pages before relying on them.
 *
 * @param gender - The lifter's gender.
 * @param age - The lifter's age in years, 0 to 130.
 * @param reps - Repetitions performed, greater than 0.
 * @param weight - Load lifted in kilograms, 0 or more.
 * @returns The formula classes that accept these inputs.
 * @throws {TypeError} If `gender` or a number is the wrong kind of value.
 * @throws {RangeError} If a number is out of range.
 *
 * @example
 * applicableEstimators(Gender.Female, 21, 8, 40).length; // 12
 * applicableEstimators(Gender.Male, 40, 20, 40).length; // 9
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
 * Looks up a 1RM formula class by name, for when the choice is stored in configuration or picked by a user.
 *
 * @param name - A {@link FormulaName}.
 * @returns The formula class. Create an instance with `new` to calculate.
 * @throws {Error} If the name is unknown, which can only happen if type checking was bypassed.
 *
 * @example
 * const Formula = getEstimator('Wathan');
 * new Formula().estimate1RM(100, 8); // ≈ 127.7
 *
 * @group 1RM selection and estimation
 */
export function getEstimator(name: FormulaName): OneRMEstimatorClass {
  const found = estimators.find((e) => e.formulaName === name);
  if (!found) throw new Error(`Unknown formula: ${name}`);
  return found;
}

/**
 * Estimates a 1RM with a named formula, and refuses lifters or sets outside that formula's limits.
 *
 * Use this rather than calling a class directly when the inputs come from users. Note the argument order: repetitions come before the load.
 *
 * @param name - A {@link FormulaName}.
 * @param gender - The lifter's gender.
 * @param age - The lifter's age in years, 0 to 130.
 * @param reps - Repetitions performed to failure.
 * @param weight - Load lifted in kilograms.
 * @returns The estimated 1RM in kilograms.
 * @throws {Error} If the name is unknown or the formula's `isValid` rejects the inputs.
 * @throws {RangeError} If a value is out of range for the equation.
 *
 * @example
 * estimate1RM('Epley', Gender.Male, 30, 8, 100); // ≈ 126.4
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
 * 1RM tests tied to a particular group, such as the YMCA bench press test and equations for middle-aged and older women, plus relative strength.
 *
 * Unlike the {@link estimators}, these need the lifter's gender or age. The class does not check that the lifter is inside a method's studied group, so check each method's population.
 *
 * @group 1RM selection and estimation
 *
 * @example
 * new RM(Gender.Male, 25).ymcaUpperBody(20); // ≈ 68.9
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
     * Bench press 1RM from the YMCA test: as many repetitions as possible, at 30 per minute, with a 36.4 kg (80 lb) bar for men or a 15.9 kg (35 lb) bar for women.
     *
     * - Men: `1RM = 1.55 × reps + 37.9`, standard error 8.0 kg
     * - Women: `1RM = 0.31 × reps + 19.2`, standard error 3.1 kg
     *
     * Studied in 58 untrained medical students (37 men, 21 women). The equations hold only for the stated bar and cadence. With 0 reps they still return 37.9 or 19.2 kg, which is not meaningful.
     *
     * Source: Kim, Mayhew and Peterson (2002), *J Strength Cond Res* 16(3):440–445, {@link https://pubmed.ncbi.nlm.nih.gov/12173960/ | PMID 12173960}. Checked against the paper.
     *
     * @param reps - Repetitions completed, 0 or more.
     * @returns Estimated bench press 1RM in kilograms.
     *
     * @example
     * new RM(Gender.Female, 25).ymcaUpperBody(20); // ≈ 25.4
     */
    ymcaUpperBody(reps: number): number {
        check.nonNegative(reps, 'reps');
        if(this.gender === Gender.Female) {
            return (0.31 * reps) + 19.2;
        }
        return (1.55 * reps) + 37.9;
    }

    /**
     * 1RM for women aged 40 to 50 from repetitions with a load of 45% of body mass.
     *
     * `1RM = 1.06 × load + 0.58 × reps − 0.20 × age − 3.41`, in kg; standard error 1.85 kg.
     *
     * **Unverified:** from Kuramoto and Payne (1995), *Res Q Exerc Sport* 66(2):168–172; the constants, exercise and sample have not been checked against the paper. The class does not check gender or age for this method.
     *
     * @param reps - Repetitions completed, 0 or more.
     * @param weight - The test load in kilograms (45% of body mass), not body mass.
     * @returns Estimated 1RM in kilograms. Very small loads can give a negative value.
     *
     * @example
     * new RM(Gender.Female, 45).femaleMiddleAge(12, 30); // ≈ 26.35
     */
    femaleMiddleAge(reps: number, weight: number): number {
        check.nonNegative(reps, 'reps');
        check.nonNegative(weight, 'weight (kg)');
        return  (1.06 * weight) + (0.58 * reps) - (0.20 * this.age) - 3.41;
    }

    /**
     * 1RM for women aged 60 to 70 from repetitions with a load of 45% of body mass.
     *
     * `1RM = 0.92 × load + 0.79 × reps − 0.20 × age − 3.73`, in kg; standard error 2.04 kg.
     *
     * **Unverified:** from Kuramoto and Payne (1995), *Res Q Exerc Sport* 66(2):168–172; not checked against the paper. The class does not check gender or age for this method.
     *
     * @param reps - Repetitions completed, 0 or more.
     * @param weight - The test load in kilograms (45% of body mass), not body mass.
     * @returns Estimated 1RM in kilograms. Very small loads can give a negative value.
     *
     * @example
     * new RM(Gender.Female, 65).femaleOlder(12, 28); // ≈ 18.51
     */
    femaleOlder(reps: number, weight: number): number {
        check.nonNegative(reps, 'reps');
        check.nonNegative(weight, 'weight (kg)');
        return (0.92 * weight) + (0.79 * reps) - (0.20 * this.age) - 3.73;
    }

    /**
     * Relative strength: 1RM divided by body weight, for tracking a lifter or comparing lifters of similar size.
     *
     * Both values must use the same unit; the result has none. Dividing by body weight favors lighter lifters, so across weight classes use a score on {@link Compare}.
     *
     * @param weight - Body weight, greater than 0.
     * @param rm - The one-repetition maximum, 0 or more.
     * @returns The ratio, such as 1.5 for a lifter who presses one and a half times body weight.
     *
     * @example
     * new RM(Gender.Male, 25).relative(80, 120); // 1.5
     */
    relative(weight: number, rm: number): number {
        check.positive(weight, 'body weight (kg)');
        check.nonNegative(rm, 'rm (kg)');
        return rm / weight;
    }
}