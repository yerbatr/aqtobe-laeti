import * as THREE from 'three'
import type { Builder, V3 } from '../../utils/builder'
import type { MaterialKey } from './materialKeys'

/**
 * Small diorama figures — townspeople, a donkey and chickens — built from a
 * few simple solids, like painted miniatures on a museum model. They give the
 * buildings a human scale; they are generic, not portraits of anyone.
 */

/** Miniatures on display models are slightly over-scale so people read from afar. */
const FIGURE_SCALE = 1.2

const cache = new Map<string, THREE.BufferGeometry>()
function cached(key: string, make: () => THREE.BufferGeometry) {
  let g = cache.get(key)
  if (!g) {
    g = make()
    cache.set(key, g)
  }
  return g
}

/** Long robe flaring to the ground (khalat-like silhouette), 1.45 m to the shoulders. */
const robeGeometry = () =>
  cached('robe', () => {
    const pts = [
      [0, 0],
      [0.25, 0.01],
      [0.235, 0.35],
      [0.2, 0.8],
      [0.185, 1.05],
      [0.205, 1.28],
      [0.17, 1.4],
      [0.07, 1.46],
      [0, 1.47],
    ].map(([r, y]) => new THREE.Vector2(r, y))
    return new THREE.LatheGeometry(pts, 12)
  })

const seatedGeometry = () =>
  cached('seated', () => {
    const pts = [
      [0, 0],
      [0.36, 0.02],
      [0.34, 0.16],
      [0.22, 0.26],
      [0.17, 0.55],
      [0.19, 0.78],
      [0.15, 0.88],
      [0.06, 0.93],
      [0, 0.94],
    ].map(([r, y]) => new THREE.Vector2(r, y))
    return new THREE.LatheGeometry(pts, 12)
  })

export type Headwear = 'cap' | 'turban' | 'scarf' | 'none'
export type Pose = 'stand' | 'work' | 'carry' | 'lead' | 'talk'

export interface PersonOpts {
  robe: MaterialKey
  sash?: MaterialKey
  head?: Headwear
  pose?: Pose
  scale?: number
}

function headPiece(b: Builder, y: number, head: Headwear, robe: MaterialKey) {
  b.sphere('skin', [0, y, 0], 0.105, { thetaLength: Math.PI, widthSegments: 12, heightSegments: 8 })
  if (head === 'cap') b.cylinder('capWhite', [0, y + 0.07, 0], 0.095, 0.107, 0.09, { segments: 12 })
  if (head === 'turban') {
    b.add('capWhite', cached('turban', () => new THREE.TorusGeometry(0.1, 0.045, 6, 14)), [0, y + 0.06, 0], [Math.PI / 2, 0, 0])
    b.sphere('capWhite', [0, y + 0.07, 0], 0.095, { scale: [1, 0.8, 1], widthSegments: 12, heightSegments: 6 })
  }
  if (head === 'scarf') {
    b.sphere(robe, [0, y + 0.01, -0.015], 0.125, { thetaLength: Math.PI * 0.62, widthSegments: 12, heightSegments: 8 })
    b.cylinder(robe, [0, y - 0.13, -0.02], 0.15, 0.2, 0.2, { segments: 12 })
  }
}

/** A standing figure about 1.7 m tall; +Z is the direction they face. */
export function person(b: Builder, pos: V3, rotY: number, o: PersonOpts) {
  const pose = o.pose ?? 'stand'
  b.with(
    pos,
    rotY,
    () => {
      b.add(o.robe, robeGeometry())
      if (o.sash) b.cylinder(o.sash, [0, 0.98, 0], 0.192, 0.192, 0.09, { segments: 12 })
      headPiece(b, 1.57, o.head ?? 'cap', o.robe)
      // Arms: shoulder → hand, posed.
      const hands: Record<Pose, [V3, V3]> = {
        stand: [[-0.25, 0.82, 0.04], [0.25, 0.82, 0.04]],
        work: [[-0.17, 0.92, 0.38], [0.17, 0.95, 0.4]],
        carry: [[-0.26, 0.84, 0.02], [0.3, 0.92, 0.12]],
        lead: [[-0.25, 0.82, 0.04], [0.24, 1.0, 0.42]],
        talk: [[-0.25, 0.82, 0.04], [0.2, 1.12, 0.3]],
      }
      for (const [i, hand] of hands[pose].entries()) {
        const sx = i === 0 ? -1 : 1
        b.beam(o.robe, [sx * 0.19, 1.34, 0], hand, 0.055, 6)
        b.sphere('skin', hand, 0.045, { thetaLength: Math.PI, widthSegments: 8, heightSegments: 6 })
      }
      if (pose === 'carry') b.cylinder('reedMat', [0.34, 0.74, 0.14], 0.17, 0.13, 0.2, { segments: 10 })
    },
    (o.scale ?? 1) * FIGURE_SCALE,
  )
}

