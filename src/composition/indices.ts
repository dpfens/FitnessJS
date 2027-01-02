/**
 * BMI, waist-to-height ratio, body adiposity and body shape indices, and how to choose between them.
 *
 * These are screening measures. **Not medical advice:** none of them diagnoses obesity or disease on its own.
 *
 * ## Choosing an index
 *
 * | Question | Use | Measurements |
 * |---|---|---|
 * | Standard weight-for-height screening | {@link BmiStrategy} | height, weight |
 * | BMI as a fraction of the overweight limit | {@link BmiPrimeStrategy} | height, weight |
 * | Very tall or short people | {@link CorpulenceStrategy} | height, weight |
 * | Is fat carried around the middle? | {@link whtr} or {@link whr} | waist and height, or waist and hip |
 * | Body fat percentage without scales | {@link bai} | hip, height |
 * | Waist size independent of BMI | {@link bsi} | waist, height, BMI |
 * | Shape using surface area and trunk length | {@link sbsi} | waist, vertical trunk, surface area, height |
 *
 * For a measured body fat estimate use {@link composition.density}, {@link composition.fat} or {@link composition.mass}. Circumferences and heights are in meters unless a function says any unit works.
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
 * Height in meters and body mass in kilograms: the input shared by the BMI family.
 *
 * @example
 * const metrics: composition.indices.BodyMetrics = { height: 1.75, weight: 70 };
 * new BmiStrategy().calculate(metrics); // ≈ 22.86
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
 * Common shape of the height-and-weight indices ({@link BmiStrategy}, {@link BmiPrimeStrategy}, {@link CorpulenceStrategy}), so callers can pick one at run time.
 *
 * Their results are on different scales, so do not compare values across strategies.
 *
 * @example
 * const indices: composition.indices.MassIndexStrategy[] = [new BmiStrategy(), new CorpulenceStrategy()];
 * const results = indices.map((i) => i.name);
 * results.length; // 2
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
 * Body mass index: weight divided by height squared, the usual adult screening measure for under- and overweight.
 *
 * ## Equation
 *
 * `BMI = weight (kg) / height (m)²`
 *
 * ## Reading the result
 *
 * | BMI (kg/m²) | Adult category |
 * |---|---|
 * | under 18.5 | underweight |
 * | 18.5 to under 25 | healthy weight |
 * | 25 to under 30 | overweight |
 * | 30 and over | obesity |
 *
 * ## Limitations
 *
 * - Does not distinguish muscle from fat, so muscular people read high.
 * - Children and teenagers need age- and sex-specific percentiles instead.
 * - Some populations, including many Asian groups, have risk at lower values.
 *
 * ## Compared with alternatives
 *
 * {@link whtr} says more about abdominal fat. {@link CorpulenceStrategy} scales better with height.
 *
 * ## Source
 *
 * Quetelet's index; categories from the {@link https://www.cdc.gov/bmi/adult-calculator/bmi-categories.html | CDC} (page not re-checked).
 *
 * @example
 * new BmiStrategy().calculate({ height: 1.75, weight: 70 }); // ≈ 22.86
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
   * strategy.calculate({ height: 1.75, weight: 70 }); // ≈ 22.86
   */
  calculate({ height, weight }: BodyMetrics): number {
    check.height(height);
    check.positive(weight, 'weight (kg)');
    return weight / (height * height);
  }
}

/**
 * BMI Prime: BMI divided by an upper limit of normal, so 1.0 marks the boundary.
 *
 * The limit is 25 by default, the top of the healthy BMI range. Pass another to the constructor, for example 23 for populations that use a lower cut-off.
 *
 * ## Equation
 *
 * `BMI Prime = BMI / upperLimit`
 *
 * ## Reading the result
 *
 * With the default limit: under 0.74 underweight, 0.74 to under 1.00 healthy, 1.00 and over overweight.
 *
 * ## Limitations
 *
 * All of {@link BmiStrategy}'s: it is BMI on another scale.
 *
 * ## Source
 *
 * Gadzik (2006), *Connecticut Medicine* 70(2):81–88, {@link https://pubmed.ncbi.nlm.nih.gov/16768059/ | PMID 16768059}. **Unverified** against the paper.
 *
 * @example
 * const metrics = { height: 1.75, weight: 70 };
 * new BmiPrimeStrategy().calculate(metrics); // ≈ 0.9143
 * new BmiPrimeStrategy(23).calculate(metrics); // ≈ 0.9938
 */
