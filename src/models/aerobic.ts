/**
 * Predict race times and distances from past performances with the Riegel, Cameron and Vickers–Vertosick models.
 *
 * These assume you are trained for the target distance and racing in similar conditions. **Not medical advice.**
 *
 * ## Choosing a model
 *
 * | Situation | Model |
 * |---|---|
 * | Quick prediction, any units | {@link Riegel} |
 * | Running, 400 m to 50 miles | {@link Cameron} |
 * | Marathon for a recreational runner, weekly mileage known | {@link VV} |
 *
 * From a 25:00 5K:
 *
 * | Model | 10K | Marathon |
 * |---|---|---|
 * | Riegel (factor 1.06) | 52.12 min | 239.8 min |
 * | Cameron | 52.08 min | 244 min |
 * | Vickers–Vertosick, 30 miles/week | n/a | 256.8 min |
 *
 * Note the different units: Riegel takes any, Cameron takes **miles**, Vickers–Vertosick **meters** and weekly **miles**.
 *
 * @module
 */
import * as check from '../validation.js';

/**
 * A model that can answer "how far in this much time?". {@link Riegel} implements it.
 *
 * @example
 * const model: models.DistanceEstimatable = new Riegel(5000, 1500);
 * model.distance(3600); // ≈ 11419.8
 */
export interface DistanceEstimatable {
    /**
     * Estimates the distance covered in a given time.
     *
     * @param t2 - target time
     * @returns estimated distance
     *
     * @example
     * const model = new models.aerobic.Riegel(5000, 1200);
     * model.distance(3600); // ≈ 14095.6
     */
    distance(t2: number): number;
}

/**
 * A model that can answer "how long for this distance?". Implemented by {@link Riegel}, {@link Cameron} and {@link VV}.
 *
 * The arguments are **not** interchangeable between them: check each model's units, and note that `VV.time` takes weekly mileage first.
 *
 * @example
 * const model: models.TimeEstimatable = new Riegel(5000, 1500);
 * model.time(10000); // ≈ 3127.4
 */
export interface TimeEstimatable {
    /**
     * Estimates the time needed to cover a given distance.
     *
     * @param d2 - target distance
     * @returns estimated time
     *
     * @example
     * const model = new models.aerobic.Riegel(5000, 1200);
     * model.time(10000); // ≈ 2501.9
     */
    time(d2: number): number;
}

/**
 * Abstract base class for aerobic performance models.
 * @class PerformanceModel
 * @abstract
 */
abstract class PerformanceModel {
  /** Time of the reference performance. */
  protected t1;
  /** Distance of the reference performance. */
  protected d1;

  /**
   * @param {number} d1 - Initial distance
   * @param {number} t1 - Initial time
   */
  constructor(d1: number, t1: number) {
    this.d1 = check.positive(d1, 'd1');
    this.t1 = check.positive(t1, 't1');
  }

  /**
   * Estimate time for a given distance.
   * @abstract
   * @param {number} d2 - Target distance
   * @returns {number} Estimated time
   */
  abstract time(d2: number): number;
}

/**
 * Riegel's power law: predicted time grows as distance raised to a fatigue factor, 1.06 by default.
 *
 * ## Equation
 *
 * `t₂ = t₁ × (d₂ / d₁)^k`, in any time and distance units used consistently.
 *
 * ## Study population
 *
 * World records and age-group bests in running, walking, swimming and other endurance sports, so it describes elite performers.
 *
 * ## Limitations
 *
 * - Intended for efforts of about 3.5 to 230 minutes.
 * - With k = 1.06 it tends to be optimistic for recreational runners stepping up to the marathon (Vickers and Vertosick 2016).
 *
 * ## Fatigue factors
 *
 * The class carries sport- and age-specific values as static properties, such as `Riegel.RUNNINGWOMEN` (1.08283) and `Riegel.RUNNINGMEN40` (1.05352). Pass one as the third argument. Their values are **unverified** against Riegel's tables.
 *
 * ## Compared with alternatives
 *
 * {@link Cameron} has no adjustable factor; {@link VV} also uses training volume. See the {@link models.aerobic | comparison}.
 *
 * ## Source
 *
 * Riegel (1981), "Athletic records and human endurance", *American Scientist* 69:285–290. **Unverified** against the paper.
 *
 * @example
 * const riegel = new Riegel(5000, 1500); // 5 km in 25:00
 * riegel.time(10000); // ≈ 3127.4
 * riegel.distance(3600); // ≈ 11419.8
 * new Riegel(5000, 1500, Riegel.RUNNINGWOMEN).time(10000); // ≈ 3177.3
 */
export class Riegel extends PerformanceModel implements DistanceEstimatable, TimeEstimatable {
  /*
    Riegel Running Model
    @description Error rate 4.1% according to http://cs229.stanford.edu/proj2015/247_report.pdf
    @static
    @param {Number} t1 = time
    @param {Number} d1 = old distance
    @param {Number} d2 = new models.aerobic.distance
    @param {Number} factor = fatigue factor in a given competition, defaults to model default: 1.06
    d1 & d2 must be in the same unit
    @returns {Number} t2 = estimated time to travel d2 in same unit as t1
  */
  private factor: number;

