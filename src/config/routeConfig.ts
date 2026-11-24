/**
 * City layout used by the story scenes and the smart-city network.
 * Units: metres. The main avenue runs along +Z at x = 0; vehicles drive on the left (x > 0).
 */
export const city = {
  roadHalf: 6,
  /** sidewalk top height */
  kerbHeight: 0.15,
  sidewalkWidth: 4.4,
  /** cross streets (intersections) along the main avenue */
  crossZ: [70, 160, 250, 345, 440],
  zMin: -60,
  zMax: 520,
}

/** Driving lane and kerb-side stopping position (vehicle centre x). */
export const LANE_X = 2.4
export const KERB_X = 4.95

/** Story stops along the main avenue (vehicle centre z when stopped). */
export const stops = {
  pickup: 118,
  signal: 148, // stop line before the 160 m intersection
  dropoff: 372,
  usecase: 404,
  dayStart: 22,
}

/** Smart-city network (scene 18): avenues parallel to the main road and labelled districts. */
export const network = {
  avenuesX: [-180, -90, 0, 90, 180],
  streetsZ: [-40, 70, 160, 250, 345, 440, 540],
  extentX: 240,
  districts: [
    { id: 'residential', label: 'Residential', x: -135, z: 110, kind: 'residential' },
    { id: 'office', label: 'Office district', x: 45, z: 300, kind: 'office' },
    { id: 'shopping', label: 'Shopping centre', x: 135, z: 120, kind: 'mall' },
    { id: 'station', label: 'Metro / railway', x: -45, z: 395, kind: 'station' },
    { id: 'campus', label: 'Campus', x: 135, z: 395, kind: 'college' },
    { id: 'old-town', label: 'Old town market', x: -135, z: 300, kind: 'market' },
  ],
  /** charging hubs (x, z) */
  hubs: [
    [12, 326],
    [-102, 160],
    [102, 250],
    [-90, 455],
    [90, 30],
  ] as [number, number][],
  autos: 36,
}
