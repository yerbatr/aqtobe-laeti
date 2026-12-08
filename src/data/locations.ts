import { terrainHeight } from '../utils/terrain'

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
  /** World position of the location's compound centre (ground). */
  position: [x: number, z: number]
  /** Offset from `position` to the origin the module's geometry is authored around. */
  inner: [x: number, z: number]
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

/** Module origin inside its compound (the models are authored around this point). */
const INNER: Record<LocationId, [number, number]> = {
  bathhouse: [1.6, 1.5],
  blacksmith: [1.5, -3.2],
  jewelry: [1, -3.1],
  pottery: [-0.6, -3],
  residence: [-2.35, -2],
  courtyard: [2, 0],
  river: [0, 0],
}

function at(id: LocationId, origin: [number, number], local: Vec3): Vec3 {
  const [ix, iz] = INNER[id]
  return [origin[0] + ix + local[0], local[1], origin[1] + iz + local[2]]
}

function detailOf(id: LocationId) {
  const origin = P[id]
  return (detailId: string, anchor: Vec3, distance: number, azimuth: number, elevation: number): LocationDetail => ({
    id: detailId,
    anchor,
    view: orbitView(at(id, origin, anchor), distance, azimuth, elevation),
  })
}

/** Compound centres (see data/layout.ts) and the river landing. */
const P: Record<LocationId, [number, number]> = {
  bathhouse: [15.6, -10.1],
  blacksmith: [-19, -12.4],
  jewelry: [-2.5, -12.3],
  pottery: [-22, 3],
  residence: [-5.85, 15.2],
  courtyard: [14.85, 15.2],
  river: [26.8, -2.3],
}

const view = (id: LocationId, local: Vec3, distance: number, azimuth: number, elevation: number) =>
  orbitView(at(id, P[id], local), distance, azimuth, elevation)

const bath = detailOf('bathhouse')
const smith = detailOf('blacksmith')
const jewel = detailOf('jewelry')
const pots = detailOf('pottery')
const home = detailOf('residence')
const yard = detailOf('courtyard')
const river = detailOf('river')

export const LOCATIONS: LocationDef[] = [
  {
    id: 'bathhouse',
    number: 1,
    position: P.bathhouse,
    inner: INNER.bathhouse,
    footprint: [18.7, 16.7],
    markerHeight: 8.4,
    glyph: '◠',
    view: view('bathhouse', [-1, 1.6, 0.5], 27, 14, 36),
    details: [
      bath('domes', [-3.3, 5.4, -3.2], 11, 15, 30),
      bath('vents', [3.9, 4.6, -3.6], 7.5, 35, 48),
      bath('chimney', [-0.2, 7, -5.8], 12, -20, 22),
      bath('portal', [-4, 2.2, 3.7], 8, 10, 14),
      bath('cutaway', [3.9, 1.6, -3], 8, 8, 18),
      bath('pool', [3.5, 0.4, 2.3], 7, 30, 40),
    ],
  },
  {
    id: 'blacksmith',
    number: 2,
    position: P.blacksmith,
    inner: INNER.blacksmith,
    footprint: [16, 15.3],
    markerHeight: 5.6,
    glyph: '⚒',
    view: view('blacksmith', [0, 1.0, 1.4], 16, 12, 38),
    details: [
      smith('forge', [1.4, 1.1, -2.1], 6, 8, 18),
      smith('anvil', [0.6, 0.9, 0.2], 4.5, 30, 28),
      smith('tools', [-1.2, 1.6, -2.7], 5.5, -10, 12),
    ],
  },
  {
    id: 'jewelry',
    number: 3,
    position: P.jewelry,
    inner: INNER.jewelry,
    footprint: [14.9, 15.1],
    markerHeight: 5.4,
    glyph: '✦',
    view: view('jewelry', [0, 1.0, 2.2], 15, 14, 38),
    details: [
      jewel('bench', [0.6, 1, 2.2], 4.5, 20, 30),
      jewel('awning', [0.6, 2.5, 2.4], 7, -15, 18),
    ],
  },
  {
    id: 'pottery',
    number: 4,
    position: P.pottery,
    inner: INNER.pottery,
    footprint: [15.1, 14.8],
    markerHeight: 5.6,
    glyph: '⚱',
    view: view('pottery', [0, 1.0, 2.6], 16, 14, 38),
    details: [
      pots('kiln', [-2.6, 1.3, 5.6], 6.5, 20, 22),
      pots('wheel', [0.4, 0.7, 6.2], 4.5, 5, 30),
      pots('shelves', [-2.6, 1.4, -2.2], 5.5, -15, 16),
    ],
  },
  {
    id: 'residence',
    number: 5,
    position: P.residence,
    inner: INNER.residence,
    footprint: [14.4, 11.6],
    markerHeight: 5.6,
    glyph: '⌂',
    view: view('residence', [0.5, 1.4, 2.2], 15, 16, 32),
    details: [
      home('door', [-0.8, 1.1, 3.1], 5, 10, 12),
      home('roof', [0.5, 3.2, 0], 8, 35, 45),
    ],
  },
  {
    id: 'courtyard',
    number: 6,
    position: P.courtyard,
    inner: INNER.courtyard,
    footprint: [21.6, 11.6],
    markerHeight: 6.4,
    glyph: '▣',
    view: view('courtyard', [-2, 1, 0], 22, 10, 42),
    details: [
      yard('gate', [-1.5, 1.5, 5.8], 8, 0, 14),
      yard('canopy', [-3.6, 2.4, -2.8], 8, 20, 40),
      yard('oven', [-4.6, 0.8, 2.6], 5, 40, 34),
    ],
  },
  {
    id: 'river',
    number: 7,
    position: P.river,
    inner: INNER.river,
    footprint: [8, 12],
    markerHeight: 4,
    glyph: '≈',
    view: view('river', [0.5, 0, 1], 17, 28, 40),
    details: [
      river('landing', [0, 0.3, 1.5], 7, 50, 26),
      river('reeds', [3.5, 0.8, 8], 7, 25, 22),
    ],
  },
]

export const LOCATION_BY_ID = Object.fromEntries(LOCATIONS.map((l) => [l.id, l])) as Record<LocationId, LocationDef>

/** Whole-settlement overview. */
export const HOME_VIEW: CameraView = orbitView([-6.4, 0, 0.8], 97, 3, 44)

export function detailWorldPosition(loc: LocationDef, d: LocationDetail): Vec3 {
  const [x, y, z] = at(loc.id, loc.position, d.anchor)
  const groundY = loc.id === 'river' ? 0 : terrainHeight(loc.position[0], loc.position[1])
  return [x, groundY + y, z]
}
