/**
 * PASSENGER FARE ASSUMPTIONS — ILLUSTRATIVE ONLY.
 * These are demonstration numbers, not actual or guaranteed pricing. Fares are set by operators and
 * local regulation. Lower running costs CAN enable lower fares; they do not guarantee them.
 */
export interface Currency {
  symbol: string
  code: string
  locale: string
}

export const currencies: Currency[] = [
  { symbol: '₹', code: 'INR', locale: 'en-IN' },
  { symbol: 'Rs', code: 'PKR', locale: 'en-PK' },
  { symbol: '৳', code: 'BDT', locale: 'en-BD' },
  { symbol: '$', code: 'USD', locale: 'en-US' },
  { symbol: '€', code: 'EUR', locale: 'en-IE' },
]

export const defaultCurrency = currencies[0]

export interface FareModel {
  base: number
  perKm: number
  /** km included in the base fare */
  includedKm: number
  minimum: number
}

/** fare = max(minimum, base + max(0, km − includedKm) × perKm) */
export function fareFor(km: number, m: FareModel) {
  return Math.max(m.minimum, m.base + Math.max(0, km - m.includedKm) * m.perKm)
}

export interface RegionPreset {
  id: string
  label: string
  currency: Currency
  conventional: FareModel
  electric: FareModel
}

/**
 * Example presets. The first one produces the illustrative 5 km example used in the 3D fare scene
 * (conventional ₹100 vs electric ₹70). Replace with real operator tariffs where known.
 */
export const regionPresets: RegionPreset[] = [
  {
    id: 'example-metro',
    label: 'Example preset A (illustrative)',
    currency: currencies[0],
    conventional: { base: 30, perKm: 14, includedKm: 0, minimum: 30 },
    electric: { base: 25, perKm: 9, includedKm: 0, minimum: 25 },
  },
  {
    id: 'example-city',
    label: 'Example preset B (illustrative)',
    currency: currencies[0],
    conventional: { base: 25, perKm: 12, includedKm: 1.5, minimum: 25 },
    electric: { base: 25, perKm: 9, includedKm: 1.5, minimum: 25 },
  },
]

/** The cinematic fare comparison (scene 09). */
export const fareDemo = {
  distanceKm: 5,
  /** illustrative trip time shown on the drop-off payment screen */
  tripDurationMin: 18,
  preset: regionPresets[0],
  note: 'Illustrative fares for demonstration only — not actual or guaranteed pricing. Actual fares are set by operators and local regulation.',
  explainer:
    'An electric auto can cost less to run per kilometre. Where operators pass part of that saving on, everyday rides can become more affordable. Whether fares are lower depends on operator pricing.',
}

/** Defaults for the interactive passenger fare calculator. */
export const fareCalculatorDefaults = {
  pickup: 'Home',
  destination: 'Office',
  distanceKm: 5,
  journeysPerDay: 2,
  daysPerMonth: 24,
  presetId: regionPresets[0].id,
}
