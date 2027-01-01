import * as check from '../validation.js';
/**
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

/** Core metrics needed by the mass-index family. */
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
 */
export interface MassIndexStrategy {
  /** Human-readable name of the formula, e.g. `"BMI"`. */
  readonly name: string;

  /**
   * Computes the index for the given metrics.
   *
   * @param metrics - The person's height and weight.
   * @returns The computed index value.
   */
  calculate(metrics: BodyMetrics): number;
}

/**
 * Body Mass Index.
 *
 * Estimates body fat from the ratio of weight to the square of height.
 */
export class BmiStrategy implements MassIndexStrategy {
  readonly name = "BMI";

  /**
   * @param metrics - The person's height (m) and weight (kg).
   * @returns The BMI value.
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
 */
export class BmiPrimeStrategy implements MassIndexStrategy {
  readonly name = "BMI Prime";

  /**
   * @param upperLimit - The upper bound of the normal BMI range used as
   * the denominator. Defaults to `25.9`.
   */
  constructor(private readonly upperLimit: number = 25.9) {}

  /**
   * @param metrics - The person's height (m) and weight (kg).
   * @returns The BMI Prime value.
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
 */
export class CorpulenceStrategy implements MassIndexStrategy {
  readonly name = "Corpulence";

  /**
   * @param metrics - The person's height (m) and weight (kg).
   * @returns The Corpulence (Ponderal) Index value.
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
 */
export class MassIndexCalculator {
  /**
   * @param metrics - The person's height (m) and weight (kg), reused
   * across every strategy run through {@link MassIndexCalculator.calculate}.
   */
  constructor(private readonly metrics: BodyMetrics) {}

  /**
   * Runs the given strategy against this calculator's metrics.
   *
   * @param strategy - The mass-index formula to apply.
   * @returns The computed index value.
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
 */
export function bsi(height: number, bmi: number, waistCircumference: number): number {
  check.height(height);
  check.positive(bmi, 'bmi');
  check.circumference(waistCircumference, 'waistCircumference (m)');
  return waistCircumference / (Math.pow(bmi, 2 / 3) * Math.sqrt(height));
}

/** Inputs required to compute the {@link sbsi | Surface-based Body Shape Index}. */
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
 */
export function whtr(waistCircumference: number, height: number): number {
  check.circumference(waistCircumference, 'waistCircumference (m)');
  check.height(height);
  return waistCircumference / height;
}