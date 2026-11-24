/**
 * DRIVER EARNINGS ASSUMPTIONS — ILLUSTRATIVE ONLY.
 * Every number is an editable example. Nothing here is a guaranteed income or profit figure.
 */

/** The cinematic example shown in scene 12 (energy costs only). */
export const earningsExample = {
  workingDays: 26,
  conventional: { gross: 1200, energy: 350, energyLabel: 'Fuel' },
  electric: { gross: 1200, energy: 100, energyLabel: 'Charging' },
  note: 'Illustrative example covering energy costs only. It excludes maintenance, insurance, financing/EMI, taxes, permits and other operating expenses. Not a guarantee of earnings or profit.',
}

export function exampleDiff() {
  const c = earningsExample.conventional.gross - earningsExample.conventional.energy
  const e = earningsExample.electric.gross - earningsExample.electric.energy
  return { conventionalNet: c, electricNet: e, daily: e - c, monthly: (e - c) * earningsExample.workingDays }
}

export interface VehicleSide {
  ridesPerDay: number
  avgFare: number
  maintenancePerMonth: number
  insurancePerMonth: number
  emiPerMonth: number
  otherPerMonth: number
}

export const earningsCalculatorDefaults = {
  dailyKm: 120,
  workingDays: 26,
  fuelType: 'cng' as 'cng' | 'petrol',
  petrolPrice: 105, // per litre
  petrolMileage: 30, // km per litre
  cngPrice: 85, // per kg
  cngMileage: 29, // km per kg
  electricityPrice: 13, // per kWh (public charging example)
  evConsumption: 64, // Wh per km (placeholder — see vehicleConfig)
  conventional: { ridesPerDay: 20, avgFare: 60, maintenancePerMonth: 1500, insurancePerMonth: 600, emiPerMonth: 0, otherPerMonth: 500 } as VehicleSide,
  electric: { ridesPerDay: 20, avgFare: 60, maintenancePerMonth: 800, insurancePerMonth: 700, emiPerMonth: 0, otherPerMonth: 500 } as VehicleSide,
}

export type EarningsInputs = typeof earningsCalculatorDefaults

export function computeEarnings(s: EarningsInputs) {
  const fuelPerKm = s.fuelType === 'cng' ? s.cngPrice / Math.max(0.1, s.cngMileage) : s.petrolPrice / Math.max(0.1, s.petrolMileage)
  const evPerKm = (s.evConsumption / 1000) * s.electricityPrice
  const side = (v: VehicleSide, perKm: number) => {
    const gross = v.ridesPerDay * v.avgFare
    const energy = perKm * s.dailyKm
    const fixedMonthly = v.maintenancePerMonth + v.insurancePerMonth + v.emiPerMonth + v.otherPerMonth
    const fixedDaily = fixedMonthly / Math.max(1, s.workingDays)
    const netDaily = gross - energy - fixedDaily
    return {
      gross,
      energy,
      fixedMonthly,
      fixedDaily,
      afterEnergyDaily: gross - energy,
      netDaily,
      netMonthly: netDaily * s.workingDays,
      netAnnual: netDaily * s.workingDays * 12,
    }
  }
  const conventional = side(s.conventional, fuelPerKm)
  const electric = side(s.electric, evPerKm)
  return {
    fuelPerKm,
    evPerKm,
    conventional,
    electric,
    diffDaily: electric.netDaily - conventional.netDaily,
    diffMonthly: electric.netMonthly - conventional.netMonthly,
    diffAnnual: electric.netAnnual - conventional.netAnnual,
  }
}

/** Day-in-the-life example (scene 13). Derived figures are computed, not hard-coded. */
export const dayInLife = {
  journeys: 14,
  passengers: 22,
  distanceKm: 118,
  fareCollected: 1260,
  evConsumptionWhKm: 64,
  electricityPrice: 13,
  note: 'Example day for illustration. Real journeys, fares and earnings vary by city, demand, pricing and driving style.',
}

export function dayInLifeTotals() {
  const energyKwh = (dayInLife.distanceKm * dayInLife.evConsumptionWhKm) / 1000
  const chargingCost = energyKwh * dayInLife.electricityPrice
  return { ...dayInLife, energyKwh, chargingCost, earningsAfterCharging: dayInLife.fareCollected - chargingCost }
}