  /** Fatigue factor for men's running. */
  static readonly RUNNINGMEN: number = 1.07732;
  /** Fatigue factor for running, men aged 40-49. */
  static readonly RUNNINGMEN40: number = 1.05352;
  /** Fatigue factor for running, men aged 50-59. */
  static readonly RUNNINGMEN50: number = 1.05374;
  /** Fatigue factor for running, men aged 60-69. */
  static readonly RUNNINGMEN60: number = 1.05603;
  /** Fatigue factor for running, men aged 70 and over. */
  static readonly RUNNINGMEN70: number = 1.06370;

  /** Fatigue factor for women's running. */
  static readonly RUNNINGWOMEN: number = 1.08283;

  /** Fatigue factor for men's swimming. */
  static readonly SWIMMINGMEN: number = 1.02977;
  /** Fatigue factor for women's swimming. */
  static readonly SWIMMINGWOMEN: number = 1.03256;

  /** Fatigue factor for men's nordic skiing. */
  static readonly NORDICMEN: number = 1.01421;

  /** Fatigue factor for men's race walking. */
  static readonly RACEWALKMEN: number = 1.05379;
  /** Fatigue factor for men's roller skating. */
  static readonly ROLLERSKATINGMEN: number = 1.13709;

  /** Fatigue factor for men's cycling. */
  static readonly CYCLINGMEN: number = 1.04834;
  /** Fatigue factor for men's speed skating. */
  static readonly SPEEDSKATINGMEN: number = 1.06017;
  /**
   * @param {number} d1 - Initial distance
   * @param {number} t1 - Initial time
   * @param {number} [factor=1.06] - Fatigue factor
   *
   * @example
   * // reference distance, reference time, optional fatigue factor
   * const riegel = new models.aerobic.Riegel(5000, 1200, models.aerobic.Riegel.RUNNINGWOMEN);
   */
  constructor(d1: number, t1: number, factor=1.06) {
    super(d1, t1);
    this.factor = check.positive(factor, 'factor');
  }

  /**
   * Estimate time for a given distance using Riegel's model.
   * @param {number} d2 - Target distance
   * @returns {number} Estimated time
   * @example
   * const riegel = new models.aerobic.Riegel(10000, 3600, models.aerobic.Riegel.RUNNINGMEN);
   * const estimatedTime = riegel.time(21097); // Estimate half-marathon time based on 10K performance
   */
  time(d2: number): number {
    check.positive(d2, 'd2');
    return this.t1 * Math.pow( (d2/this.d1), this.factor);
  }

  /**
   * Estimate distance for a given time using Riegel's model.
   * @param {number} t2 - Target time
   * @returns {number} Estimated distance
   * @example
   * const riegel = new models.aerobic.Riegel(5000, 1200, models.aerobic.Riegel.RUNNINGWOMEN);
   * const estimatedDistance = riegel.distance(3600); // Estimate distance covered in 1 hour based on 5K performance
   */
  distance(t2: number): number {
    check.positive(t2, 't2');
    const factor = 1.0/this.factor;
    return this.d1*Math.pow(t2, factor)/Math.pow(this.t1, factor);
  }

}

/**
 * Cameron's running model, which adjusts for the way pace changes with distance instead of using one exponent.
 *
 * ## Equation
 *
 * `t₂ = (t₁ / d₁) × (a / b) × d₂`, where `a = f(d₁)`, `b = f(d₂)` and `f(d) = 13.49681 − 0.048865d + 2.438936 / d^0.7905`, d in **miles**.
 *
 * ## Study population
 *
 * Fitted to top track and road performances (world and US lists).
 *
 * ## Limitations
 *
 * Intended for 400 m to 50 miles; describes well-trained athletes, so long predictions from short races can be optimistic.
 *
 * ## Compared with alternatives
 *
 * Usually close to {@link Riegel} between neighboring distances; see the {@link models.aerobic | comparison}.
 *
 * ## Source
 *
 * David Cameron; described in the {@link http://www.cs.uml.edu/~phoffman/cammod.html | Cameron model notes}. **Unverified** here.
 *
 * @example
 * // miles and seconds
 * new Cameron(3.10686, 1500).time(6.21371); // ≈ 3124.6
 */
export class Cameron extends PerformanceModel implements TimeEstimatable {

  /**
   * Estimate time for a given distance using Cameron's model.
   * Works well for:
      post-1945 records at the 800m through the 10000m;
      from 1964 onward for the marathon
    * @param {number} d2 - Target distance in miles
    * @returns {number} Estimated time in seconds
    * @example
    * const cameron = new models.aerobic.Cameron(5, 1200); // {"t1":1200,"d1":5}
    * const marathonTime = cameron.time(26.2); // Estimate marathon time
    */
  time(d2: number): number {
    check.positive(d2, 'd2');
    const a = 13.49681 - 0.048865*this.d1 + 2.438936/Math.pow(this.d1,0.7905);
    const b = 13.49681 - 0.048865*d2 + 2.438936/Math.pow(d2,0.7905);
    return (this.t1/this.d1) * (a/b) * d2;
  }
}