export class BmiPrimeStrategy implements MassIndexStrategy {
  readonly name = "BMI Prime";

  /**
   * @param upperLimit - The upper bound of the normal BMI range used as
   * the denominator. Defaults to `25`.
   *
   * @example
   * // use 23 as the upper limit of the normal range instead of 25
   * const strategy = new composition.indices.BmiPrimeStrategy(23);
   * strategy.calculate({ height: 1.75, weight: 70 }); // ≈ 0.9938
   */
  constructor(private readonly upperLimit: number = 25) {}

  /**
   * Calculates BMI Prime: BMI divided by the upper limit of the normal range.
   *
   * @param metrics - The person's height (m) and weight (kg).
   * @returns The BMI Prime value.
   *
   * @example
   * const strategy = new composition.indices.BmiPrimeStrategy();
   * strategy.calculate({ height: 1.75, weight: 70 }); // ≈ 0.9143
   */
  calculate(metrics: BodyMetrics): number {
    return new BmiStrategy().calculate(metrics) / this.upperLimit;
  }
}

/**
 * Corpulence (Ponderal or Rohrer) index: weight divided by height cubed, which depends less on height than BMI.
 *
 * ## Equation
 *
 * `CI = weight (kg) / height (m)³`, in kg/m³.
 *
 * ## Limitations
 *
 * - BMI's cut-offs do not apply; this library supplies none.
 * - Still cannot separate muscle from fat.
 *
 * ## Compared with alternatives
 *
 * Because mass grows faster than height squared, {@link BmiStrategy} tends to overstate adiposity in tall people and understate it in short people.
 *
 * ## Source
 *
 * Rohrer's index; discussed in Babar (2015), *Clin J Sport Med* 25(2):183. **Unverified.**
 *
 * @example
 * new CorpulenceStrategy().calculate({ height: 1.75, weight: 70 }); // ≈ 13.06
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
   * strategy.calculate({ height: 1.75, weight: 70 }); // ≈ 13.06
   */
  calculate({ height, weight }: BodyMetrics): number {
    check.height(height);
    check.positive(weight, 'weight (kg)');
    return weight / Math.pow(height, 3);
  }
}

/**
 * Holds one person's height and weight and applies any {@link MassIndexStrategy} to them.
 *
 * @example
 * const person = new MassIndexCalculator({ height: 1.75, weight: 70 });
 * person.calculate(new BmiStrategy()); // ≈ 22.86
 * person.calculate(new CorpulenceStrategy()); // ≈ 13.06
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
 * Body Adiposity Index: estimated body fat percentage from hip circumference and height, without scales.
 *
 * ## Equation
 *
 * `BAI = hip / (height × √height) − 18`, with hip circumference in **cm** and height in m. Pass both in meters; the function applies the factor of 100.
 *
 * ## Study population
 *
 * Developed in Mexican American adults and checked in African American adults (unverified).
 *
 * ## Limitations
 *
 * - Returns a percentage (25 means 25%), not a decimal.
 * - Later studies found it no better than BMI in several groups (unverified).
 * - Adults only.
 *
 * ## Source
 *
 * Bergman et al. (2011), "A better index of body adiposity", *Obesity* 19:1083–1089. **Unverified** against the paper.
 *
 * @param height - Height in meters.
 * @param hipCircumference - Hip circumference in meters.
 * @returns Estimated body fat percentage.
 *
 * @example
 * bai(1.75, 1.0); // ≈ 25.2
 */
export function bai(height: number, hipCircumference: number): number {
  check.height(height);
  check.circumference(hipCircumference, 'hipCircumference (m)');
  const denominator = height * Math.sqrt(height);
  return (hipCircumference * 100) / denominator - 18;
}

