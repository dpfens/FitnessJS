/**
 * Total energy expenditure (TEE) for children and adults, by physical activity level.
 *
 * @module
 */
import * as check from '../../validation.js';
import { Gender, PAL } from "../../enums.js";

/**
 * Input parameters for a TEE prediction.
 */
export interface TEEPredictParams {
    /** Age in years */
    age: number;
    /** Weight in kilograms */
    weight: number;
    /** Height in meters */
    height: number;
}
 
/**
 * Base class for estimating Total Energy Expenditure (TEE).
 *
 * Subclasses implement {@link TEEEstimator.predict} using coefficients
 * drawn from a specific research paper or population (e.g. children,
 * adults). The base class also provides {@link TEEEstimator.fromActivity},
 * which is population-independent.
 *
 * @class TEEEstimator
 */
export abstract class TEEEstimator {
    /** Gender used to select the coefficient set for prediction */
    public gender: Gender;
    /** Physical Activity Level used to select the coefficient set for prediction */
    public pal: PAL;
 
    /**
     * @param gender Gender used to select the correct coefficient set
     * @param pal Physical Activity Level used to select the correct coefficient set
     */
    constructor(gender: Gender, pal: PAL) {
        this.gender = check.gender(gender);
        this.pal = check.pal(pal);
    }
 
    /**
     * Predicts TEE based on age, weight, and height.
     *
     * Must be implemented by a subclass with a specific coefficient set.
     *
     * @param params Age, weight, and height to predict from
     * @returns Estimated TEE in kcal/day
     * @throws Error if not implemented in derived class
     *
     * @example
     * const tee = new cardiovascular.energy.tee.AdultTEE(Gender.Female, PAL.Sedentary);
     * tee.predict({ age: 45, weight: 65, height: 1.68 }); // ≈ 1871.1 (kcal/day)
     */
    abstract predict(params: TEEPredictParams): number;
 
    /**
     * estimates energy expenditure from a single bout of physical activity.
     *
     * When to use: To estimate energy expenditure for a specific activity based on its MET value
     *
     * @param weight Weight in kg
     * @param mets Metabolic Equivalent of Task (MET) value for the activity
     * @returns Energy expenditure in kcal/minute
     *
     * @example
     * const teeEstimator = new cardiovascular.energy.tee.AdultTEE(Gender.Male, PAL.Active);
     * const energyExpenditure = teeEstimator.fromActivity(75, 6);
     * console.log(energyExpenditure);
     *
     *
     * @see Humphrey (2006), ACSM's Health & Fitness Journal 10(2):40-41.
     */
    fromActivity(weight: number, mets: number): number {
        check.positive(weight, 'weight (kg)');
        check.positive(mets, 'mets');
        return (mets * 3.5 * weight) / 200;
    }
}
 
/**
 * Coefficients for a single gender/PAL combination, following the form:
 *
 * `TEE = base - ageCoef * age + palFactor * (weightCoef * weight + heightCoef * height)`
 */
interface TEECoefficients {
    /** Constant term (kcal/day) */
    base: number;
    /** Coefficient applied to age (years) */
    ageCoef: number;
    /** Physical activity multiplier applied to the weight/height term */
    palFactor: number;
    /** Coefficient applied to weight (kg) */
    weightCoef: number;
    /** Coefficient applied to height (m) */
    heightCoef: number;
}
 
/**
 * ChildTEE coefficients by gender and PAL.
 *
 * Source: Institute of Medicine (2005), Dietary Reference Intakes for Energy,
 * Estimated Energy Requirement equations for ages 3-18. The published child
 * equations also add a 20 or 25 kcal/day growth allowance, which is not
 * included here.
 *
 * To update a formula, edit the relevant row here rather than touching
 * {@link ChildTEE.predict}.
 */
const CHILD_TEE_COEFFICIENTS: Record<Gender, Record<PAL, TEECoefficients>> = {
    [Gender.Male]: {
        [PAL.Sedentary]:  { base: 88.5,  ageCoef: 61.9, palFactor: 1.00, weightCoef: 26.7, heightCoef: 903 },
        [PAL.Low]:        { base: 88.5,  ageCoef: 61.9, palFactor: 1.13, weightCoef: 26.7, heightCoef: 903 },
        [PAL.Active]:     { base: 88.5,  ageCoef: 61.9, palFactor: 1.26, weightCoef: 26.7, heightCoef: 903 },
        [PAL.VeryActive]: { base: 88.5,  ageCoef: 61.9, palFactor: 1.42, weightCoef: 26.7, heightCoef: 903 },
    },
    [Gender.Female]: {
        [PAL.Sedentary]:  { base: 135.3, ageCoef: 30.8, palFactor: 1.00, weightCoef: 10, heightCoef: 934 },
        [PAL.Low]:        { base: 135.3, ageCoef: 30.8, palFactor: 1.16, weightCoef: 10, heightCoef: 934 },
        [PAL.Active]:     { base: 135.3, ageCoef: 30.8, palFactor: 1.31, weightCoef: 10, heightCoef: 934 },
        [PAL.VeryActive]: { base: 135.3, ageCoef: 30.8, palFactor: 1.56, weightCoef: 10, heightCoef: 934 },
    },
};
 
