/**
 * Energy expenditure: basal and resting metabolic rate, daily total energy, and the cost of walking with a load.
 *
 * **Not medical advice.** All are population estimates.
 *
 * | Question | Module | Unit |
 * |---|---|---|
 * | Energy at complete rest, from age and size | {@link cardiovascular.energy.bmr} | kcal/day |
 * | Resting energy from lean mass or surface area | {@link cardiovascular.energy.rmr} | kcal/day |
 * | Whole day including activity | {@link cardiovascular.energy.tee} | kcal/day |
 * | Walking with a pack on slopes | {@link cardiovascular.energy.terrain} | W |
 * | A particular activity | {@link mets} | MET |
 *
 * @module
 */
export type {BMREstimator, BaseBMREstimator} from './bmr.js'
export * as bmr from './bmr.js'
export type {GenderRMREstimator, RMRLBMEstimator} from './rmr.js'
export * as rmr from './rmr.js'
export type { TEEPredictParams, TEEEstimator} from './tee.js'
export * as tee from './tee.js'
export type { TerrainEnergyExpenditureParams, TerrainEnergyExpenditureEstimator } from './terrain.js'
export * as terrain from './terrain.js'