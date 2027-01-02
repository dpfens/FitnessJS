/**
 * Age grading compares performances across ages and sexes by measuring each against a standard for that age.
 *
 * ## Reading an age grade
 *
 * Age grade (%) = `100 × age standard / your time` for races. 100% equals the standard, roughly the best expected at that age. A common reading, also used by the race profile page:
 *
 * | Age grade | Level |
 * |---|---|
 * | 90% and above | World class |
 * | 80 to 90% | National class |
 * | 70 to 80% | Regional class |
 * | 60 to 70% | Local class |
 * | below 60% | recreational |
 *
 * So a 45-year-old and a 25-year-old with the same percentage have performed equally well for their age, even though their times differ. The bands are a convention, not part of the tables.
 *
 * Note that {@link RunningAgeGrade.normalize} returns the **ratio** `your mark / standard`, not the percentage: convert with `100 / ratio` for races and `100 × ratio` for jumps and throws.
 *
 * @module
 */
import * as check from '../../validation.js';
import type { Gender } from "../../enums.js";
import type { AgeGradeEventData, AgeGradeTable } from './age-grade-table.js'
import { ageGradeTable } from './age-grade-table.js'

/**
 * Youngest age, 5, with entries in the age grading tables; {@link RunningAgeGrade} rejects younger athletes.
 *
 * Use it to bound an age input. Having the age in range does not guarantee every event has data for it.
 *
 * @example
 * MIN_AGE; // 5
 */
export const MIN_AGE = 5;
/**
 * Oldest age, 100, with entries in the age grading tables; {@link RunningAgeGrade} rejects older athletes.
 *
 * Use it to bound an age input together with {@link MIN_AGE}.
 *
 * @example
 * MAX_AGE; // 100
 */
export const MAX_AGE = 100;

/**
 * Age-grades one athlete's running, walking, hurdle, jump and throw performances.
 *
 * ## How it works
 *
 * Each event has an open-class mark (`OC`) and a factor for every age from 5 to 100. The age standard is `OC / factor`, and {@link RunningAgeGrade.normalize} returns `mark / standard`. Marks are in seconds for timed events.
 *
 * ## Events
 *
 * Event keys are strings such as `'5kmRoad'`, `'10kmRoad'`, `'Half.Mar'`, `'Marathon'`, `'1Mile'` and `'HighJump'`. Road and track versions differ (`'5kmRoad'` against `'5km'`). List them with `getAvailableEvents`.
 *
 * ## Limitations
 *
 * - Some ages have no factor for an event; `normalize` then throws a `RangeError`.
 * - **Unverified:** the table's edition is not recorded. The men's marathon mark (2:02:57) equals the 2014 world record, which suggests tables from around 2015, so current published standards may differ. Compare with {@link https://github.com/AlanLyttonJones/Age-Grade-Tables | Alan Jones' tables}.
 *
 * @example
 * const grade = new RunningAgeGrade(Gender.Male, 45);
 * const ratio = grade.normalize('5kmRoad', 1200); // ≈ 1.41
 * 100 / ratio; // ≈ 71.06
 */
export class RunningAgeGrade {
  // Imported as JSON (see extract-table.mjs) rather than embedded as a huge
  // inline literal, so the class body stays readable and the data can be
  // linted/typed independently of the code that consumes it.
  private static readonly table = ageGradeTable as unknown as AgeGradeTable;

  /** Biological sex of the athlete. */
  public readonly gender: Gender;
  /** Age of the athlete in years. */
  public readonly age: number;

  /**
   * @param gender - biological sex of the athlete
   * @param age - age in years
   *
   * @example
   * const grade = new sport.running.grading.RunningAgeGrade(Gender.Male, 45);
   */
  constructor(gender: Gender, age: number) {
    this.gender = check.gender(gender);
    this.age = check.age(age);
  }

  /**
   * Age-graded performance ratio for a given event and finish time.
   *
   * A value of 1.0 means the time exactly matches the age-graded standard
   * for this person's age and gender (derived from the event's world-class
   * mark, `OC`, adjusted by the age conversion factor). For timed events,
   * lower values are better performances; for jumps and throws, where the
   * mark is a distance or height, higher values are better.
   *
   * @param event official event key, e.g. "5km", "Marathon", "100m"
   * @param time  finish time in seconds (or the event's native unit)
   * @returns the graded ratio
   * @throws {RangeError} if the age is out of range or no conversion data
   *          exists for this age/event/gender combination
   *
   * @example
   * const grade = new sport.running.grading.RunningAgeGrade(Gender.Male, 45);
   * // event key, finish time in seconds
   * grade.normalize('Marathon', 12600); // ≈ 1.6
   */
  normalize(event: string, time: number): number {
    check.positive(time, 'time');
    if (!RunningAgeGrade.isAgeInRange(this.age)) {
      throw new RangeError(`Age grading covers ages ${MIN_AGE}-${MAX_AGE}, got ${this.age}`);
    }

    const eventData = RunningAgeGrade.getEventData(this.gender, event);
    if (!eventData) {
      throw new Error(
        `Unknown running age-grade event "${event}" for gender "${this.gender}"`
      );
    }

    // Factors are published per completed year of age.
    const conversionFactor = eventData.conversions[Math.floor(this.age) - MIN_AGE];
    if (!conversionFactor || conversionFactor <= 0) {
      // Common at the youngest/oldest ends of an event's range.
      throw new RangeError(`No age-grading data for "${event}" at age ${this.age}`);
    }

    return time / (eventData.OC / conversionFactor);
  }

  /**
   * Whether age-grading data exists at all for this age.
   *
   * @example
   * sport.running.grading.RunningAgeGrade.isAgeInRange(45); // true
   * sport.running.grading.RunningAgeGrade.isAgeInRange(3); // false
   */
  static isAgeInRange(age: number): boolean {
    return Number.isFinite(age) && age >= MIN_AGE && age <= MAX_AGE;
  }

  /**
   * All event keys available for a given gender.
   *
   * @example
   * const events = sport.running.grading.RunningAgeGrade.getAvailableEvents(Gender.Female);
   * events.slice(0, 3); // ['50Hur', '55Hur', '60Hur']
   */
  static getAvailableEvents(gender: Gender): string[] {
    return Object.keys(RunningAgeGrade.table[gender] ?? {});
  }

  /**
   * Whether a given event exists for a given gender.
   *
   * @example
   * sport.running.grading.RunningAgeGrade.hasEvent(Gender.Female, '5km'); // true
   * sport.running.grading.RunningAgeGrade.hasEvent(Gender.Female, 'parkrun'); // false
   */
  static hasEvent(gender: Gender, event: string): boolean {
    return Boolean(RunningAgeGrade.table[gender]?.[event]);
  }

  /**
   * Looks up the age-grading data for an event.
   *
   * @param gender - biological sex
   * @param event - official event key
   * @returns the event data, or `undefined` if there is none
   */
  private static getEventData(
    gender: Gender,
    event: string
  ): AgeGradeEventData | undefined {
    return RunningAgeGrade.table[gender]?.[event];
  }
}