/** A figure sitting cross-legged (at a low table, on a rug). */
export function seatedPerson(b: Builder, pos: V3, rotY: number, o: PersonOpts) {
  b.with(
    pos,
    rotY,
    () => {
      b.add(o.robe, seatedGeometry())
      if (o.sash) b.cylinder(o.sash, [0, 0.5, 0], 0.175, 0.175, 0.07, { segments: 12 })
      headPiece(b, 1.04, o.head ?? 'cap', o.robe)
      for (const sx of [-1, 1]) {
        const hand: V3 = [sx * 0.14, 0.52, 0.36]
        b.beam(o.robe, [sx * 0.17, 0.82, 0], hand, 0.05, 6)
        b.sphere('skin', hand, 0.04, { thetaLength: Math.PI, widthSegments: 8, heightSegments: 6 })
      }
    },
    (o.scale ?? 1) * FIGURE_SCALE,
  )
}

/** Pack donkey with saddle bags; +X is its head. */
export function donkey(b: Builder, pos: V3, rotY: number) {
  b.with(
    pos,
    rotY,
    () => {
      b.sphere('hide', [0, 0.92, 0], 0.5, { scale: [1.45, 0.66, 0.6], thetaLength: Math.PI, widthSegments: 16, heightSegments: 10 })
      b.beam('hide', [0.58, 1.02, 0], [0.86, 1.36, 0], 0.13, 8)
      b.sphere('hide', [1.0, 1.3, 0], 0.2, { scale: [1.35, 0.72, 0.66], rot: [0, 0, -0.5], thetaLength: Math.PI, widthSegments: 12, heightSegments: 8 })
      b.sphere('capWhite', [1.2, 1.18, 0], 0.08, { scale: [1, 0.8, 1.1], thetaLength: Math.PI, widthSegments: 8, heightSegments: 6 })
      for (const sz of [-0.07, 0.07]) b.cylinder('hide', [0.88, 1.58, sz], 0.0, 0.05, 0.3, { rot: [sz * 2, 0, 0.25], segments: 5 })
      b.box('void', [0.84, 1.42, 0], [0.32, 0.05, 0.05], { rot: [0, 0, 0.9] })
      for (const [lx, lz] of [
        [0.48, 0.15],
        [0.48, -0.15],
        [-0.48, 0.15],
        [-0.48, -0.15],
      ])
        b.beam('hide', [lx, 0.8, lz], [lx + (lx > 0 ? 0.04 : -0.03), 0, lz], 0.055, 6)
      b.beam('hide', [-0.68, 1.0, 0], [-0.8, 0.55, 0], 0.03, 5)
      // Saddle blanket and two bags.
      b.box('textileRed', [0, 1.24, 0], [0.62, 0.06, 0.66], { bevel: 0.02 })
      for (const sz of [-1, 1]) b.box('textileOchre', [0, 0.98, sz * 0.36], [0.5, 0.42, 0.16], { bevel: 0.06 })
      b.beam('leather', [0.95, 1.28, 0.06], [1.4, 0.95, 0.35], 0.012, 4)
    },
    FIGURE_SCALE,
  )
}

/** Barnyard hen; +X is its head. */
export function chicken(b: Builder, pos: V3, rotY: number, mat: MaterialKey = 'feather') {
  b.with(pos, rotY, () => {
    b.sphere(mat, [0, 0.2, 0], 0.12, { scale: [1.3, 0.95, 0.85], thetaLength: Math.PI, widthSegments: 10, heightSegments: 6 })
    b.sphere(mat, [0.14, 0.33, 0], 0.06, { thetaLength: Math.PI, widthSegments: 8, heightSegments: 5 })
    b.box('textileRed', [0.15, 0.4, 0], [0.06, 0.04, 0.02])
    b.cylinder('clayBuff', [0.21, 0.33, 0], 0, 0.02, 0.05, { rot: [0, 0, -Math.PI / 2], segments: 4 })
    b.cylinder(mat, [-0.15, 0.28, 0], 0.01, 0.07, 0.14, { rot: [0, 0, 0.7], segments: 5 })
    for (const sz of [-0.04, 0.04]) b.beam('clayBuff', [0, 0.12, sz], [0.01, 0, sz], 0.012, 4)
  })
}
