/**
 * Body surface area (BSA) in m² from height and weight, with ten published formulas and a guide to choosing one.
 *
 * BSA is used to scale physiological measures such as cardiac output. **Not medical advice:** never use these values to set a drug dose outside clinical protocols.
 *
 * ## Choosing a formula
 *
 * For adults use {@link MostellerStrategy} (simple) or {@link DuboisStrategy} (traditional); for children {@link HaycockStrategy}. Use the formula your protocol or reference data names, and do not mix formulas when tracking one person.
 *
 * | Formula | Man, 70 kg, 1.75 m | Child, 20 kg, 1.10 m |
 * |---|---|---|
 * | {@link BoydStrategy} | 1.85 | 0.8018 |
 * | {@link CosteffStrategy} | 1.79 | 0.7909 |
 * | {@link DuboisStrategy} | 1.85 | 0.775 |
 * | {@link FujimotoStrategy} | 1.8 | 0.758 |
 * | {@link GehanGeorgeStrategy} | 1.85 | 0.7997 |
 * | {@link HaycockStrategy} | 1.85 | 0.7832 |
 * | {@link MostellerStrategy} | 1.84 | 0.7817 |
 * | {@link SchlichStrategy} | 1.76 | 0.6148 |
 * | {@link ShuterAslaniStrategy} | 1.82 | 0.7729 |
 * | {@link TakahiraStrategy} | 1.86 | 0.7812 |
 *
 * @module
 */
import * as check from '../validation.js';
import { Gender } from "../enums.js";

/**
 * Sex, height (m) and weight (kg): the input to every surface area formula. Only {@link SchlichStrategy} uses sex.
 *
 * @example
 * const params: composition.surfaceArea.SurfaceAreaParams = { gender: Gender.Female, height: 1.65, weight: 60 };
 * new MostellerStrategy().calculate(params); // ≈ 1.66
 */
export interface SurfaceAreaParams {
  /** Biological sex, which selects the regression coefficients. */
  gender: Gender;
  /** Height in meters. */
  height: number;
  /** Body weight in kg. */
  weight: number;
}

/**
 * Common shape of the surface area formulas, so that {@link SurfaceArea} can swap between them.
 *
 * @example
 * const formula: composition.surfaceArea.SurfaceAreaEstimator = new HaycockStrategy();
 * formula.calculate({ gender: Gender.Male, height: 1.1, weight: 20 }); // ≈ 0.7832
 */
export interface SurfaceAreaEstimator {
  /**
   * Calculates body surface area.
   *
   * @param params - gender, height in meters, weight in kg
   * @returns surface area in m^2
   *
   * @example
   * const estimator = new composition.surfaceArea.MostellerStrategy();
   * estimator.calculate({ gender: Gender.Male, height: 1.75, weight: 70 }); // ≈ 1.84
   */
  calculate(params: SurfaceAreaParams): number;
}

/**
 * Body surface area by the Boyd formula, whose weight exponent shrinks as weight rises.
 *
 * ## Equation
 *
 * `0.0333 × W^(0.6157 − 0.0188·log10 W) × H^0.3`, with weight W in kg and height H in cm (pass meters).
 *
 * ## Study population
 *
 * Measurements compiled from earlier studies of children and adults (unverified).
 *
 * ## Limitations
 *
 * More elaborate than the others with no clear gain for routine use.
 *
 * ## Compared with alternatives
 *
 * Close to the DuBois result for average adults.
 *
 * ## Source
 *
 * Boyd (1935), *The Growth of the Surface Area of the Human Body*. **Unverified** against the original.
 *
 * @example
 * new BoydStrategy().calculate({ gender: Gender.Male, height: 1.75, weight: 70 }); // ≈ 1.85
 */
