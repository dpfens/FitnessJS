import * as check from '../validation.js';
interface UnitEntry {
  base: string;
  actual: string;
  multiplier: number;
}

/**
 * Converts values between units that share a base unit.
 *
 * @example
 * ```ts
 * new UnitConverter(5, 'miles').to('km').val();
 * ```
 */
export class UnitConverter {
  private static unitTable: Record<string, UnitEntry> = {};

  private value: number;
  private currentUnit: string;
  private targetUnit!: string;

  /**
   * @param value - quantity to convert
   * @param unit - unit the quantity is expressed in
   *
   * @example
   * const distance = new conversion.UnitConverter(5, 'km');
   */
  constructor(value: number, unit: string) {
    this.value = value;
    this.currentUnit = unit;
  }

  /**
   * Sets the unit to convert to.
   *
   * @param targetUnit - registered unit name
   * @returns this converter, for chaining
   *
   * @example
   * new conversion.UnitConverter(5, 'km').to('m').val(); // 5000
   */
  to(targetUnit: string): this {
    this.targetUnit = targetUnit;
    return this;
  }

  /**
   * Performs the conversion.
   *
   * @returns the value in the target unit
   * @throws {Error} if a unit is unknown or the two units have different bases
   *
   * @example
   * new conversion.UnitConverter(2500, 'g').to('kg').val(); // ≈ 2.5
   */
  val(): number {
    const target = UnitConverter.unitTable[this.targetUnit];
    const current = UnitConverter.unitTable[this.currentUnit];

    if (!target || !current) {
      throw new Error(`Unknown unit: ${!current ? this.currentUnit : this.targetUnit}`);
    }

    if (target.base !== current.base) {
      throw new Error(`Conversion not possible: ${this.currentUnit} -> ${this.targetUnit}`);
    }

    check.finite(this.value, 'value');
    // convert current -> base -> target
    return this.value * (current.multiplier / target.multiplier);
  }

  /**
   * Registers a unit for all converters.
   *
   * @param base - base unit it converts through
   * @param prefixed - name of the unit being registered
   * @param multiplier - number of base units in one of this unit
   * @param overwrite - whether to replace an existing registration
   * @throws {Error} if the unit exists and `overwrite` is false
   *
   * @example
   * // one "lap" is 400 m
   * conversion.UnitConverter.addUnit('m', 'lap', 400);
   * new conversion.UnitConverter(12.5, 'lap').to('km').val(); // 5
   */
  static addUnit(base: string, prefixed: string, multiplier: number, overwrite = false): void {
    if (!overwrite && UnitConverter.unitTable[prefixed]) {
      throw new Error(`Unit "${prefixed}" is already registered`);
    }
    UnitConverter.unitTable[prefixed] = { base, actual: prefixed, multiplier };
  }

  /**
   * Registers another name for an existing unit.
   *
   * @param existing - unit already registered
   * @param alias - new name for it
   * @throws {Error} if `existing` is unknown or `alias` is taken
   *
   * @example
   * conversion.UnitConverter.addAlias('km', 'klick');
   * new conversion.UnitConverter(10, 'klick').to('m').val(); // 10000
   */
  static addAlias(existing: string, alias: string): void {
    const entry = UnitConverter.unitTable[existing];
    if (!entry) {
      throw new Error(`Cannot alias unknown unit "${existing}"`);
    }
    UnitConverter.addUnit(entry.base, alias, entry.multiplier);
  }
}

// ---- SI base units with prefixes ----
const siPrefixes: string[] = ['Y', 'Z', 'E', 'P', 'T', 'G', 'M', 'k', 'h', 'da', '', 'd', 'c', 'm', 'u', 'n', 'p', 'f', 'a', 'z', 'y'];
const siFactors: number[] = [24, 21, 18, 15, 12, 9, 6, 3, 2, 1, 0, -1, -2, -3, -6, -9, -12, -15, -18, -21, -24];
const siUnits: string[] = ['g', 'b', 'm', 's', 'A', 'cd', 'mol', 'K', 'Pa', 'J', 'W', 'N'];

for (const base of siUnits) {
  for (let i = 0; i < siPrefixes.length; i++) {
    UnitConverter.addUnit(base, siPrefixes[i] + base, Math.pow(10, siFactors[i]));
  }
}

// ---- Prefixed litres (base = m^3) and ares (base = m^2) ----
for (let i = 0; i < siPrefixes.length; i++) {
  UnitConverter.addUnit('m^3', siPrefixes[i] + 'L', Math.pow(10, siFactors[i] - 3));
  UnitConverter.addUnit('m^2', siPrefixes[i] + 'are', Math.pow(10, siFactors[i] + 2));
}

// ---- Mass: English units (base = g) ----
UnitConverter.addUnit('g', 'ounce', 28.3495231);
UnitConverter.addAlias('ounce', 'oz');
UnitConverter.addUnit('g', 'pound', 453.59237);
UnitConverter.addAlias('pound', 'lb');

// ---- Time (base = s) ----
UnitConverter.addUnit('s', 'seconds', 1);
UnitConverter.addUnit('s', 'minutes', 60);
UnitConverter.addUnit('s', 'hours', 3600);
UnitConverter.addUnit('s', 'days', 86400);
UnitConverter.addUnit('s', 'years', 3.154e7);

// ---- Distance (base = m) ----
UnitConverter.addUnit('m', 'inches', 0.0254);
UnitConverter.addUnit('m', 'feet', 0.3048);
UnitConverter.addUnit('m', 'miles', 1609.344);
UnitConverter.addUnit('m', 'leagues', 5556);
UnitConverter.addUnit('m', 'yards', 0.9144);

