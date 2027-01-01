# Changelog

## Unreleased

### Breaking changes

- `willoughbyWeight` returns kilograms instead of pounds, and
  `willoughbyWaist` returns meters instead of inches.

## 4.0.0 (unreleased)

### Breaking changes

- **Heights and circumferences are in meters everywhere.**
  - `HB`, `RevisedHB`, `MSJ`: height was cm.
  - `Mass` and the `Ffm*` estimators: height was cm.
  - `bai`, `bsi`, `sbsi`, `whr`, `whtr`: circumferences were cm.
  - `universalStature` and the femur stature estimators: inputs and results were cm.
- **Every VO2max method returns mL/kg/min.** `astrandStep` returned L/min and
  `foxErgometry` returned mL/min.
- **Invalid input throws** `TypeError` or `RangeError` instead of returning `0`,
  `NaN` or a negative number. This includes `height_from_*`, `Riegel`,
  `Cameron`, `RunningAgeGrade.normalize` and `Compare.siffPower` for women.
- `Brzycki` accepts at most 36 reps; `Landers` and `McGlothin` at most 37.
- `Cameron` no longer has a `distance()` method; it only ever returned `0`.

### Fixed (results change)

- Jack Daniels training paces were far too slow. They now use Daniels'
  %VO2max ranges and the Daniels-Gilbert oxygen cost equation.
- `hrPace` and `hrSpeed` use the same oxygen cost equation.
- Female fat-free mass for obese adults could be negative (`0.1466` should be
  `0.01466`).
- `Jump.harman` peak power: the constant is `-1822`, not `+1822`.
- `cooper`, `georgeTreadmill` and `kline` (which takes body weight in pounds
  internally) gave wrong VO2max values.
- `BoydStrategy` uses a base-10 logarithm.
- `whtr` was 100 times too large.
- `Compare.sinclair` uses the 2025-2028 coefficients.
- `estimateMETs`, `estimateKg` and `estimateHours` now agree with `toKCal`.
- `UnitConverter` supports newtons, seconds with prefixes, square meters and
  prefixed liters.
- Removed 19 duplicated METs entries.

### Added

- `fitnessjs/mets` entry point, with `activities` and `search`.
- `jackDaniels.velocityAtVO2`.
