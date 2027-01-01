import { percentVO2Max } from "../../conversion/swain.js";
import * as check from "../../validation.js";
import { velocityAtVO2 } from "./jackdaniels.js";

/*
calculate velocity at VO2Max
vO2Max in mL/(kg•min)
returns speed in km/h
*/
export function vVo2Max(vO2Max: number): number {
  return check.positive(vO2Max, 'vO2Max') / 3.5;
}

/*
  Running speed whose oxygen cost matches a percentage of maximum heart rate:
  %HRmax -> %VO2max (Swain) -> velocity (Daniels-Gilbert VO2 equation).

  @param {Number} percentHR in decimal form, above 0.372
  @param {Number} vO2Max in mL/(kg•min)
  @returns {Number} speed in km/h
*/
export function hrSpeed(percentHR: number, vO2Max: number): number {
  check.positive(vO2Max, 'vO2Max');
  const vO2MaxPercent = percentVO2Max(percentHR);
  check.positive(vO2MaxPercent, '%VO2max implied by percentHR');
  // meters/minute to km/h
  return (velocityAtVO2(vO2MaxPercent * vO2Max) * 60) / 1000;
}

/*
  @param {Number} percentHR in decimal form
  @param {Number} vO2Max in mL/(kg•min)
  @returns {Number} pace in min/km
*/
export function hrPace(percentHR: number, vO2Max: number): number {
  const kph = hrSpeed(percentHR, vO2Max);
  // convert kph to min/km
  return 60 / kph;
}
