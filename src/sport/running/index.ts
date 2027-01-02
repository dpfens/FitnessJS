/**
 * Running tools: VDOT training paces, age grading, heart-rate-based pace and heat adjustment.
 *
 * **Not medical advice.** Build up training gradually and get medical clearance if you have a health condition.
 *
 * | You want | Use |
 * |---|---|
 * | Training paces from a race result | {@link sport.running.jackDaniels} |
 * | To compare results across ages and sexes | {@link sport.running.grading} |
 * | A pace matching a heart rate | {@link sport.running.pace} |
 * | To allow for a hot race day | {@link sport.running.adjustment} |
 * | Race predictions | {@link models.aerobic} |
 *
 * ## Terms used here and in the race profile
 *
 * - **VO2max:** the most oxygen you can use per minute per kg of body weight (mL/kg/min).
 * - **VDOT:** Daniels' score from a race result. It is on the VO2max scale but reflects both fitness and running economy.
 * - **Training zones:** *easy* (E) for most running, *marathon* (M) pace, *threshold* (T), a "comfortably hard" effort, and *interval* (I), near VO2max.
 * - **Age grade:** your time compared with a standard for your age and sex, as a percentage. See {@link sport.running.grading}.
 *
 * @module
 */
export * as adjustment from './adjustment.js'
export * as grading from './grading.js'
export * as jackDaniels from './jackdaniels.js'
export * as pace from './pace.js'