// ---- Area (base = m^2) ----
UnitConverter.addUnit('m^2', 'm^2', 1);
UnitConverter.addUnit('m^2', 'mm^2', 1e-6);
UnitConverter.addUnit('m^2', 'cm^2', 1e-4);
UnitConverter.addUnit('m^2', 'km^2', 1e6);
UnitConverter.addUnit('m^2', 'inches^2', 0.00064516);
UnitConverter.addUnit('m^2', 'feet^2', 0.0929);
UnitConverter.addUnit('m^2', 'miles^2', 2.59e6);
UnitConverter.addUnit('m^2', 'leagues^2', 3.087e7);
UnitConverter.addUnit('m^2', 'yards^2', 0.83612736);
UnitConverter.addUnit('m^2', 'acres', 4046.86);

// ---- Volume (base = m^3) ----
UnitConverter.addUnit('m^3', 'mm^3', 1e-9);
UnitConverter.addUnit('m^3', 'cm^3', 1e-6);
UnitConverter.addUnit('m^3', 'm^3', 1);
UnitConverter.addUnit('m^3', 'km^3', 1e9);
UnitConverter.addUnit('m^3', 'inches^3', 1.63871e-5);
UnitConverter.addUnit('m^3', 'cups', 0.000236588);
UnitConverter.addUnit('m^3', 'pints', 0.000473176);
UnitConverter.addUnit('m^3', 'quarts', 0.000946353);
UnitConverter.addUnit('m^3', 'gal', 0.00378541);
UnitConverter.addUnit('m^3', 'feet^3', 0.0283168);
UnitConverter.addUnit('m^3', 'yards^3', 0.764555);

// ---- Speed (base = m/s) ----
UnitConverter.addUnit('m/s', 'cm/s', 0.01);
UnitConverter.addUnit('m/s', 'm/s', 1);
UnitConverter.addUnit('m/s', 'kps', 1000);
UnitConverter.addUnit('m/s', 'm/min', 0.0166667);
UnitConverter.addUnit('m/s', 'cm/h', 2.77778e-6);
UnitConverter.addUnit('m/s', 'm/h', 0.000277778);
UnitConverter.addUnit('m/s', 'kph', 0.277778);
UnitConverter.addUnit('m/s', 'mph', 0.44704);
UnitConverter.addUnit('m/s', 'ft/s', 0.3048);

// ---- Acceleration (base = m/s^2) ----
UnitConverter.addUnit('m/s^2', 'cm/s^2', 0.01);
UnitConverter.addUnit('m/s^2', 'm/s^2', 1);
UnitConverter.addUnit('m/s^2', 'km/s^2', 1000);
UnitConverter.addUnit('m/s^2', 'in/s^2', 0.0254);
UnitConverter.addUnit('m/s^2', 'ft/s^2', 0.3048);
UnitConverter.addUnit('m/s^2', 'mi/s^2', 1609.344);

// ---- Force (base = N) ----
UnitConverter.addUnit('N', 'lbf', 4.44822);
UnitConverter.addUnit('N', 'dyne', 1e-5);

// ---- Pressure (base = Pa) ----
UnitConverter.addUnit('Pa', 'torr', 133.322);
UnitConverter.addUnit('Pa', 'atm', 101325);
UnitConverter.addUnit('Pa', 'psi', 6894.76);
UnitConverter.addAlias('psi', 'lbf/in^2');
UnitConverter.addUnit('Pa', 'lbf/ft^2', 47.8803);
UnitConverter.addUnit('Pa', 'kgf/m^2', 9.807);

// ---- Energy (base = J) ----
UnitConverter.addUnit('J', 'btu', 1055.06);
UnitConverter.addUnit('J', 'ft-lbf', 1.35582);
UnitConverter.addUnit('J', 'erg', 1e-7);
UnitConverter.addUnit('J', 'hp-h', 2684519.5377);

// ---- Power (base = W) ----
UnitConverter.addUnit('W', 'hp', 745.7);
UnitConverter.addUnit('W', 'ft-lbf/s', 1.35582);

// ---- METs ----
UnitConverter.addUnit('MET', 'MET', 1);
UnitConverter.addUnit('MET', 'mL/kg/min', 1 / 3.5);
UnitConverter.addAlias('MET', 'kcal/kg/hr');

// ---- Pace (base = min/mile) ----
// Each multiplier is the number of min/mile in one of the target unit.
const METERS_PER_MILE = 1609.344;
UnitConverter.addUnit('min/mile', 'min/mile', 1);
UnitConverter.addUnit('min/mile', 'min/km', METERS_PER_MILE / 1000);
UnitConverter.addUnit('min/mile', 'hour/km', (60 * METERS_PER_MILE) / 1000);
UnitConverter.addUnit('min/mile', 's/m', METERS_PER_MILE / 60);
UnitConverter.addUnit('min/mile', 'min/m', METERS_PER_MILE);
UnitConverter.addUnit('min/mile', 's/100m', METERS_PER_MILE / 6000);
UnitConverter.addUnit('min/mile', 's/ft', 5280 / 60);
UnitConverter.addUnit('min/mile', 'min/ft', 5280);
UnitConverter.addUnit('min/mile', 's/yd', 1760 / 60);
UnitConverter.addUnit('min/mile', 's/100yd', 1760 / 6000);
