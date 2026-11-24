/**
 * Procedural placeholder characters (driver + passengers).
 * Every character shares one Mixamo-style bone rig; looks only change proportions, colours,
 * hair and accessories. Replace with rigged GLB characters for production (see README).
 */
export type HairStyle = 'short' | 'long' | 'bun' | 'ponytail' | 'cap' | 'grey'
export type Outfit = 'shirt' | 'kurta' | 'jacket' | 'polo' | 'uniform'
export type Accessory = 'none' | 'backpack' | 'laptopBag' | 'shopping' | 'cane' | 'tote'

export interface CharacterLook {
  id: string
  label: string
  skin: string
  top: string
  accent: string
  bottom: string
  shoe: string
  hair: string
  hairStyle: HairStyle
  outfit: Outfit
  /** overall scale (1 = 1.75 m adult) */
  height: number
  /** width scale for torso/limbs */
  build: number
  accessory: Accessory
  glasses?: boolean
  /** upper-back curvature for older characters (radians) */
  hunch?: number
}

const L = (l: CharacterLook) => l

export const looks = {
  driver: L({ id: 'driver', label: 'Driver', skin: '#b07a55', top: '#22394a', accent: '#00E890', bottom: '#1f242c', shoe: '#101215', hair: '#17120e', hairStyle: 'short', outfit: 'uniform', height: 1, build: 1, accessory: 'none' }),
  commuterA: L({ id: 'commuterA', label: 'Office commuter', skin: '#c08d68', top: '#dfe6ee', accent: '#2c4a7a', bottom: '#2b3040', shoe: '#2a1c14', hair: '#1a1410', hairStyle: 'short', outfit: 'shirt', height: 1.0, build: 1, accessory: 'laptopBag', glasses: true }),
  commuterB: L({ id: 'commuterB', label: 'Office commuter', skin: '#a8714f', top: '#7a2d4a', accent: '#e3b04b', bottom: '#e9e2d6', shoe: '#5a3a2a', hair: '#120d0a', hairStyle: 'ponytail', outfit: 'kurta', height: 0.95, build: 0.9, accessory: 'tote' }),
  studentA: L({ id: 'studentA', label: 'College student', skin: '#b5835e', top: '#e56b2f', accent: '#ffffff', bottom: '#3c4f6b', shoe: '#eeeeee', hair: '#15100c', hairStyle: 'short', outfit: 'polo', height: 0.98, build: 0.92, accessory: 'backpack' }),
  studentB: L({ id: 'studentB', label: 'College student', skin: '#c9966f', top: '#2f8f83', accent: '#f2d16b', bottom: '#2a2f3a', shoe: '#d7d7d7', hair: '#1b130e', hairStyle: 'long', outfit: 'kurta', height: 0.94, build: 0.88, accessory: 'backpack' }),
  parent: L({ id: 'parent', label: 'Parent', skin: '#9e6a48', top: '#3e6e4e', accent: '#f0c75e', bottom: '#d9cdb8', shoe: '#3b2a20', hair: '#140f0b', hairStyle: 'bun', outfit: 'kurta', height: 0.95, build: 0.95, accessory: 'tote' }),
  child: L({ id: 'child', label: 'Child', skin: '#b07c58', top: '#f2b134', accent: '#2f6fb5', bottom: '#2f6fb5', shoe: '#e9e9e9', hair: '#16110d', hairStyle: 'short', outfit: 'polo', height: 0.68, build: 0.82, accessory: 'backpack' }),
  shopper: L({ id: 'shopper', label: 'Shopper', skin: '#c48f69', top: '#5b4b8a', accent: '#f3e4c8', bottom: '#20242c', shoe: '#2a2a2a', hair: '#2a1a12', hairStyle: 'long', outfit: 'jacket', height: 0.96, build: 0.92, accessory: 'shopping' }),
  shopper2: L({ id: 'shopper2', label: 'Shopper', skin: '#a77450', top: '#b8463a', accent: '#f4f4f4', bottom: '#33384a', shoe: '#1c1c1c', hair: '#120c08', hairStyle: 'cap', outfit: 'polo', height: 1.0, build: 1.02, accessory: 'shopping' }),
  elderly: L({ id: 'elderly', label: 'Senior passenger', skin: '#b58565', top: '#e8e1cf', accent: '#8a6a3c', bottom: '#5a5446', shoe: '#3a2a1e', hair: '#d9d9d6', hairStyle: 'grey', outfit: 'kurta', height: 0.93, build: 0.95, accessory: 'cane', glasses: true, hunch: 0.22 }),
  traveller: L({ id: 'traveller', label: 'Traveller', skin: '#c18b63', top: '#2f4858', accent: '#d9a441', bottom: '#4a4031', shoe: '#2b2018', hair: '#18110c', hairStyle: 'short', outfit: 'jacket', height: 1.02, build: 1.04, accessory: 'backpack' }),
  conventionalDriver: L({ id: 'conventionalDriver', label: 'Driver', skin: '#a06e4c', top: '#7f7356', accent: '#c9b98a', bottom: '#2a2a2a', shoe: '#151515', hair: '#100c09', hairStyle: 'short', outfit: 'shirt', height: 1, build: 1.02, accessory: 'none' }),
} satisfies Record<string, CharacterLook>

export type LookId = keyof typeof looks

/** Passengers used in the main story (pickup → journey → drop-off). */
export const storyPassengers: LookId[] = ['commuterB', 'commuterA']
/** Afternoon riders in the day-in-the-life scene. */
export const dayPassengers: { office: LookId[]; shopping: LookId[] } = { office: ['commuterA', 'studentB'], shopping: ['shopper', 'shopper2'] }
