/**
 * The shared option values that formulas take, such as sex and activity level. Import them from the package root: `import { Gender } from 'fitnessjs'`.
 *
 * | Enum | Values | Used by |
 * |---|---|---|
 * | {@link Gender} | `Male`, `Female` | most formulas with sex-specific coefficients |
 * | {@link PAL} | `Sedentary`, `Low`, `Active`, `VeryActive` | {@link cardiovascular.energy.tee} |
 * | {@link Race} | `Asian`, `Black`, `Hispanic` | no formula at present |
 *
 * @module enums
 */
/**
 * Biological sex, used to pick sex-specific coefficients: `Gender.Male` (0) or `Gender.Female` (1).
 *
 * The published equations were fitted to groups recorded as male or female, so pass the one whose physiology the estimate should reflect. Functions reject other values with a `TypeError`.
 *
 * @example
 * new cardiovascular.energy.bmr.MSJ(Gender.Female).predict(30, 60, 1.65); // ≈ 1322.1
 */
export enum Gender {
  /** Male. */
  Male,
  /** Female. */
  Female
}

/**
 * Population group values (`Asian`, `Black`, `Hispanic`), exported for your own use.
 *
 * No formula in this library currently takes it: population-specific equations have their own classes, such as those in {@link composition.fat}.
 *
 * @example
 * Race.Hispanic; // 2
 */
export enum Race {
  /** Asian. */
  Asian,
  /** Black. */
  Black,
  /** Hispanic. */
  Hispanic
}

/**
 * Physical activity level, which sets the activity coefficient in the total energy expenditure equations.
 *
 * The four levels are `Sedentary`, `Low`, `Active` and `VeryActive`, following the Institute of Medicine categories. Used by {@link cardiovascular.energy.tee}. When unsure, choose the lower level: activity is usually overstated.
 *
 * @example
 * new cardiovascular.energy.tee.AdultTEE(Gender.Male, PAL.Low).predict({ age: 30, weight: 70, height: 1.75 }); // ≈ 2660.5
 */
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