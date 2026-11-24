import { create } from 'zustand'
import { earningsCalculatorDefaults, type EarningsInputs, type VehicleSide } from '../config/earningsConfig'

interface EarningsState extends EarningsInputs {
  setField: <K extends keyof EarningsInputs>(k: K, v: EarningsInputs[K]) => void
  setSide: (side: 'conventional' | 'electric', k: keyof VehicleSide, v: number) => void
  reset: () => void
}

const clone = () => ({
  ...earningsCalculatorDefaults,
  conventional: { ...earningsCalculatorDefaults.conventional },
  electric: { ...earningsCalculatorDefaults.electric },
})

export const useEarningsStore = create<EarningsState>((set) => ({
  ...clone(),
  setField: (k, v) => set({ [k]: v } as Partial<EarningsState>),
  setSide: (side, k, v) => set((s) => ({ [side]: { ...s[side], [k]: v } }) as Partial<EarningsState>),
  reset: () => set(clone()),
}))
