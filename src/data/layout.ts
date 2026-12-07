/**
 * Settlement layout, traced from the reference diorama (top view): walled
 * courtyard compounds in three rows, a market street in the middle and the
 * Zhaiyq along the eastern edge. Metres; +X east, +Z south.
 */
export interface PathDef {
  points: [number, number][]
  width: number
}

export const PATHS: PathDef[] = [
  // Market street in front of the northern row, running east to the river landing.
  { points: [[-13.2, -2.1], [-4, -1.8], [6, -2.2], [16, -1.9], [24.5, -0.9], [27.5, -0.6]], width: 4.4 },
  // Lane between the pottery and the central houses, down to the southern edge.
  { points: [[-12.9, -2.5], [-12.8, 6], [-13, 14], [-12.7, 22.5]], width: 2.6 },
  // Lane between the residence and the enclosed courtyard.
  { points: [[2.7, 8], [2.8, 15], [2.6, 22.5]], width: 2 },
  // Footpath into the open land in the south-west corner.
  { points: [[-12.9, 12.5], [-17, 14.2], [-22, 17.2], [-27, 19.4], [-33, 20.8]], width: 1.5 },
]

export type Side = 'n' | 's' | 'e' | 'w'

export interface GateDef {
  side: Side
  /** Offset along the side from its midpoint (x for n/s, z for e/w). */
  at: number
  width: number
  /** Leave the opening without door leaves (e.g. the bathhouse portal). */
  open?: boolean
}

export interface CompoundDef {
  id: string
  center: [number, number]
  size: [number, number]
  gates: GateDef[]
  height?: number
}

/**
 * Walled compounds. Ids that match a location id hold that module; the others
 * are ordinary households filled by the background builder.
 */
export const COMPOUNDS: CompoundDef[] = [
  { id: 'blacksmith', center: [-19, -12.4], size: [16, 15.3], gates: [{ side: 's', at: 3.4, width: 1.6 }] },
  {
    id: 'jewelry',
    center: [-2.5, -12.3],
    size: [14.9, 15.1],
    gates: [
      { side: 's', at: -5.6, width: 1.4 },
      { side: 's', at: 3.6, width: 1.4 },
    ],
  },
  { id: 'bathhouse', center: [15.6, -10.1], size: [18.7, 16.7], gates: [{ side: 's', at: -2.4, width: 2.4, open: true }] },
  { id: 'pottery', center: [-22, 3], size: [15.1, 14.8], gates: [{ side: 's', at: 5.1, width: 1.5 }] },
  {
    id: 'houses-centre',
    center: [-2, 5],
    size: [18.5, 8.1],
    gates: [
      { side: 'n', at: -1.2, width: 1.3 },
      { side: 'n', at: 7.6, width: 1.3 },
    ],
  },
  { id: 'houses-east', center: [16.3, 4.7], size: [15.1, 7.7], gates: [{ side: 'n', at: 2.6, width: 1.3 }] },
  { id: 'residence', center: [-5.85, 15.2], size: [14.4, 11.6], gates: [{ side: 's', at: -0.65, width: 1.5 }] },
  { id: 'courtyard', center: [14.85, 15.2], size: [21.6, 11.6], gates: [{ side: 's', at: 0.5, width: 2.6 }] },
]

export const COMPOUND_BY_ID = Object.fromEntries(COMPOUNDS.map((c) => [c.id, c])) as Record<string, CompoundDef>

/** Low boundary wall along the northern edge of the town. */
export const PERIMETER = { z: -21.9, x0: -27.5, x1: 25, height: 1.15, gaps: [-10.6, 5.6] }

/** Market stall with a cloth awning on the street. */
export const STALL: { position: [number, number]; rotationY: number } = { position: [-6.6, -2.4], rotationY: 0 }
