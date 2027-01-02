/**
 * Body composition: choose how to estimate body fat, fat-free mass, surface area, stature or a weight-based index from the measurements you have.
 *
 * **Not medical advice.** Every method here is an estimate fitted to particular groups.
 *
 * | You have | You want | Module |
 * |---|---|---|
 * | Height and weight | A screening index | {@link composition.indices} |
 * | Tape measurements | Fat around the middle | {@link composition.indices} |
 * | Skinfold calipers or underwater weight | Body density | {@link composition.density} |
 * | Body density, BMI or waist | Body fat | {@link composition.fat} |
 * | An impedance analyzer | Fat-free mass | {@link composition.mass} |
 * | Height | Ideal body weight | {@link composition.ideal} |
 * | Height and weight | Body surface area | {@link composition.surfaceArea} |
 * | A femur or skeleton | Stature | {@link composition.stature} |
 * | Body weight | Daily water target | {@link composition.hydration} |
 *
 * For body fat, methods that measure tissue (skinfolds, impedance, density) generally tell a muscular person from a heavy one; BMI-based estimates cannot.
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