export class BoydStrategy implements SurfaceAreaEstimator {
  /**
   * Calculates body surface area with the Boyd formula.
   *
   * @param params - height in meters, weight in kg
   * @returns surface area in m^2
   *
   * @example
   * const strategy = new composition.surfaceArea.BoydStrategy();
   * strategy.calculate({ gender: Gender.Male, height: 1.75, weight: 70 }); // ≈ 1.85
   */
  calculate({ height, weight }: SurfaceAreaParams): number {
    check.height(height);
    check.positive(weight, 'weight (kg)');
    const heightCm = height * 100;
    return (
      0.0333 *
      Math.pow(weight, 0.6157 - 0.0188 * Math.log10(weight)) *
      Math.pow(heightCm, 0.3)
    );
  }
}

/**
 * Body surface area from weight alone (Costeff), for children whose height is unknown.
 *
 * ## Equation
 *
 * `(4W + 7) / (90 + W)`, with W in kg. Height and sex are ignored.
 *
 * ## Study population
 *
 * Children.
 *
 * ## Limitations
 *
 * Not validated for adults.
 *
 * ## Compared with alternatives
 *
 * Use {@link HaycockStrategy} when height is known.
 *
 * ## Source
 *
 * Costeff (1966), *Arch Dis Child* 41:681–683. **Unverified** against the original.
 *
 * @example
 * new CosteffStrategy().calculate({ gender: Gender.Male, height: 1.1, weight: 20 }); // ≈ 0.7909
 */
export class CosteffStrategy implements SurfaceAreaEstimator {
  /**
   * Calculates body surface area with the Costeff formula.
   *
   * @param params - weight in kg
   * @returns surface area in m^2
   *
   * @example
   * const strategy = new composition.surfaceArea.CosteffStrategy();
   * strategy.calculate({ gender: Gender.Male, height: 1.75, weight: 70 }); // ≈ 1.79
   */
  calculate({ weight }: SurfaceAreaParams): number {
    check.positive(weight, 'weight (kg)');
    return (4 * weight + 7) / (90 + weight);
  }
}

/**
 * Body surface area by DuBois and DuBois, the traditional reference formula.
 *
 * ## Equation
 *
 * `0.007184 × W^0.425 × H^0.725`, with weight W in kg and height H in cm (pass meters).
 *
 * ## Study population
 *
 * Nine people (unverified).
 *
 * ## Limitations
 *
 * A very small derivation sample.
 *
 * ## Compared with alternatives
 *
 * Performs similarly in obese and non-obese people; {@link MostellerStrategy} is easier to check by hand.
 *
 * ## Source
 *
 * DuBois and DuBois (1916), *Arch Intern Med* 17:863–871. **Unverified** against the original.
 *
 * @example
 * new DuboisStrategy().calculate({ gender: Gender.Male, height: 1.75, weight: 70 }); // ≈ 1.85
 */
export class DuboisStrategy implements SurfaceAreaEstimator {
  /**
   * Calculates body surface area with the DuBois & DuBois formula.
   *
   * @param params - height in meters, weight in kg
   * @returns surface area in m^2
   *
   * @example
   * const strategy = new composition.surfaceArea.DuboisStrategy();
   * strategy.calculate({ gender: Gender.Male, height: 1.75, weight: 70 }); // ≈ 1.85
   */
  calculate({ height, weight }: SurfaceAreaParams): number {
    check.height(height);
    check.positive(weight, 'weight (kg)');
    const heightCm = height * 100;
    return 0.007184 * Math.pow(weight, 0.425) * Math.pow(heightCm, 0.725);
  }
}

/**
 * Body surface area formula derived from Japanese subjects (Fujimoto).
 *
 * ## Equation
 *
 * `0.008883 × W^0.444 × H^0.663`, with weight W in kg and height H in cm (pass meters).
 *
 * ## Study population
 *
 * Japanese subjects.
 *
 * ## Limitations
 *
 * May not transfer to other body types.
 *
 * ## Compared with alternatives
 *
 * {@link TakahiraStrategy} is a related Japanese formula.
 *
 * ## Source
 *
 * Fujimoto et al. (1968), *Nippon Eiseigaku Zasshi* 5:443–450. **Unverified** against the original.
 *
 * @example
 * new FujimotoStrategy().calculate({ gender: Gender.Male, height: 1.75, weight: 70 }); // ≈ 1.8
 */