/**
 * Estimates Total Energy Expenditure (TEE) for children and adolescents.
 *
 * @class ChildTEE
 * @extends TEEEstimator
 *
 * @remarks
 * Ages 3 to 18. Age in years, weight in kg, height in meters; result in kcal/day. The published 20 or 25 kcal/day growth allowance is not included.
 * @see Institute of Medicine (2005), Dietary Reference Intakes for Energy.
 *
 * @example
 * const tee = new cardiovascular.energy.tee.ChildTEE(Gender.Female, PAL.Low);
 * tee.predict({ age: 10, weight: 32, height: 1.38 }); // ≈ 1693.6 (kcal/day)
 */
export class ChildTEE extends TEEEstimator {
    /**
     * Predicts TEE for children based on gender, physical activity level,
     * age, weight, and height, using the `CHILD_TEE_COEFFICIENTS`
     * table.
     *
     * When to use: For estimating total energy expenditure in children and adolescents, taking into account their growth and development
     *
     * @param params Age (years), weight (kg), and height (m) to predict from
     * @returns Estimated TEE in kcal/day
     * @throws Error if no coefficients are defined for this gender/PAL combination
     *
     * @example
     * const childTEEEstimator = new cardiovascular.energy.tee.ChildTEE(Gender.Male, PAL.Active);
     * const tee = childTEEEstimator.predict({ age: 8, weight: 35, height: 1.40 });
     * console.log(tee); // Outputs the estimated TEE
     *
     */
    predict({ age, weight, height }: TEEPredictParams): number {
        check.age(age);
        check.positive(weight, 'weight (kg)');
        check.height(height);
        const coeffs = CHILD_TEE_COEFFICIENTS[this.gender]?.[this.pal];
        if (!coeffs) {
            throw new Error(
                `No ChildTEE coefficients defined for gender=${this.gender}, pal=${this.pal}`
            );
        }
        const { base, ageCoef, palFactor, weightCoef, heightCoef } = coeffs;
        return base - ageCoef * age + palFactor * (weightCoef * weight + heightCoef * height);
    }
}
 
/**
 * AdultTEE coefficients by gender and PAL.
 *
 * Source: Institute of Medicine (2005), Dietary Reference Intakes for Energy,
 * Estimated Energy Requirement equations for adults 19 years and older.
 *
 * To update a formula, edit the relevant row here rather than touching
 * {@link AdultTEE.predict}.
 */
const ADULT_TEE_COEFFICIENTS: Record<Gender, Record<PAL, TEECoefficients>> = {
    [Gender.Male]: {
        [PAL.Sedentary]:  { base: 662, ageCoef: 9.53, palFactor: 1.00, weightCoef: 15.91, heightCoef: 539.6 },
        [PAL.Low]:        { base: 662, ageCoef: 9.53, palFactor: 1.11, weightCoef: 15.91, heightCoef: 539.6 },
        [PAL.Active]:     { base: 662, ageCoef: 9.53, palFactor: 1.25, weightCoef: 15.91, heightCoef: 539.6 },
        [PAL.VeryActive]: { base: 662, ageCoef: 9.53, palFactor: 1.48, weightCoef: 15.91, heightCoef: 539.6 },
    },
    [Gender.Female]: {
        [PAL.Sedentary]:  { base: 354, ageCoef: 6.91, palFactor: 1.00, weightCoef: 9.36, heightCoef: 726 },
        [PAL.Low]:        { base: 354, ageCoef: 6.91, palFactor: 1.12, weightCoef: 9.36, heightCoef: 726 },
        [PAL.Active]:     { base: 354, ageCoef: 6.91, palFactor: 1.27, weightCoef: 9.36, heightCoef: 726 },
        [PAL.VeryActive]: { base: 354, ageCoef: 6.91, palFactor: 1.45, weightCoef: 9.36, heightCoef: 726 },
    },
};
 
/**
 * Estimates Total Energy Expenditure (TEE) for adults (19+ years).
 *
 * @class AdultTEE
 * @extends TEEEstimator
 *
 * @remarks
 * Ages 19 and older. Age in years, weight in kg, height in meters; result in kcal/day.
 * @see Institute of Medicine (2005), Dietary Reference Intakes for Energy.
 *
 * @example
 * const tee = new cardiovascular.energy.tee.AdultTEE(Gender.Male, PAL.Active);
 * tee.predict({ age: 30, weight: 70, height: 1.75 }); // ≈ 2948.6 (kcal/day)
 */
export class AdultTEE extends TEEEstimator {
    /**
     * Predicts TEE for adults based on gender, physical activity level,
     * age, weight, and height, using the `ADULT_TEE_COEFFICIENTS`
     * table.
     *
     * When to use: For estimating total energy expenditure in adults (19+ years)
     *
     * @param params Age (years), weight (kg), and height (m) to predict from
     * @returns Estimated TEE in kcal/day
     * @throws Error if no coefficients are defined for this gender/PAL combination
     *
     * @example
     * const adultTEEEstimator = new cardiovascular.energy.tee.AdultTEE(Gender.Female, PAL.Low);
     * const tee = adultTEEEstimator.predict({ age: 34, weight: 65, height: 1.68 });
     * console.log(tee); // Outputs the estimated TEE
     *
     */
    predict({ age, weight, height }: TEEPredictParams): number {
        check.age(age);
        check.positive(weight, 'weight (kg)');
        check.height(height);
        const coeffs = ADULT_TEE_COEFFICIENTS[this.gender]?.[this.pal];
        if (!coeffs) {
            throw new Error(
                `No AdultTEE coefficients defined for gender=${this.gender}, pal=${this.pal}`
            );
        }
        const { base, ageCoef, palFactor, weightCoef, heightCoef } = coeffs;
        return base - ageCoef * age + palFactor * (weightCoef * weight + heightCoef * height);
    }
}