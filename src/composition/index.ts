/**
 * Body composition: fat, fat-free mass, density, surface area, stature and weight indices.
 *
 * @module
 */
export type { SkinfoldDensityEstimator, SkinfoldFatEstimator, SkinfoldDensityParams } from './density.js'
export * as density from './density.js'
export type { BmiFatEstimator, BmiFatParams } from './fat.js'
export * as fat from './fat.js'
export * as hydration from './hydration.js'
export type { IdealWeightParams, IdealWeightEstimator } from './ideal.js'
export * as ideal from './ideal.js'
export type { BodyMetrics } from './indices.js'
export * as indices from './indices.js'
export type { FatFreeMassEstimator, ReactanceParams, ResistanceParams } from './mass.js'
export * as mass from './mass.js'
export type { FemurStatureParams, FemurStatureEstimator } from './stature.js'
export * as stature from './stature.js'
export type {SurfaceAreaParams, SurfaceAreaEstimator} from './surface-area.js'
export * as surfaceArea from './surface-area.js'