export class FujimotoStrategy implements SurfaceAreaEstimator {
  /**
   * Calculates body surface area with the Fujimoto formula.
   *
   * @param params - height in meters, weight in kg
   * @returns surface area in m^2
   *
   * @example
   * const strategy = new composition.surfaceArea.FujimotoStrategy();
   * strategy.calculate({ gender: Gender.Male, height: 1.75, weight: 70 }); // ≈ 1.8
   */
  calculate({ height, weight }: SurfaceAreaParams): number {
    check.height(height);
    check.positive(weight, 'weight (kg)');
    const heightCm = height * 100;
    return 0.008883 * Math.pow(weight, 0.444) * Math.pow(heightCm, 0.663);
  }
}

/**
 * Body surface area by Gehan and George, fitted to several hundred direct measurements.
 *
 * ## Equation
 *
 * `0.0235 × W^0.51456 × H^0.42246`, with weight W in kg and height H in cm (pass meters).
 *
 * ## Study population
 *
 * 401 children and adults (unverified).
 *
 * ## Limitations
 *
 * Reanalysis of older measurements.
 *
 * ## Compared with alternatives
 *
 * {@link HaycockStrategy} gives similar values.
 *
 * ## Source
 *
 * Gehan and George (1970), *Cancer Chemother Rep* 54:225–235. **Unverified** against the original.
 *
 * @example
 * new GehanGeorgeStrategy().calculate({ gender: Gender.Male, height: 1.75, weight: 70 }); // ≈ 1.85
 */
export class GehanGeorgeStrategy implements SurfaceAreaEstimator {
  /**
   * Calculates body surface area with the Gehan & George formula.
   *
   * @param params - height in meters, weight in kg
   * @returns surface area in m^2
   *
   * @example
   * const strategy = new composition.surfaceArea.GehanGeorgeStrategy();
   * strategy.calculate({ gender: Gender.Male, height: 1.75, weight: 70 }); // ≈ 1.85
   */
  calculate({ height, weight }: SurfaceAreaParams): number {
    check.height(height);
    check.positive(weight, 'weight (kg)');
    const heightCm = height * 100;
    return 0.0235 * Math.pow(weight, 0.51456) * Math.pow(heightCm, 0.42246);
  }
}

/**
 * Body surface area by Haycock, validated from infants to adults.
 *
 * ## Equation
 *
 * `0.024265 × W^0.5378 × H^0.3964`, with weight W in kg and height H in cm (pass meters).
 *
 * ## Study population
 *
 * 81 infants, children and adults (unverified).
 *
 * ## Limitations
 *
 * Small sample.
 *
 * ## Compared with alternatives
 *
 * A common choice when children are included.
 *
 * ## Source
 *
 * Haycock et al. (1978), *J Pediatr* 93:62–66. **Unverified** against the original.
 *
 * @example
 * new HaycockStrategy().calculate({ gender: Gender.Male, height: 1.75, weight: 70 }); // ≈ 1.85
 */
export class HaycockStrategy implements SurfaceAreaEstimator {
  /**
   * Calculates body surface area with the Haycock formula.
   *
   * @param params - height in meters, weight in kg
   * @returns surface area in m^2
   *
   * @example
   * const strategy = new composition.surfaceArea.HaycockStrategy();
   * strategy.calculate({ gender: Gender.Male, height: 1.75, weight: 70 }); // ≈ 1.85
   */
  calculate({ height, weight }: SurfaceAreaParams): number {
    check.height(height);
    check.positive(weight, 'weight (kg)');
    const heightCm = height * 100;
    return 0.024265 * Math.pow(weight, 0.5378) * Math.pow(heightCm, 0.3964);
  }
}

