/**
 * Body composition indices such as BMI, waist-to-hip ratio and body shape index.
 *
 * @module
 */
import * as check from '../validation.js';
/*
 * Body composition index calculations.
 *
 * Strategy pattern is used only where it earns its keep: BMI, BMI Prime,
 * and Corpulence are all genuinely interchangeable answers to the same
 * question ("estimate adiposity from height + weight alone") and share
 * the same input shape, so picking one at runtime is a real use case.
 *
 * Everything else (BAI, BSI, SBSI, WHR, WHtR) is a semantically distinct
 * measurement with its own required inputs — there's no "swap the
 * algorithm" scenario for them, so they're just plain functions.
 */

/**
 * Core metrics needed by the mass-index family.
 *
 * @group Mass indices
 */
export interface BodyMetrics {
  /** Height in meters. */
  height: number;
  /** Body mass in kilograms. */
  weight: number;
}

/* ------------------------------------------------------------------ */
/* Strategy pattern: interchangeable height/weight "mass index" family */
/* ------------------------------------------------------------------ */

/**
 * Common contract for the mass-index family. All three take just
 * height/weight (plus optional formula-specific tuning) and return a
 * single adiposity score, so they're safe to swap for one another.
 *
 * @group Mass indices
 */
export interface MassIndexStrategy {
  /** Human-readable name of the formula, e.g. `"BMI"`. */
  readonly name: string;

  /**
   * Computes the index for the given metrics.
   *
   * @param metrics - The person's height and weight.
   * @returns The computed index value.
   *
   * @example
   * const strategy = new composition.indices.CorpulenceStrategy();
   * strategy.calculate({ height: 1.75, weight: 70 }); // ≈ 13.06
   */
  calculate(metrics: BodyMetrics): number;
}

/**
 * Body Mass Index.
 *
 * Estimates body fat from the ratio of weight to the square of height.
 *
 * @remarks
 * Result in kg/m^2. Below 18.5 is underweight, 18.5 to 25 normal, 25 to 30 overweight and over 30 obese. A screening measure, not a diagnosis.
 * @see {@link https://www.cdc.gov/healthyweight/assessing/bmi/ | CDC: Body Mass Index}
 *
 * @group Mass indices
 *
 * @example
 * const strategy = new composition.indices.BmiStrategy();
 * strategy.calculate({ height: 1.75, weight: 70 }); // ≈ 22.86 (height in meters, weight in kg)
 */
export class BmiStrategy implements MassIndexStrategy {
  readonly name = "BMI";

  /**
   * Calculates body mass index: weight divided by height squared.
   *
   * @param metrics - The person's height (m) and weight (kg).
   * @returns The BMI value.
   *
   * @example
   * const strategy = new composition.indices.BmiStrategy();
   * strategy.calculate({ height: 1.75, weight: 70 }); // ≈ 22.86 (height in meters, weight in kg)
   */
  calculate({ height, weight }: BodyMetrics): number {
    check.height(height);
    check.positive(weight, 'weight (kg)');
    return weight / (height * height);
  }
}

/**
 * BMI Prime.
 *
 * Expresses BMI as a ratio of an upper-limit "normal" BMI, so 1.0
 * represents the boundary of the normal weight range.
 *
 * @remarks
 * Unitless. Below 0.74 is underweight, 0.74 to 1.00 optimal, 1.00 or more overweight.
 * @see Gadzik (2006), Connecticut Medicine 70(2):81-88. {@link https://pubmed.ncbi.nlm.nih.gov/16768059/ | PMID 16768059}
 *
 * @group Mass indices
 *
 * @example
 * const strategy = new composition.indices.BmiPrimeStrategy();
 * strategy.calculate({ height: 1.75, weight: 70 }); // ≈ 0.8825 (height in meters, weight in kg)
 */
export class BmiPrimeStrategy implements MassIndexStrategy {
  readonly name = "BMI Prime";

  /**
   * @param upperLimit - The upper bound of the normal BMI range used as
   * the denominator. Defaults to `25.9`.
   *
   * @example
   * // use 23 as the upper limit of the normal range instead of 25.9
   * const strategy = new composition.indices.BmiPrimeStrategy(23);
   * strategy.calculate({ height: 1.75, weight: 70 }); // ≈ 0.9938
   */
  constructor(private readonly upperLimit: number = 25.9) {}

