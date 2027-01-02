/**
 * Metabolic power needed to walk carrying a load over different surfaces and slopes (Pandolf and Santee).
 *
 * Results are in **watts**. Multiply by 0.01433 for kcal per minute. **Not medical advice.**
 *
 * ## Choosing an equation
 *
 * | Situation | Use |
 * |---|---|
 * | Level or uphill | {@link PandolfStrategy} |
 * | Downhill | {@link SanteeStrategy} |
 *
 * The two agree exactly on slopes of 0 and above. Both were built for walking; do not use them for running.
 *
 * ## Terrain coefficient
 *
 * 1.0 is a treadmill or paved road; rougher or softer ground is higher (about 1.2 for a dirt road, more for sand or snow). Published tables vary, so treat these values as unverified.
 *
 * @module
 */
import * as check from '../../validation.js';
/**
 * Body weight and load (kg), walking speed (m/s), terrain coefficient and slope as a decimal (0.05 is a 5% grade).
 *
 * @example
 * const params: cardiovascular.TerrainEnergyExpenditureParams = {
 *   weight: 70, load: 20, speed: 1.3, terrain: 1.2, slope: 0.05,
 * };
 * new PandolfStrategy().estimate(params); // ≈ 639.2
 */
export interface TerrainEnergyExpenditureParams {
  /** Body weight of the individual, in kilograms */
  weight: number;
  /** Walking/running speed, in meters per second */
  speed: number;
  /** External load carried, in kilograms */
  load: number;
  /** Terrain coefficient (e.g., 1.0 for treadmill, 1.2 for dirt road, etc.) */
  terrain: number;
  /** Slope in decimal form (e.g., 0.05 for 5% grade) */
  slope: number;
}

/**
 * Common shape of the load-carriage equations, used by {@link Terrain}.
 *
 * @example
 * const equation: cardiovascular.TerrainEnergyExpenditureEstimator = new SanteeStrategy();
 * equation.estimate({ weight: 70, load: 20, speed: 1.3, terrain: 1.0, slope: -0.05 }); // ≈ 269.3
 */
export interface TerrainEnergyExpenditureEstimator {
  /**
   * estimates energy expenditure in watts.
   * @param params Parameters required for the calculation
   * @returns Energy expenditure in watts
   *
   * @example
   * const estimator = new cardiovascular.energy.terrain.PandolfStrategy();
   * estimator.estimate({ weight: 70, speed: 1.3, load: 20, terrain: 1.2, slope: 0.05 }); // ≈ 639.2
   */
  estimate(params: TerrainEnergyExpenditureParams): number;
}

/**
 * Energy cost of walking with a load by the Pandolf equation, developed for soldiers.
 *
 * ## Equation
 *
 * `M = 1.5W + 2.0(W + L)(L/W)² + η(W + L)(1.5V² + 0.35VG)`, in watts: W body weight and L load (kg), V speed (m/s), η terrain coefficient, G grade in **percent** (pass a decimal).
 *
 * ## Study population
 *
 * Young men in military load-carriage experiments.
 *
 * ## Limitations
 *
 * - Walking only; underestimates at some speeds and loads in later validations.
 * - Not valid downhill: use {@link SanteeStrategy}.
 *
 * ## Source
 *
 * Pandolf, Givoni and Goldman (1977), *J Appl Physiol* 43:577–581. **Unverified** against the paper.
 *
 * @example
 * new PandolfStrategy().estimate({ weight: 70, load: 20, speed: 1.3, terrain: 1.0, slope: 0 }); // ≈ 347.8
 */
export class PandolfStrategy implements TerrainEnergyExpenditureEstimator {
  /**
   * Estimates the energy cost of walking with a load using the Pandolf equation.
   *
   * @param params Parameters required for the calculation
   * @returns Energy expenditure in watts
   *
   * @example
   * const strategy = new PandolfStrategy();
   * const energyExpenditure = strategy.estimate({
   *   weight: 70,
   *   speed: 1.4,
   *   load: 10,
   *   terrain: 1.2,
   *   slope: 0.03,
   * });
   * console.log(energyExpenditure);
   */
  estimate(params: TerrainEnergyExpenditureParams): number {
    check.positive(params.weight, 'weight (kg)');
    check.nonNegative(params.load, 'load (kg)');
    check.nonNegative(params.speed, 'speed (m/s)');
    check.positive(params.terrain, 'terrain');
    check.inRange(params.slope, -1, 1, 'slope (decimal)');
    const { weight, speed, load, terrain, slope } = params;
    const totalWeight = weight + load;

    return (
      1.5 * weight +
      2.0 * totalWeight * Math.pow(load / weight, 2) +
      terrain * totalWeight * (1.5 * Math.pow(speed, 2) + 0.35 * speed * (slope * 100))
    );
  }
}

