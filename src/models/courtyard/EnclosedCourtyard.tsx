import * as THREE from 'three'
import type { Builder } from '../../utils/builder'
import { mulberry32 } from '../../utils/math'
import { Built, useBuilt } from '../shared/Built'
import { door, enclosure, poleRoof, post } from '../shared/parts'
import { bench, firewood, pot, potCluster, rug, table, tandyr } from '../shared/props'
import { dwelling } from '../residence/ResidentialHouse'

const W = 13
const D = 11.5
const GATE_X = -1.5
const GATE_W = 2.8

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
  for (let i = 0; i < 5; i++) {
    const a = rand() * Math.PI * 2
    const r = i === 0 ? 0 : 0.7 + rand() * 0.5
    const s = (i === 0 ? 1.0 : 0.7 + rand() * 0.25) * (height / 4)
    b.add('foliage', foliageBlob(seed * 10 + i, 2), [x + Math.cos(a) * r, height * 0.82 + rand() * 0.5, z + Math.sin(a) * r], undefined, [s, s * 0.85, s])
  }
}

function gate(b: Builder) {
  const z = D / 2
  const hx = GATE_W / 2
  // Massive timber frame and a small roof over the gateway.
  for (const sx of [-1, 1]) {
    b.box('mudbrick', [GATE_X + sx * (hx + 0.35), 1.45, z], [0.7, 3.2, 0.75], { bevel: 0.06 })
    b.box('timberDark', [GATE_X + sx * (hx + 0.02), 1.3, z + 0.02], [0.16, 2.6, 0.3], { grain: 'y' })
  }
  b.box('timberDark', [GATE_X, 2.68, z + 0.02], [GATE_W + 0.5, 0.2, 0.36], { grain: 'x' })
  b.box('adobe', [GATE_X, 3.12, z], [GATE_W + 1.9, 0.3, 1.0], { bevel: 0.08 })
  for (let i = 0; i < 6; i++) b.cylinder('timberDark', [GATE_X - 1.25 + i * 0.5, 2.9, z + 0.5], 0.06, 0.06, 0.3, { rot: [Math.PI / 2, 0, 0], segments: 6 })
  // Leaves: one closed, one ajar so the courtyard can be glimpsed.
  const leaf = GATE_W / 2 - 0.04
  door(b, [GATE_X - leaf / 2 - 0.02, 0.0, z], 0, leaf, 2.5, { frame: false, dark: true })
  const hinge = GATE_X + GATE_W / 2 - 0.02
  const a = -0.75
  door(b, [hinge - Math.cos(a) * (leaf / 2), 0.0, z + Math.sin(a) * (leaf / 2)], a, leaf, 2.5, { frame: false, dark: true })
}

function buildCourtyard(b: Builder) {
  b.box('adobeWarm', [0, -0.12, 0], [W + 0.8, 0.3, D + 0.8], { bevel: 0.08 })
  enclosure(b, 'mudbrick', W, D, 2.6, 0.5, [{ x: GATE_X, width: GATE_W + 1.4 }], 71)
  gate(b)
  // Dwelling in the back-right corner.
  b.with([3.6, 0, -3.35], 0, () => dwelling(b, 4.8, 4, 2.7, { doorX: -0.9, windows: [0.9], seed: 72 }))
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