  /**
   * Calculates BMI Prime: BMI divided by the upper limit of the normal range.
   *
   * @param metrics - The person's height (m) and weight (kg).
   * @returns The BMI Prime value.
   *
   * @example
   * const strategy = new composition.indices.BmiPrimeStrategy();
   * strategy.calculate({ height: 1.75, weight: 70 }); // ≈ 0.8825 (height in meters, weight in kg)
   */
  calculate(metrics: BodyMetrics): number {
    return new BmiStrategy().calculate(metrics) / this.upperLimit;
  }
}

/**
 * Corpulence (Ponderal/Rohrer) Index.
 *
 * Like BMI, but divides weight by height cubed instead of squared,
 * which scales better for very short or very tall people.
 *
 * @remarks
 * Result in kg/m^3.
 * @see Babar (2015), Clin J Sport Med 25(2):183.
 *
 * @group Mass indices
 *
 * @example
 * const strategy = new composition.indices.CorpulenceStrategy();
 * strategy.calculate({ height: 1.75, weight: 70 }); // ≈ 13.06 (height in meters, weight in kg)
 */
export class CorpulenceStrategy implements MassIndexStrategy {
  readonly name = "Corpulence";

  /**
   * Calculates the Corpulence Index: weight divided by height cubed.
   *
   * @param metrics - The person's height (m) and weight (kg).
   * @returns The Corpulence (Ponderal) Index value.
   *
   * @example
   * const strategy = new composition.indices.CorpulenceStrategy();
   * strategy.calculate({ height: 1.75, weight: 70 }); // ≈ 13.06 (height in meters, weight in kg)
   */
  calculate({ height, weight }: BodyMetrics): number {
    check.height(height);
    check.positive(weight, 'weight (kg)');
    return weight / Math.pow(height, 3);
  }
}

/**
 * Strategy-pattern context for the mass-index family. Holds the
 * person's metrics once and runs whichever {@link MassIndexStrategy}
 * you hand it, so callers can swap formulas at runtime without
 * re-supplying height/weight.
 *
 * @example
 * ```ts
 * const calculator = new MassIndexCalculator({ height: 1.8, weight: 80 });
 * calculator.calculate(new BmiStrategy());
 * calculator.calculate(new CorpulenceStrategy());
 * ```
 *
 * @group Mass indices
 */
export class MassIndexCalculator {
  /**
   * @param metrics - The person's height (m) and weight (kg), reused
   * across every strategy run through {@link MassIndexCalculator.calculate}.
   *
   * @example
   * const calculator = new composition.indices.MassIndexCalculator({ height: 1.75, weight: 70 });
   */
  constructor(private readonly metrics: BodyMetrics) {}

  /**
   * Runs the given strategy against this calculator's metrics.
   *
   * @param strategy - The mass-index formula to apply.
   * @returns The computed index value.
   *
   * @example
   * const calculator = new composition.indices.MassIndexCalculator({ height: 1.75, weight: 70 });
   * calculator.calculate(new composition.indices.BmiStrategy()); // ≈ 22.86
   * calculator.calculate(new composition.indices.CorpulenceStrategy()); // ≈ 13.06
   */
  calculate(strategy: MassIndexStrategy): number {
    return strategy.calculate(this.metrics);
  }
}

/* ------------------------------------------------------------------ */
/* Standalone indices — each has its own distinct inputs/meaning       */
/* ------------------------------------------------------------------ */

/**
 * Body Adiposity Index.
 *
 * Estimates body fat percentage from hip circumference and height,
 * without requiring weight.
 *
 * @param height - Height in meters.
 * @param hipCircumference - Hip circumference in meters.
 * @returns The BAI value.
 *
 * @remarks
 * Approximates body fat percentage in adults (a percentage, not a decimal).
 * @see "A Better Index of Body Adiposity", Obesity.
 *
 * @group Shape and girth indices
 *
 * @example
 * // height and hip circumference in meters
 * composition.indices.bai(1.75, 0.98); // ≈ 24.33
 */
export function bai(height: number, hipCircumference: number): number {
  check.height(height);
  check.circumference(hipCircumference, 'hipCircumference (m)');
  const denominator = height * Math.sqrt(height);
  return (hipCircumference * 100) / denominator - 18;
}

/**
 * Body Shape Index.
 *
 * Combines waist circumference with BMI and height to assess
 * abdominal obesity independent of overall body mass.
 *
 * @param height - Height in meters.
 * @param bmi - The person's BMI, e.g. from {@link BmiStrategy}.
 * @param waistCircumference - Waist circumference in meters.
 * @returns The BSI value.
 *
 * @remarks
 * Height and waist in meters, BMI in kg/m^2.
 * @see Krakauer and Krakauer (2012), PLoS ONE 7:e39504. {@link https://doi.org/10.1371/journal.pone.0039504 | doi:10.1371/journal.pone.0039504}
 *
 * @group Shape and girth indices
 *
 * @example
 * const bmi = new composition.indices.BmiStrategy().calculate({ height: 1.75, weight: 70 });
 * // height in meters, BMI, waist circumference in meters
 * composition.indices.bsi(1.75, bmi, 0.82); // ≈ 0.077
 */
