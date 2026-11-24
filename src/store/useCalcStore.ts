import { create } from 'zustand'
import { calculatorDefaults } from '../config/calculatorConfig'

type Inputs = Omit<typeof calculatorDefaults, 'currency'>
interface CalcState extends Inputs {
  baseline: 'petrol' | 'cng'
  setField: (k: keyof Inputs, v: number) => void
  setBaseline: (b: 'petrol' | 'cng') => void
  reset: () => void
}

const { currency: _c, ...defaults } = calculatorDefaults
void _c

export const useCalcStore = create<CalcState>((set) => ({
  ...defaults,
  baseline: 'cng',
  setField: (k, v) => set({ [k]: v } as Partial<CalcState>),
  setBaseline: (baseline) => set({ baseline }),
  reset: () => set({ ...defaults }),
}))

export function computeCosts(s: Inputs) {
  const perKm = {
    petrol: s.petrolPrice / Math.max(0.1, s.petrolMileage),
    cng: s.cngPrice / Math.max(0.1, s.cngMileage),
    ev: (s.evConsumption / 1000) * s.electricityPrice,
  }
  const daily = { petrol: perKm.petrol * s.dailyKm, cng: perKm.cng * s.dailyKm, ev: perKm.ev * s.dailyKm }
  const monthly = { petrol: daily.petrol * s.workingDays, cng: daily.cng * s.workingDays, ev: daily.ev * s.workingDays }
  const annual = { petrol: monthly.petrol * 12, cng: monthly.cng * 12, ev: monthly.ev * 12 }
  return { perKm, daily, monthly, annual }
}
