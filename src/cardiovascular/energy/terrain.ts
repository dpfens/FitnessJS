/**
 * Energy cost of walking with a load over different terrain and slopes.
 *
 * @module
 */
import * as check from '../../validation.js';
/**
 * Parameters required for energy expenditure calculations.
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
 * Strategy interface for energy expenditure calculation algorithms.
 * Implement this to add new equations without modifying existing code.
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
 * estimates energy expenditure using the Pandolf equation.
 *
 * When to use: For estimating energy expenditure during load carriage
 * on various terrains and slopes.
 *
 * @remarks
 * Weight and load in kg, speed in m/s, slope as a decimal; result in watts.
 * @see Pandolf, Givoni and Goldman (1977), J Appl Physiol 43:577-581.
 *
 * @example
 * const strategy = new cardiovascular.energy.terrain.PandolfStrategy();
 * // kg, m/s, kg, terrain coefficient, slope as a decimal
 * strategy.estimate({ weight: 70, speed: 1.3, load: 20, terrain: 1.2, slope: 0.05 }); // ≈ 639.2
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
 * estimates energy expenditure using the Santee equation
 * (the Pandolf equation with a correction for negative grades).
 * Uses the `25 * speed^2` term given by Looney et al. (2018), Mil Med 183(9-10),
 * which reports the minus sign in the original publication as an error.
 *
 * When to use: For more accurate energy expenditure estimation during
 * downhill walking with loads.
 *
 * @remarks
 * Weight and load in kg, speed in m/s, slope as a decimal; result in watts. Differs from Pandolf only on downhill slopes.
 * @see Looney et al. (2018), Mil Med 183(9-10).
 *
 * @example
 * const strategy = new cardiovascular.energy.terrain.SanteeStrategy();
 * // kg, m/s, kg, terrain coefficient, slope as a decimal
 * strategy.estimate({ weight: 70, speed: 1.3, load: 20, terrain: 1.2, slope: -0.05 }); // ≈ 299.2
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
 * Context class for calculating energy expenditure for walking/running
 * on different terrains. Delegates the actual calculation to a
 * pluggable {@link TerrainEnergyExpenditureEstimator}.
 *
 * @class Terrain
 *
 * @example
 * const hike = new cardiovascular.energy.terrain.Terrain(new cardiovascular.energy.terrain.PandolfStrategy());
 * hike.estimate({ weight: 70, speed: 1.3, load: 20, terrain: 1.2, slope: 0.05 }); // ≈ 639.2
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