/**
 * A Body Shape Index: waist circumference adjusted for BMI and height, to flag abdominal obesity independently of size.
 *
 * ## Equation
 *
 * `BSI = waist / (BMI^(2/3) × √height)`, waist and height in meters.
 *
 * ## Study population
 *
 * US adults in the NHANES 1999–2004 survey, followed for mortality (unverified).
 *
 * ## Limitations
 *
 * The raw value is small (about 0.08) and is usually turned into a z-score against reference tables by age and sex, which this library does not include.
 *
 * ## Source
 *
 * Krakauer and Krakauer (2012), {@link https://doi.org/10.1371/journal.pone.0039504 | PLoS ONE 7:e39504}. **Unverified** against the paper.
 *
 * @param height - Height in meters.
 * @param bmi - Body mass index in kg/m².
 * @param waistCircumference - Waist circumference in meters.
 * @returns The index.
 *
 * @example
 * bsi(1.75, 22.86, 0.8); // ≈ 0.0751
 */
export function bsi(height: number, bmi: number, waistCircumference: number): number {
  check.height(height);
  check.positive(bmi, 'bmi');
  check.circumference(waistCircumference, 'waistCircumference (m)');
  return waistCircumference / (Math.pow(bmi, 2 / 3) * Math.sqrt(height));
}

/**
 * Inputs for {@link sbsi}: height, waist and vertical trunk circumference in meters and body surface area in m².
 *
 * Surface area can come from {@link composition.surfaceArea}.
 *
 * @example
 * const params: composition.indices.SbsiParams = {
 *   height: 1.75, bsa: 1.85, verticalTrunkCircumference: 1.6, waistCircumference: 0.8,
 * };
 * sbsi(params); // ≈ 0.3467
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
 * Surface-based Body Shape Index, which relates waist size to body surface area and vertical trunk circumference.
 *
 * ## Equation
 *
 * `SBSI = height^(7/4) × waist^(5/6) / (BSA × VTC)`, evaluated with height in m, waist and vertical trunk circumference (VTC) in cm, and BSA in m². Pass circumferences in meters.
 *
 * ## Study population
 *
 * US adults in NHANES (unverified).
 *
 * ## Limitations
 *
 * Needs a vertical trunk circumference, which is rarely measured; values are meaningful only against published reference distributions.
 *
 * ## Source
 *
 * Rahman and Adjeroh (2015), {@link https://doi.org/10.1371/journal.pone.0144639 | PLoS ONE 10(12):e0144639}. **Unverified** against the paper.
 *
 * @param params - See {@link SbsiParams}.
 * @returns The index.
 *
 * @example
 * sbsi({ height: 1.75, bsa: 1.85, verticalTrunkCircumference: 1.6, waistCircumference: 0.8 }); // ≈ 0.3467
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
 * Waist-to-hip ratio, a measure of whether fat is carried around the abdomen or the hips.
 *
 * `WHR = waist / hip`, in any length unit as long as both match. The WHO treats above **0.90** (men) or **0.85** (women) as abdominal obesity. Measurement sites change the result, so measure the same way each time.
 *
 * See the {@link http://apps.who.int/iris/bitstream/10665/44583/1/9789241501491_eng.pdf | WHO expert consultation (2008)}; thresholds not re-checked.
 *
 * @param waistCircumference - Waist circumference.
 * @param hipCircumference - Hip circumference, same unit.
 * @returns The ratio.
 *
 * @example
 * whr(0.8, 1.0); // 0.8
 */
export function whr(waistCircumference: number, hipCircumference: number): number {
  check.circumference(waistCircumference, 'waistCircumference (m)');
  check.circumference(hipCircumference, 'hipCircumference (m)');
  return waistCircumference / hipCircumference;
}

/**
 * Waist-to-height ratio, a simple screen for abdominal fat that needs only a tape measure.
 *
 * `WHtR = waist / height`, in any unit as long as both match. A common rule is to keep it under **0.5** ("waist less than half your height"). It is applied to adults of either sex.
 *
 * Source for the comparison with BMI: Lee et al. (2008), {@link https://doi.org/10.1016/j.jclinepi.2007.08.012 | J Clin Epidemiol 61:646–653}. The 0.5 rule is **unverified** here.
 *
 * @param waistCircumference - Waist circumference.
 * @param height - Height, same unit.
 * @returns The ratio.
 *
 * @example
 * whtr(0.8, 1.75); // ≈ 0.4571
 */
export function whtr(waistCircumference: number, height: number): number {
  check.circumference(waistCircumference, 'waistCircumference (m)');
  check.height(height);
  return waistCircumference / height;
}