/**
 * Passenger use-case scenarios (scene 11). Selecting a scenario swaps the 3D passengers and pickup
 * landmark and updates the distance, demonstration fare and benefits.
 * Benefits describe general characteristics of electric three-wheelers or design intent; vehicle-specific
 * claims must be confirmed against verified specifications before launch.
 */
import type { LookId } from './characterConfig'

export type LandmarkType = 'residential' | 'office' | 'metro' | 'college' | 'mall' | 'clinic' | 'market'

export interface Scenario {
  id: string
  label: string
  short: string
  passengers: LookId[]
  pickup: { label: string; landmark: LandmarkType }
  destination: { label: string; landmark: LandmarkType }
  distanceKm: number
  benefits: string[]
}

export const scenarios: Scenario[] = [
  {
    id: 'office',
    label: 'Office commuters',
    short: 'Daily commute',
    passengers: ['commuterA', 'commuterB'],
    pickup: { label: 'Residential gate', landmark: 'residential' },
    destination: { label: 'Business district', landmark: 'office' },
    distanceKm: 6,
    benefits: ['Smooth, quiet electric drive with no engine vibration', 'Weather canopy for monsoon and summer sun', 'Predictable, metered fares (illustrative)'],
  },
  {
    id: 'college',
    label: 'College students',
    short: 'Campus run',
    passengers: ['studentA', 'studentB'],
    pickup: { label: 'Metro station', landmark: 'metro' },
    destination: { label: 'College campus', landmark: 'college' },
    distanceKm: 3,
    benefits: ['Shared rides keep per-person cost low', 'Room for bags on the rear bench', 'Frequent short trips between transit and campus'],
  },
  {
    id: 'family',
    label: 'Families',
    short: 'Family outing',
    passengers: ['parent', 'child', 'traveller'],
    pickup: { label: 'Apartment complex', landmark: 'residential' },
    destination: { label: 'Neighbourhood market', landmark: 'market' },
    distanceKm: 4,
    benefits: ['Bench seating for up to three passengers (subject to local rules)', 'Gentle electric acceleration', 'Covered cabin with grab handles'],
  },
  {
    id: 'shopping',
    label: 'Shopping trips',
    short: 'Shopping run',
    passengers: ['shopper', 'shopper2'],
    pickup: { label: 'Shopping centre', landmark: 'mall' },
    destination: { label: 'Home', landmark: 'residential' },
    distanceKm: 3.5,
    benefits: ['Storage space behind the bench for bags', 'Door-to-door convenience', 'Lower running cost per km than fuel autos (estimate)'],
  },
  {
    id: 'elderly',
    label: 'Senior passengers',
    short: 'Clinic visit',
    passengers: ['elderly'],
    pickup: { label: 'Home', landmark: 'residential' },
    destination: { label: 'Community health centre', landmark: 'clinic' },
    distanceKm: 2.5,
    benefits: ['Smooth starts and stops from the electric motor', 'Grab handles to help with entry and exit', 'Step height to be confirmed with final specifications'],
  },
  {
    id: 'firstlast',
    label: 'First & last mile',
    short: 'Metro connector',
    passengers: ['traveller'],
    pickup: { label: 'Metro station', landmark: 'metro' },
    destination: { label: 'Office park', landmark: 'office' },
    distanceKm: 1.8,
    benefits: ['Connects homes and offices to public transport', 'Quick, short hops where buses do not reach', 'Zero tailpipe emissions on crowded streets'],
  },
  {
    id: 'short',
    label: 'Short urban journeys',
    short: 'Quick hop',
    passengers: ['studentB'],
    pickup: { label: 'Local market', landmark: 'market' },
    destination: { label: 'Residential lane', landmark: 'residential' },
    distanceKm: 1.2,
    benefits: ['Nimble three-wheeler for narrow streets', 'Quiet operation in residential lanes', 'Minimum fare applies on very short trips (illustrative)'],
  },
]
