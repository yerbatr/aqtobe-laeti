import * as THREE from 'three'
import type { Builder } from '../../utils/builder'
import { mulberry32 } from '../../utils/math'
import { Built, useBuilt } from '../shared/Built'
import { poleRoof, post } from '../shared/parts'
import { bench, firewood, pot, potCluster, rug, table, tandyr } from '../shared/props'
import { openRoom } from '../shared/rooms'

const W = 13
const D = 11.5

/** Lumpy canopy blob for trees and shrubs (deterministic jitter). */
export function foliageBlob(seed: number, detail = 1) {
  const g = new THREE.IcosahedronGeometry(1, detail)
  const pos = g.getAttribute('position')
  const rand = mulberry32(seed)
  const offsets = new Map<string, number>()
  for (let i = 0; i < pos.count; i++) {
    const key = `${pos.getX(i).toFixed(3)},${pos.getY(i).toFixed(3)},${pos.getZ(i).toFixed(3)}`
    let k = offsets.get(key)
    if (k === undefined) {
      k = 0.82 + rand() * 0.32
      offsets.set(key, k)
    }
    pos.setXYZ(i, pos.getX(i) * k, pos.getY(i) * k, pos.getZ(i) * k)
  }
  g.computeVertexNormals()
  return g
}

export function tree(b: Builder, x: number, z: number, height: number, seed: number) {
  const rand = mulberry32(seed)
  b.cylinder('timberDark', [x, height * 0.3, z], 0.12, 0.2, height * 0.6, { segments: 8 })
  for (let i = 0; i < 3; i++) {
    const a = (i / 3) * Math.PI * 2 + rand()
    b.beam('timberDark', [x, height * 0.5, z], [x + Math.cos(a) * 0.9, height * 0.78, z + Math.sin(a) * 0.9], 0.07, 6)
  }
  // Many small leaf clumps give an open, airy crown.
  for (let i = 0; i < 10; i++) {
    const a = rand() * Math.PI * 2
    const r = i === 0 ? 0 : 0.4 + rand() * 0.75
    const s = (0.42 + rand() * 0.2) * (height / 4)
    b.add('foliage', foliageBlob(seed * 10 + i, 1), [x + Math.cos(a) * r, height * 0.72 + rand() * 0.75, z + Math.sin(a) * r], undefined, [s, s * 0.82, s])
  }
}

function buildCourtyard(b: Builder) {
  // Beaten-earth yard. The enclosing wall and the double gate belong to the
  // shared compound (data/layout.ts → courtyard), so they match the rest of town.
  b.box('adobeWarm', [0, -0.12, 0], [W, 0.3, D - 0.6], { bevel: 0.08 })
  // Dwelling in the back-right corner.
  // The family room in the back corner is shown open, with its carpets and bedding.
  openRoom(b, 3.6, -3.35, 0, 4.8, 4, 'living', 72, false)
  // Shade canopy with reed matting over a rug, low table and bench.
  for (const [x, z] of [
    [-5.6, -1.6],
    [-1.6, -1.6],
    [-5.6, -5.1],
    [-1.6, -5.1],
  ])
    post(b, x, z, 2.35)
  b.with([-3.6, 0, -3.4], 0, () => {
    poleRoof(b, 4.6, 3.9, 2.45, 2.35, 7)
    b.box('reedMat', [0, 2.62, 0], [4.4, 0.05, 3.7], { rot: [0.03, 0, 0] })
  })
  rug(b, 'textileRed', [-3.6, 0.03, -3.4], 0, 3.2, 2.4)
  table(b, [-3.6, 0.03, -3.4], 0, 1.1, 0.7, 0.34)
  pot(b, 'bowl', [-3.8, 0.4, -3.4], 0.8, 'glaze')
  pot(b, 'jug', [-3.3, 0.4, -3.3], 0.8)
  bench(b, [-3.6, 0.03, -5.0], 0, 2.6, 0.4)
  // Bread oven, firewood and a work area near the gate.
  tandyr(b, [-4.6, 0, 2.6], 0.6)
  firewood(b, [-5.9, -0.05, 1.0], 0, 1.6, 3, 73)
  // Storage jars along the east wall.
  for (let i = 0; i < 5; i++) pot(b, 'khum', [5.85, 0.03, -0.3 + i * 0.75], 0.95 + (i % 2) * 0.12, i % 3 === 2 ? 'clayBuff' : 'clay')
  potCluster(b, [0.2, 0.03, -0.6], 4, 74, 0.45)
  bench(b, [1.6, 0.03, -0.75], 0, 1.4)
  // Tree and shrubs for shade.
  tree(b, 2.4, 2.6, 4.2, 75)
  for (const [x, z, s] of [
    [-5.6, 4.6, 0.55],
    [5.5, 4.8, 0.65],
    [-0.4, 4.9, 0.45],
  ])
    b.add('foliage', foliageBlob(Math.round(x * 13 + z * 7 + 200)), [x, s * 0.6, z], undefined, [s * 1.1, s * 0.85, s * 1.1])
}

/** 06 — Enclosed courtyard (Қоршалған аула). */
export function EnclosedCourtyard() {
  const parts = useBuilt(buildCourtyard)
  return <Built parts={parts} />
}
