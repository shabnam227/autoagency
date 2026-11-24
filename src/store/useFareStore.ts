import { create } from 'zustand'
import { currencies, defaultCurrency, fareCalculatorDefaults, fareFor, regionPresets, type Currency, type FareModel } from '../config/fareConfig'

interface FareState {
  pickup: string
  destination: string
  distanceKm: number
  journeysPerDay: number
  daysPerMonth: number
  presetId: string
  currency: Currency
  conventional: FareModel
  electric: FareModel
  set: (p: Partial<Omit<FareState, 'set' | 'setModel' | 'applyPreset' | 'reset'>>) => void
  setModel: (side: 'conventional' | 'electric', k: keyof FareModel, v: number) => void
  applyPreset: (id: string) => void
  reset: () => void
}

const preset0 = regionPresets.find((p) => p.id === fareCalculatorDefaults.presetId) ?? regionPresets[0]
const initial = {
  ...fareCalculatorDefaults,
  currency: preset0.currency ?? defaultCurrency,
  conventional: { ...preset0.conventional },
  electric: { ...preset0.electric },
}

export const useFareStore = create<FareState>((set) => ({
  ...initial,
  set: (p) => set(p),
  setModel: (side, k, v) => set((s) => ({ [side]: { ...s[side], [k]: v }, presetId: 'custom' }) as Partial<FareState>),
  applyPreset: (id) => {
    const p = regionPresets.find((r) => r.id === id)
    if (p) set({ presetId: id, currency: p.currency, conventional: { ...p.conventional }, electric: { ...p.electric } })
  },
  reset: () => set({ ...initial }),
}))

export function computeFares(s: Pick<FareState, 'distanceKm' | 'journeysPerDay' | 'daysPerMonth' | 'conventional' | 'electric'>) {
  const conv = fareFor(s.distanceKm, s.conventional)
  const ev = fareFor(s.distanceKm, s.electric)
  const perJourney = conv - ev
  const daily = perJourney * s.journeysPerDay
  const monthly = daily * s.daysPerMonth
  return { conv, ev, perJourney, daily, monthly, annual: monthly * 12, pct: conv > 0 ? (perJourney / conv) * 100 : 0 }
}

export const formatMoney = (v: number, c: Currency, decimals = 0) =>
  `${v < 0 ? '−' : ''}${c.symbol}${Math.abs(v).toLocaleString(c.locale, { minimumFractionDigits: decimals, maximumFractionDigits: decimals })}`

export { currencies }