/**
 * The Pandolf equation with Santee's correction for walking downhill.
 *
 * ## Equation
 *
 * For a negative grade G (percent), subtracts
 * `η × [G(W + L)V / 3.5 − (W + L)(G + 6)² / W + 25V²]`
 * from {@link PandolfStrategy}. On level or uphill ground the two are identical.
 *
 * ## Limitations
 *
 * Uses `25V²` as given by Looney et al. (2018), who report the original publication's sign as an error.
 *
 * ## Source
 *
 * Santee et al. (2001), as corrected in Looney et al. (2018), *Military Medicine* 183(9–10). **Unverified** against both.
 *
 * @example
 * new SanteeStrategy().estimate({ weight: 70, load: 20, speed: 1.3, terrain: 1.0, slope: -0.1 }); // ≈ 251
 */
export class SanteeStrategy implements TerrainEnergyExpenditureEstimator {
  /**
   * Estimates the energy cost of walking with a load, applying the Santee correction for downhill slopes.
   *
   * @param params Parameters required for the calculation
   * @returns Energy expenditure in watts
   *
   * @example
   * const strategy = new SanteeStrategy();
   * const energyExpenditure = strategy.estimate({
   *   weight: 70,
   *   speed: 1.4,
   *   load: 10,
   *   terrain: 1.2,
   *   slope: 0.03,
   * });
   * console.log(energyExpenditure);
   */
  estimate(params: TerrainEnergyExpenditureParams): number {
    const level = new PandolfStrategy().estimate(params);
    const { weight, speed, load, terrain, slope } = params;
    if (slope >= 0) {
      return level;
    }
    const totalWeight = weight + load;
    const grade = slope * 100;

    const correction =
      terrain *
      ((grade * totalWeight * speed) / 3.5 -
        (totalWeight * Math.pow(grade + 6, 2)) / weight +
        25 * Math.pow(speed, 2));

    return level - correction;
  }
}

/**
 * Applies a load-carriage equation to a set of conditions, and lets you change equation.
 *
 * @example
 * const model = new Terrain(new PandolfStrategy());
 * model.estimate({ weight: 70, load: 0, speed: 1.4, terrain: 1.0, slope: 0 }); // 310.8
 */
export class Terrain {
  private strategy: TerrainEnergyExpenditureEstimator;

  /**
   * @param strategy The energy expenditure calculation strategy to use
   * (e.g., {@link PandolfStrategy} or {@link SanteeStrategy})
   *
   * @example
   * const hike = new cardiovascular.energy.terrain.Terrain(new cardiovascular.energy.terrain.PandolfStrategy());
   */
  constructor(strategy: TerrainEnergyExpenditureEstimator) {
    this.strategy = strategy;
  }

  /**
   * Swaps the calculation strategy at runtime.
   * @param strategy The new strategy to use
   *
   * @example
   * const hike = new cardiovascular.energy.terrain.Terrain(new cardiovascular.energy.terrain.PandolfStrategy());
   * // Santee's correction is the one to use downhill
   * hike.setStrategy(new cardiovascular.energy.terrain.SanteeStrategy());
   * hike.estimate({ weight: 70, speed: 1.3, load: 20, terrain: 1.2, slope: -0.05 }); // ≈ 299.2
   */
  setStrategy(strategy: TerrainEnergyExpenditureEstimator): void {
    this.strategy = strategy;
  }

  /**
   * estimates energy expenditure using the currently assigned strategy.
   * @param params Parameters required for the calculation
   * @returns Energy expenditure in watts
   *
   * @example
   * const terrain = new Terrain(new PandolfStrategy());
   * const energyExpenditure = terrain.estimate({
   *   weight: 70,
   *   speed: 1.4,
   *   load: 10,
   *   terrain: 1.2,
   *   slope: 0.03,
   * });
   * console.log(energyExpenditure);
   *
   * // Swap strategies without changing calling code
   * terrain.setStrategy(new SanteeStrategy());
   * const santeeResult = terrain.estimate({
   *   weight: 70,
   *   speed: 1.4,
   *   load: 10,
   *   terrain: 1.2,
   *   slope: 0.03,
   * });
   */
  estimate(params: TerrainEnergyExpenditureParams): number {
    return this.strategy.estimate(params);
  }
}