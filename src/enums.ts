/**
 * Enums shared across formulas. Import them from the package root: `import { Gender } from 'fitnessjs'`.
 *
 * @module fitnessjs
 */
/** Biological sex, used to select sex-specific formulas. */
export enum Gender {
  /** Male. */
  Male,
  /** Female. */
  Female
}

/** Population group, for population-specific formulas. */
export enum Race {
  /** Asian. */
  Asian,
  /** Black. */
  Black,
  /** Hispanic. */
  Hispanic
}

/** Physical activity level category. */
export enum PAL {
  /** Sedentary. */
  Sedentary,
  /** Low active. */
  Low,
  /** Active. */
  Active,
  /** Very active. */
  VeryActive
}