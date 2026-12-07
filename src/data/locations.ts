export type LocationId = 'bathhouse' | 'blacksmith' | 'jewelry' | 'pottery' | 'residence' | 'courtyard' | 'river'
export type Vec3 = [number, number, number]

export interface CameraView {
  position: Vec3
  target: Vec3
}

export interface LocationDetail {
  id: string
  /** Callout anchor, relative to the location origin. */
  anchor: Vec3
  view: CameraView
}

export interface LocationDef {
  id: LocationId
  /** 1-based number shown on markers. */
  number: number
  /** World position of the module's origin (ground centre). */
  position: [x: number, z: number]
  /** Footprint size used for hit areas, selection rings, the minimap and scatter exclusion. */
  footprint: [w: number, d: number]
  /** Marker height above the origin. */
  markerHeight: number
  /** Short glyph for the navigator. */
  glyph: string
  view: CameraView
  details: LocationDetail[]
}

/**
 * Camera position on a sphere around `target`.
 * azimuth: degrees from +Z toward +X; elevation: degrees above the horizon.
 */
export function orbitView(target: Vec3, distance: number, azimuth: number, elevation: number): CameraView {
  const a = (azimuth * Math.PI) / 180
  const e = (elevation * Math.PI) / 180
  return {
    target,
    position: [target[0] + Math.sin(a) * Math.cos(e) * distance, target[1] + Math.sin(e) * distance, target[2] + Math.cos(a) * Math.cos(e) * distance],
  }
}

function at(origin: [number, number], local: Vec3): Vec3 {
  return [origin[0] + local[0], local[1], origin[1] + local[2]]
}

function detail(origin: [number, number], id: string, anchor: Vec3, distance: number, azimuth: number, elevation: number): LocationDetail {
  return { id, anchor, view: orbitView(at(origin, anchor), distance, azimuth, elevation) }
}

const P = {
  bathhouse: [15, -16] as [number, number],
  blacksmith: [-25, -16.5] as [number, number],
  jewelry: [-11, -17] as [number, number],
  pottery: [-26, 9.5] as [number, number],
  residence: [-11, 9.5] as [number, number],
  courtyard: [9, 10] as [number, number],
  river: [33, -4] as [number, number],
}

export const LOCATIONS: LocationDef[] = [
  {
    id: 'bathhouse',
    number: 1,
    position: P.bathhouse,
    footprint: [15.5, 13.5],
    markerHeight: 8.4,
    glyph: '◠',
    view: orbitView(at(P.bathhouse, [0, 1.6, 0.5]), 24, 24, 34),
    details: [
      detail(P.bathhouse, 'domes', [-3.3, 5.4, -3.2], 11, 15, 30),
      detail(P.bathhouse, 'vents', [3.9, 4.6, -3.6], 7.5, 35, 48),
      detail(P.bathhouse, 'chimney', [-0.2, 7, -5.8], 12, -20, 22),
      detail(P.bathhouse, 'portal', [-4, 2.2, 3.7], 8, 10, 14),
      detail(P.bathhouse, 'cutaway', [3.9, 1.6, -3], 8, 8, 18),
      detail(P.bathhouse, 'pool', [3.5, 0.4, 2.3], 7, 30, 40),
    ],
  },
  {
    id: 'blacksmith',
    number: 2,
    position: P.blacksmith,
    footprint: [9, 7],
    markerHeight: 5.6,
    glyph: '⚒',
    view: orbitView(at(P.blacksmith, [0.4, 1.0, -0.4]), 12.5, 16, 32),
    details: [
      detail(P.blacksmith, 'forge', [1.4, 1.1, -2.1], 6, 8, 18),
      detail(P.blacksmith, 'anvil', [0.6, 0.9, 0.2], 4.5, 30, 28),
      detail(P.blacksmith, 'tools', [-1.2, 1.6, -2.7], 5.5, -10, 12),
    ],
  },
  {
    id: 'jewelry',
    number: 3,
    position: P.jewelry,
    footprint: [8, 7],
    markerHeight: 5.4,
    glyph: '✦',
    view: orbitView(at(P.jewelry, [0.3, 1.0, 0.4]), 12, 20, 36),
    details: [
      detail(P.jewelry, 'bench', [0.6, 1, 2.2], 4.5, 20, 30),
      detail(P.jewelry, 'awning', [0.6, 2.5, 2.4], 7, -15, 18),
    ],
  },
  {
    id: 'pottery',
    number: 4,
    position: P.pottery,
    footprint: [9.5, 7.5],
    markerHeight: 5.6,
    glyph: '⚱',
    view: orbitView(at(P.pottery, [0.3, 1.0, -0.2]), 13, 18, 34),
    details: [
      detail(P.pottery, 'kiln', [2.5, 1.2, -1.2], 6, 25, 20),
      detail(P.pottery, 'wheel', [-0.4, 0.7, 0.6], 4.5, 5, 30),
      detail(P.pottery, 'shelves', [-2.6, 1.4, -2.2], 5.5, -15, 16),
    ],
  },
  {
    id: 'residence',
    number: 5,
    position: P.residence,
    footprint: [8.5, 8],
    markerHeight: 5.6,
    glyph: '⌂',
    view: orbitView(at(P.residence, [0, 1.4, 0.6]), 13, 22, 24),
    details: [
      detail(P.residence, 'door', [-0.8, 1.1, 3.1], 5, 10, 12),
      detail(P.residence, 'roof', [0.5, 3.2, 0], 8, 35, 45),
    ],
  },
  {
    id: 'courtyard',
    number: 6,
    position: P.courtyard,
    footprint: [14, 12.5],
    markerHeight: 6.4,
    glyph: '▣',
    view: orbitView(at(P.courtyard, [0, 1, 0]), 20, 12, 42),
    details: [
      detail(P.courtyard, 'gate', [-1.5, 1.5, 6], 8, 0, 14),
      detail(P.courtyard, 'canopy', [-3.6, 2.4, -2.8], 8, 20, 40),
      detail(P.courtyard, 'oven', [-4.6, 0.8, 2.6], 5, 40, 34),
    ],
  },
  {
    id: 'river',
    number: 7,
    position: P.river,
    footprint: [11, 16],
    markerHeight: 4,
    glyph: '≈',
    view: orbitView(at(P.river, [1, 0, 0]), 20, 60, 26),
    details: [
      detail(P.river, 'landing', [-1.3, 0.3, 1.5], 7, 50, 26),
      detail(P.river, 'reeds', [-4.8, 0.8, 7.5], 7, 25, 22),
    ],
  },
]

export const LOCATION_BY_ID = Object.fromEntries(LOCATIONS.map((l) => [l.id, l])) as Record<LocationId, LocationDef>

/** Whole-settlement overview. */
export const HOME_VIEW: CameraView = orbitView([-1, 0, 1], 100, 14, 42)

export function detailWorldPosition(loc: LocationDef, d: LocationDetail): Vec3 {
  return at(loc.position, d.anchor)
}