export function bsi(height: number, bmi: number, waistCircumference: number): number {
  check.height(height);
  check.positive(bmi, 'bmi');
  check.circumference(waistCircumference, 'waistCircumference (m)');
  return waistCircumference / (Math.pow(bmi, 2 / 3) * Math.sqrt(height));
}

/**
 * Inputs required to compute the {@link sbsi | Surface-based Body Shape Index}.
 *
 * @group Shape and girth indices
 */
export interface SbsiParams {
  /** Height in meters. */
  height: number;
  /** Body surface area, in square meters. */
  bsa: number;
  /** Vertical trunk circumference in meters. */
  verticalTrunkCircumference: number;
  /** Waist circumference in meters. */
  waistCircumference: number;
}

/**
 * Surface-based Body Shape Index.
 *
 * A variant of BSI that normalizes by body surface area and vertical
 * trunk circumference instead of BMI.
 *
 * @param params - The height, body surface area, and circumference
 * measurements required by the formula.
 * @returns The SBSI value.
 *
 * @remarks
 * Height, waist and trunk circumference in meters, surface area in m^2.
 * @see Rahman and Adjeroh (2015), PLoS ONE 10(12):e0144639. {@link https://doi.org/10.1371/journal.pone.0144639 | doi:10.1371/journal.pone.0144639}
 *
 * @group Shape and girth indices
 *
 * @example
 * // meters, except body surface area in m^2
 * composition.indices.sbsi({
 *   height: 1.75,
 *   bsa: 1.85,
 *   verticalTrunkCircumference: 1.6,
 *   waistCircumference: 0.82,
 * }); // ≈ 0.3539
 */
export function sbsi({
  height,
  bsa,
  verticalTrunkCircumference,
  waistCircumference,
}: SbsiParams): number {
  check.height(height);
  check.positive(bsa, 'bsa (m^2)');
  check.circumference(verticalTrunkCircumference * 0.5, 'verticalTrunkCircumference (m) / 2');
  check.circumference(waistCircumference, 'waistCircumference (m)');
  // This expression is evaluated with circumferences in centimeters.
  const waistCm = waistCircumference * 100;
  const trunkCm = verticalTrunkCircumference * 100;
  return (
    (Math.pow(height, 7 / 4) * Math.pow(waistCm, 5 / 6)) /
    (bsa * trunkCm)
  );
}

/**
 * Waist-to-Hip Ratio.
 *
 * @param waistCircumference - Waist circumference in meters.
 * @param hipCircumference - Hip circumference in meters.
 * @returns The WHR value.
 *
 * @remarks
 * Any length unit, the same for both. The WHO defines abdominal obesity as above 0.90 for men and 0.85 for women.
 * @see {@link http://apps.who.int/iris/bitstream/10665/44583/1/9789241501491_eng.pdf | WHO expert consultation on waist circumference and waist-hip ratio (2008)}
 *
 * @group Shape and girth indices
 *
 * @example
 * // waist and hip circumference in meters
 * composition.indices.whr(0.82, 0.98); // ≈ 0.8367
 */
export function whr(waistCircumference: number, hipCircumference: number): number {
  check.circumference(waistCircumference, 'waistCircumference (m)');
  check.circumference(hipCircumference, 'hipCircumference (m)');
  return waistCircumference / hipCircumference;
}

/**
 * Waist-to-Height Ratio.
 *
 * @param waistCircumference - Waist circumference in meters.
 * @param height - Height in meters.
 * @returns The WHtR value.
 *
 * @remarks
 * Any length unit, the same for both.
 * @see Lee et al. (2008), J Clin Epidemiol 61(7):646-653. {@link https://doi.org/10.1016/j.jclinepi.2007.08.012 | doi:10.1016/j.jclinepi.2007.08.012}
 *
 * @group Shape and girth indices
 *
 * @example
 * // waist circumference and height in meters
 * composition.indices.whtr(0.82, 1.75); // ≈ 0.4686
 */
export function whtr(waistCircumference: number, height: number): number {
  check.circumference(waistCircumference, 'waistCircumference (m)');
  check.height(height);
  return waistCircumference / height;
}