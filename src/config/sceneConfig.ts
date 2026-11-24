/**
 * Scene registry. `length` is the scroll length of each cinematic section in viewport heights.
 * Sections marked `flow: true` have content-driven height (e.g. the calculators) and are measured at runtime.
 * The master timeline is rebuilt from measured section positions, so changing lengths here is safe.
 * In-scene timing lives in the matching builder under src/animations/ (fractions 0–1 of the scene).
 */
export interface SceneDef {
  id: string
  index: string
  title: string
  length: number
  flow?: boolean
}

export const scenes: SceneDef[] = [
  { id: 'hero', index: '01', title: 'Reveal', length: 2 },
  { id: 'assembly', index: '02', title: 'Assembly', length: 5 },
  { id: 'technology', index: '03', title: 'Technology', length: 3.2 },
  { id: 'interior', index: '04', title: 'Interior', length: 2.6 },
  { id: 'driver', index: '05', title: 'Driver', length: 2.8 },
  { id: 'driving', index: '06', title: 'Drive', length: 2.6 },
  { id: 'pickup', index: '07', title: 'Pickup', length: 4.4 },
  { id: 'journey', index: '08', title: 'Journey', length: 4.4 },
  { id: 'fare', index: '09', title: 'Fare', length: 3.4 },
  { id: 'dropoff', index: '10', title: 'Drop-off', length: 3.8 },
  { id: 'usecases', index: '11', title: 'Use cases', length: 3 },
  { id: 'earnings', index: '12', title: 'Earnings', length: 3 },
  { id: 'dayinlife', index: '13', title: 'A day', length: 5.2 },
  { id: 'charging', index: '14', title: 'Charging', length: 2.8 },
  { id: 'customize', index: '15', title: 'Customize', length: 2.4 },
  { id: 'performance', index: '16', title: 'Performance', length: 1, flow: true },
  { id: 'savings', index: '17', title: 'Calculators', length: 1, flow: true },
  { id: 'network', index: '18', title: 'Smart city', length: 3.4 },
  { id: 'sustainability', index: '19', title: 'Sustainability', length: 2.6 },
  { id: 'final', index: '20', title: 'Finale', length: 2.6 },
]

export type SceneId = (typeof scenes)[number]['id']