/**
 * Body surface area by the Mosteller formula, a square root that can be done on any calculator.
 *
 * ## Equation
 *
 * `√(H × W) / 60` with H in cm, which is what the code's `√(height(m) × weight) / 6` computes.
 *
 * ## Study population
 *
 * A simplification of the Gehan–George formula rather than a new sample.
 *
 * ## Limitations
 *
 * Inherits the limits of the data behind Gehan–George.
 *
 * ## Compared with alternatives
 *
 * Agrees closely with {@link DuboisStrategy} for average adults.
 *
 * ## Source
 *
 * Mosteller (1987), *N Engl J Med* 317:1098. **Unverified** against the original.
 *
 * @example
 * new MostellerStrategy().calculate({ gender: Gender.Male, height: 1.75, weight: 70 }); // ≈ 1.84
 */
export class MostellerStrategy implements SurfaceAreaEstimator {
  /**
   * Calculates body surface area with the Mosteller formula.
   *
   * @param params - height in meters, weight in kg
   * @returns surface area in m^2
   *
   * @example
   * const strategy = new composition.surfaceArea.MostellerStrategy();
   * strategy.calculate({ gender: Gender.Male, height: 1.75, weight: 70 }); // ≈ 1.84
   */
  calculate({ height, weight }: SurfaceAreaParams): number {
    check.height(height);
    check.positive(weight, 'weight (kg)');
    return Math.sqrt(weight * height) / 6;
  }
}

/**
 * Sex-specific body surface area formula from 3D body scanning (Schlich).
 *
 * ## Equation
 *
 * `men: 0.000579479 × W^0.38 × H^1.24; women: 0.000975482 × W^0.46 × H^1.08`, with weight W in kg and height H in cm (pass meters).
 *
 * ## Study population
 *
 * German adults measured by 3D scanner (unverified).
 *
 * ## Limitations
 *
 * Adults only; one national sample.
 *
 * ## Compared with alternatives
 *
 * The only formula here that uses sex.
 *
 * ## Source
 *
 * Schlich et al. (2010), *Ernährungs Umschau* 57:178–183. **Unverified** against the original.
 *
 * @example
 * new SchlichStrategy().calculate({ gender: Gender.Male, height: 1.75, weight: 70 }); // ≈ 1.76
 */
export class SchlichStrategy implements SurfaceAreaEstimator {
  /**
   * Calculates body surface area with the Schlich formula.
   *
   * @param params - gender, height in meters, weight in kg
   * @returns surface area in m^2
   *
   * @example
   * const strategy = new composition.surfaceArea.SchlichStrategy();
   * strategy.calculate({ gender: Gender.Male, height: 1.75, weight: 70 }); // ≈ 1.76
   */
  calculate({ gender, height, weight }: SurfaceAreaParams): number {
    check.gender(gender);
    check.height(height);
    check.positive(weight, 'weight (kg)');
    const heightCm = height * 100;
    if (gender === Gender.Female) {
      return 0.000975482 * Math.pow(weight, 0.46) * Math.pow(heightCm, 1.08);
    }
    return 0.000579479 * Math.pow(weight, 0.38) * Math.pow(heightCm, 1.24);
  }
}

/**
 * Body surface area by Shuter and Aslani, a refit of the DuBois form to scanned data.
 *
 * ## Equation
 *
 * `0.00949 × W^0.441 × H^0.655`, with weight W in kg and height H in cm (pass meters).
 *
 * ## Study population
 *
 * Adults measured by 3D scanning (unverified).
 *
 * ## Limitations
 *
 * Adults only.
 *
 * ## Compared with alternatives
 *
 * Reads higher than DuBois for most adults.
 *
 * ## Source
 *
 * Shuter and Aslani (2000), {@link https://doi.org/10.1007/s004210050679 | Eur J Appl Physiol 82:250–254}. **Unverified** against the original.
 *
 * @example
 * new ShuterAslaniStrategy().calculate({ gender: Gender.Male, height: 1.75, weight: 70 }); // ≈ 1.82
 */
