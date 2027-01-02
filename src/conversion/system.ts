import * as check from '../validation.js';
interface UnitEntry {
  base: string;
  actual: string;
  multiplier: number;
}

/**
 * Converts between units of the same quantity: `new UnitConverter(value, from).to(target).val()`.
 *
 * | Quantity | Unit names |
 * |---|---|
 * | Mass | SI `g` (for example `kg`, `mg`), `ounce`/`oz`, `pound`/`lb` |
 * | Length | SI `m`, `inches`, `feet`, `yards`, `miles`, `leagues` |
 * | Time | SI `s`, `seconds`, `minutes`, `hours`, `days`, `years` |
 * | Area | `m^2`, `mm^2`, `cm^2`, `km^2`, `inches^2`, `feet^2`, `yards^2`, `acres`, `miles^2`, SI `are` |
 * | Volume | SI `L`, `m^3`, `cm^3`, `cups`, `pints`, `quarts`, `gal` |
 * | Speed | `m/s`, `kph`, `mph`, `ft/s`, `m/min` |
 * | Pace | `min/km`, `min/mile`, `s/m`, `s/100m`, `s/100yd` and others |
 * | Force, pressure | `N`, `lbf`, `dyne`; SI `Pa`, `psi`, `atm`, `torr` |
 * | Energy, power | SI `J`, `btu`, `erg`; SI `W`, `hp` |
 * | Exercise intensity | `MET`, `mL/kg/min`, `kcal/kg/hr` |
 *
 * Names are case sensitive (`mm` is millimeter, `Mm` megameter). An unknown or mismatched unit throws. Volumes and cups are US measures. Speed and pace are separate quantities and cannot be converted into each other.
 *
 * @example
 * new UnitConverter(150, 'lb').to('kg').val(); // ≈ 68.04
 * new UnitConverter(5, 'min/km').to('min/mile').val(); // ≈ 8.05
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
   * Chooses the unit to convert into; returns the converter so that `val()` can be chained.
   *
   * @param targetUnit - A unit name measuring the same quantity as the starting unit.
   * @returns This converter.
   *
   * @example
   * new UnitConverter(1, 'miles').to('km').val(); // ≈ 1.61
   */
  to(targetUnit: string): this {
    this.targetUnit = targetUnit;
    return this;
  }

  /**
   * Performs the conversion set up by the constructor and `to`.
   *
   * @returns The value in the target unit.
   * @throws {Error} If a unit is unknown or the two measure different quantities.
   *
   * @example
   * new UnitConverter(100, 'kph').to('mph').val(); // ≈ 62.14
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
   * Registers a new unit for every converter in the program.
   *
   * @param base - The base unit of its quantity, such as `'m'`.
   * @param prefixed - The new unit's name.
   * @param multiplier - How many base units make one of the new unit.
   * @param overwrite - Set `true` to replace an existing unit, which otherwise throws.
   *
   * @example
   * UnitConverter.addUnit('m', 'furlongs', 201.168, true);
   * new UnitConverter(1, 'furlongs').to('m').val(); // ≈ 201.2
   */
  static addUnit(base: string, prefixed: string, multiplier: number, overwrite = false): void {
    if (!overwrite && UnitConverter.unitTable[prefixed]) {
      throw new Error(`Unit "${prefixed}" is already registered`);
    }
    UnitConverter.unitTable[prefixed] = { base, actual: prefixed, multiplier };
  }

  /**
   * Registers a second name for a unit that already exists.
   *
   * @param existing - The registered unit.
   * @param alias - The new name, which must not be taken.
   * @throws {Error} If `existing` is unknown or `alias` is already registered.
   *
   * @example
   * if (!(() => { try { new UnitConverter(1, 'kilos').to('g').val(); return true; } catch { return false; } })()) {
   *   UnitConverter.addAlias('kg', 'kilos');
   * }
   * new UnitConverter(2, 'kilos').to('g').val(); // 2000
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
