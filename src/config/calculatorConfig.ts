/**
 * Savings calculator & emissions assumptions. All values are editable defaults, not guarantees.
 * Emission factors are typical published combustion values — verify for your market before launch.
 */
export const calculatorDefaults = {
  currency: '₹',
  dailyKm: 120,
  workingDays: 26,
  petrolPrice: 105, // per litre
  petrolMileage: 30, // km per litre (conventional petrol auto)
  cngPrice: 85, // per kg
  cngMileage: 32, // km per kg (conventional CNG auto)
  electricityPrice: 8, // per kWh
  evConsumption: 64, // Wh per km (placeholder; see vehicleConfig.specs.efficiency)
  priceDifference: 0, // optional EV purchase premium
}

export const emissionFactors = {
  petrolKgCo2PerLitre: 2.31,
  cngKgCo2PerKg: 2.75,
  /** grid intensity — region-specific, used ONLY for the lifecycle/indirect comparison */
  gridKgCo2PerKwh: 0.71,
  sources: 'Typical combustion factors (petrol ≈ 2.31 kg CO₂/L, natural gas ≈ 2.75 kg CO₂/kg) and an editable grid intensity. Replace with documented local figures before publication.',
}