export class ShuterAslaniStrategy implements SurfaceAreaEstimator {
  /**
   * Calculates body surface area with the Shuter & Aslani formula.
   *
   * @param params - height in meters, weight in kg
   * @returns surface area in m^2
   *
   * @example
   * const strategy = new composition.surfaceArea.ShuterAslaniStrategy();
   * strategy.calculate({ gender: Gender.Male, height: 1.75, weight: 70 }); // ≈ 1.82
   */
  calculate({ height, weight }: SurfaceAreaParams): number {
    check.height(height);
    check.positive(weight, 'weight (kg)');
    const heightCm = height * 100;
    return 0.00949 * Math.pow(weight, 0.441) * Math.pow(heightCm, 0.655);
  }
}

/**
 * Takahira body surface area formula: the DuBois exponents with a Japanese constant.
 *
 * ## Equation
 *
 * `0.007241 × W^0.425 × H^0.725`, with weight W in kg and height H in cm (pass meters).
 *
 * ## Study population
 *
 * Japanese subjects (unverified).
 *
 * ## Limitations
 *
 * May not transfer to other body types.
 *
 * ## Compared with alternatives
 *
 * About 0.8% above {@link DuboisStrategy} for any person.
 *
 * ## Source
 *
 * Takahira; cited here through Fujimoto et al. (1968), *Nippon Eiseigaku Zasshi* 5:443–450. **Unverified** against the original.
 *
 * @example
 * new TakahiraStrategy().calculate({ gender: Gender.Male, height: 1.75, weight: 70 }); // ≈ 1.86
 */
export class TakahiraStrategy implements SurfaceAreaEstimator {
  /**
   * Calculates body surface area with the Takahira formula.
   *
   * @param params - height in meters, weight in kg
   * @returns surface area in m^2
   *
   * @example
   * const strategy = new composition.surfaceArea.TakahiraStrategy();
   * strategy.calculate({ gender: Gender.Male, height: 1.75, weight: 70 }); // ≈ 1.86
   */
  calculate({ height, weight }: SurfaceAreaParams): number {
    check.height(height);
    check.positive(weight, 'weight (kg)');
    const heightCm = height * 100;
    return 0.007241 * Math.pow(weight, 0.425) * Math.pow(heightCm, 0.725);
  }
}

/**
 * Holds one person's measurements and calculates their surface area with whichever formula you give it.
 *
 * @example
 * const person = new SurfaceArea(new MostellerStrategy(), Gender.Male, 1.75, 70);
 * person.calculate(); // ≈ 1.84
 * person.setStrategy(new DuboisStrategy());
 * person.calculate(); // ≈ 1.85
 */
export class SurfaceArea {
  private strategy: SurfaceAreaEstimator;
  private params: SurfaceAreaParams;

  /**
   * @param strategy - surface area formula to apply
   * @param gender - biological sex
   * @param height - height in meters
   * @param weight - weight in kg
   *
   * @example
   * // formula, gender, height in meters, weight in kg
   * const bsa = new composition.surfaceArea.SurfaceArea(new composition.surfaceArea.DuboisStrategy(), Gender.Male, 1.75, 70);
   */
  constructor(
    strategy: SurfaceAreaEstimator,
    gender: Gender,
    height: number,
    weight: number
  ) {
    this.strategy = strategy;
    this.params = { gender, height, weight };
  }

  /**
   * Swap the algorithm used for calculation at runtime.
   *
   * @example
   * const bsa = new composition.surfaceArea.SurfaceArea(new composition.surfaceArea.DuboisStrategy(), Gender.Male, 1.75, 70);
   * bsa.setStrategy(new composition.surfaceArea.HaycockStrategy());
   * bsa.calculate(); // ≈ 1.85
   */
  setStrategy(strategy: SurfaceAreaEstimator): void {
    this.strategy = strategy;
  }

  /**
   * Calculates body surface area with the current formula.
   *
   * @returns {Number} surface area in meters^2, using the current strategy
   *
   * @example
   * const bsa = new composition.surfaceArea.SurfaceArea(new composition.surfaceArea.DuboisStrategy(), Gender.Male, 1.75, 70);
   * bsa.calculate(); // ≈ 1.85
   */
  calculate(): number {
    return this.strategy.calculate(this.params);
  }
}