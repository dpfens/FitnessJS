/**
 * Heart rate, energy expenditure and respiration formulas: where to find each and what it needs.
 *
 * **Not medical advice.** These estimate averages in healthy people and do not replace testing or clinical judgement.
 *
 * | Question | Where | Needs |
 * |---|---|---|
 * | Maximum or training heart rate | {@link cardiovascular.cardiac} | age, resting heart rate |
 * | Calories at rest or per day | {@link cardiovascular.energy} | age, size, activity |
 * | VO2max from a field or step test | {@link cardiovascular.vo2} | test result |
 * | Residual lung volume | {@link cardiovascular.residualVolume} | age, height, sometimes weight |
 *
 * @module
 */
export type { CardiacEstimator } from './cardiac.js'
export * as cardiac from './cardiac.js'
export type {
  BMREstimator, BaseBMREstimator, 
  GenderRMREstimator, RMRLBMEstimator,
  TEEPredictParams, TEEEstimator,
  TerrainEnergyExpenditureParams, TerrainEnergyExpenditureEstimator
} from './energy/index.js'
export * as energy from './energy/index.js'
export type { ResidualVolumeParams, ResidualVolumeEstimator } from './respiration/index.js'
export * from './respiration/index.js'