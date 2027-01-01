/**
 * Heart rate, energy expenditure and respiration formulas.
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