/**
 * Vickers–Vertosick model for recreational runners, predicting race time from past results and weekly mileage.
 *
 * ## Equation
 *
 * With one race, `time(mileage, d2)`: take the Riegel velocity (exponent 1.07) to `d2`, then `velocity = 0.16018617 + 0.83076202 × riegel + 0.06423826 × mileage/10` in m/s.
 *
 * With two races, `time2(mileage, d2, t2)`: let `k = ln(t2/t1) / ln(d2/d1)`, then `k_target = 1.4510756 − 0.23797948k − 0.01410023 × mileage/10` and `time = t2 × (distance/d2)^k_target`.
 *
 * ## Study population
 *
 * Recreational endurance runners surveyed online, reporting their own race times and training.
 *
 * ## Limitations
 *
 * - Built for the marathon (the default target distance).
 * - Distances in **meters**, times in seconds, mileage in **miles per week**.
 * - `time2` needs two different race distances.
 *
 * ## Compared with alternatives
 *
 * Gives slower, usually more realistic, marathon predictions than {@link Riegel} for lower-mileage runners.
 *
 * ## Source
 *
 * Vickers and Vertosick (2016), {@link https://pubmed.ncbi.nlm.nih.gov/27570626/ | BMC Sports Sci Med Rehabil 8:26}. Constants **unverified** against the paper.
 *
 * @example
 * const vv = new VV(5000, 1500);
 * vv.time(30); // ≈ 15410.6
 * vv.time2(30, 10000, 3120); // ≈ 16511.5
 */
export class VV implements TimeEstimatable {
  /** Time of the reference race in seconds. */
  protected t1;
  /** Distance of the reference race in meters. */
  protected d1;

  /**
   * @param {number} d1 - Initial distance
   * @param {number} t1 - Initial time
   *
   * @example
   * // reference distance in meters, reference time in seconds
   * const vv = new models.aerobic.VV(5000, 1200);
   */
  constructor(d1: number, t1: number) {
    this.d1 = check.positive(d1, 'd1 (m)');
    this.t1 = check.positive(t1, 't1 (s)');
  }

  /**
   * Average velocity over a distance as predicted by Riegel's model with a
   *
   * fatigue factor of 1.07.
   * @param distance - target distance in meters
   * @returns velocity in meters/second
   *
   * @example
   * // protected: available to subclasses
   * class PacedVV extends models.aerobic.VV {
   *   velocityAt(meters: number) {
   *     return this.riegel_velocity(meters);
   *   }
   * }
   * new PacedVV(10000, 2400).velocityAt(21097.5); // ≈ 3.95
   */
  protected riegel_velocity(distance: number): number {
    return distance/(this.t1 * Math.pow(distance/this.d1,1.07) );
  }

  /**
   * Estimate time for a given mileage using the Vickers-Vertosick model.
   * Distances are in meters and times in seconds.
   * @param {number} mileage - Weekly mileage in miles
   * @param {number} [d2=42195.0] - Target distance (default is marathon distance in meters)
   * @returns {number} Estimated time in seconds
   * @example
   * const vv = new models.aerobic.VV(10000, 2400); // {"t1":2400,"d1":10000}
   * const marathonTime = vv.time(50); // Estimate marathon time for 50 miles per week
   */
  time(mileage: number, d2=42195.0): number {
      check.nonNegative(mileage, 'mileage');
      check.positive(d2, 'd2 (m)');
      const riegel_velocity = this.riegel_velocity(d2);
      const velocity = 0.16018617+(0.83076202*riegel_velocity)+(0.06423826*(mileage/10) );
      const minutes = (d2/60)/velocity;
      const seconds = minutes * 60;
      return seconds;
  }

  /**
   * Alternative time estimation method using two performance points.
   * @param {number} mileage - Weekly mileage
   * @param {number} d2 - Second performance distance
   * @param {number} t2 - Second performance time
   * @param {number} [distance=42195.0] - Target distance (default is marathon distance in meters)
   * @returns {number} Estimated time in seconds
   * @example
   * const vv = new models.aerobic.VV(5000, 1200); // {"t1":1200,"d1":5000}
   * const marathonTime = vv.time2(60, 10000, 2520, 42195); // Estimate marathon time based on 5K, 10K, and 60 miles per week
   */
  time2(mileage: number, d2: number, t2: number, distance=42195.0): number {
    check.nonNegative(mileage, 'mileage');
    check.positive(d2, 'd2 (m)');
    check.positive(t2, 't2 (s)');
    check.positive(distance, 'distance (m)');
    if (d2 === this.d1) {
      throw new RangeError('time2 needs two different race distances');
    }
    const k_r2_r1: number = Math.log(t2/this.t1)/Math.log(d2/this.d1);
    const k_marathon: number = 1.4510756+(-0.23797948*k_r2_r1)+(-0.01410023*(mileage/10) );
    const seconds: number = (t2*Math.pow(distance/d2, k_marathon) );
    return seconds;
  }
}