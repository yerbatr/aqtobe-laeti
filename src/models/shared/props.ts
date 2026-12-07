import * as THREE from 'three'
import type { Builder, V3 } from '../../utils/builder'
import { scaleUV } from '../../utils/builder'
import { mulberry32 } from '../../utils/math'
import type { MaterialKey } from './materialKeys'

/** Lathe profiles (radius, height) in metres. Each includes a lip and inner wall. */
const POT_PROFILES = {
  jar: [[0, 0], [0.12, 0], [0.17, 0.05], [0.21, 0.18], [0.2, 0.3], [0.13, 0.4], [0.09, 0.45], [0.105, 0.5], [0.085, 0.5], [0.075, 0.44], [0, 0.42]],
  bowl: [[0, 0], [0.06, 0], [0.08, 0.012], [0.16, 0.07], [0.185, 0.1], [0.17, 0.104], [0.15, 0.08], [0.06, 0.03], [0, 0.028]],
  khum: [[0, 0], [0.1, 0], [0.22, 0.15], [0.33, 0.45], [0.32, 0.7], [0.2, 0.92], [0.15, 0.98], [0.18, 1.03], [0.14, 1.03], [0.13, 0.96], [0, 0.94]],
  jug: [[0, 0], [0.08, 0], [0.13, 0.08], [0.14, 0.17], [0.09, 0.25], [0.05, 0.3], [0.05, 0.38], [0.068, 0.41], [0.045, 0.41], [0.04, 0.33], [0, 0.32]],
  plate: [[0, 0], [0.1, 0], [0.16, 0.025], [0.15, 0.03], [0.09, 0.012], [0, 0.012]],
} satisfies Record<string, number[][]>

export type PotKind = keyof typeof POT_PROFILES

const potCache = new Map<PotKind, THREE.LatheGeometry>()

export function potGeometry(kind: PotKind) {
  let g = potCache.get(kind)
  if (!g) {
    const pts = POT_PROFILES[kind].map(([r, h]) => new THREE.Vector2(r, h))
    g = new THREE.LatheGeometry(pts, kind === 'khum' ? 18 : 14)
    const maxR = Math.max(...POT_PROFILES[kind].map((p) => p[0]))
    scaleUV(g, Math.PI * 2 * maxR, 1)
    potCache.set(kind, g)
  }
  return g
}

export function pot(b: Builder, kind: PotKind, pos: V3, scale = 1, material: MaterialKey = 'clay', tiltZ = 0) {
  b.add(material, potGeometry(kind), pos, [0, scale * 7.3, tiltZ], scale)
}

/** A cluster of assorted vessels around a point — used everywhere for life and clutter. */
export function potCluster(b: Builder, center: V3, count: number, seed: number, radius = 0.6, big = false) {
  const rand = mulberry32(seed)
  const kinds: PotKind[] = big ? ['khum', 'jar', 'jar', 'jug'] : ['jar', 'jug', 'bowl', 'jar']
  for (let i = 0; i < count; i++) {
    const a = rand() * Math.PI * 2
    const r = Math.sqrt(rand()) * radius
    const kind = kinds[Math.floor(rand() * kinds.length)]
    const mat: MaterialKey = rand() > 0.75 ? 'clayBuff' : rand() > 0.93 ? 'glaze' : 'clay'
    pot(b, kind, [center[0] + Math.cos(a) * r, center[1], center[2] + Math.sin(a) * r], 0.75 + rand() * 0.55, mat)
  }
}

export function bench(b: Builder, pos: V3, rotY: number, len = 1.6, h = 0.42) {
  b.with(pos, rotY, () => {
    b.box('timber', [0, h, 0], [len, 0.07, 0.34], { bevel: 0.015, grain: 'x' })
    for (const x of [-len / 2 + 0.15, len / 2 - 0.15]) b.box('timberDark', [x, h / 2, 0], [0.08, h, 0.28], { grain: 'y' })
  })
}

export function table(b: Builder, pos: V3, rotY: number, w = 1.4, d = 0.7, h = 0.72) {
  b.with(pos, rotY, () => {
    b.box('timber', [0, h, 0], [w, 0.07, d], { bevel: 0.015, grain: 'x' })
    for (const sx of [-1, 1]) for (const sz of [-1, 1]) b.box('timberDark', [sx * (w / 2 - 0.08), h / 2, sz * (d / 2 - 0.08)], [0.07, h, 0.07], { grain: 'y' })
    b.box('timberDark', [0, h * 0.25, 0], [w - 0.2, 0.05, 0.05], { grain: 'x' })
  })
}

export function shelves(b: Builder, pos: V3, rotY: number, w = 2.2, h = 1.9, tiers = 3, seed = 5) {
  const rand = mulberry32(seed)
  b.with(pos, rotY, () => {
    for (const x of [-w / 2, w / 2]) b.box('timberDark', [x, h / 2, 0], [0.08, h, 0.08], { grain: 'y' })
    for (let t = 0; t < tiers; t++) {
      const y = 0.3 + ((h - 0.4) * t) / (tiers - 1)
      b.box('timber', [0, y, 0], [w + 0.1, 0.05, 0.45], { bevel: 0.01, grain: 'x' })
      const n = Math.round(w / 0.36)
      for (let i = 0; i < n; i++) {
        if (rand() < 0.15) continue
        const kind: PotKind = rand() > 0.6 ? 'jug' : rand() > 0.4 ? 'bowl' : 'jar'
        pot(b, kind, [-w / 2 + 0.2 + ((w - 0.4) * i) / Math.max(1, n - 1), y + 0.025, (rand() - 0.5) * 0.12], 0.62 + rand() * 0.2, rand() > 0.7 ? 'clayBuff' : 'clay')
      }
    }
  })
}

export function basket(b: Builder, pos: V3, r = 0.25, h = 0.3, filled: MaterialKey | null = null) {
  b.cylinder('reedMat', [pos[0], pos[1] + h / 2, pos[2]], r, r * 0.8, h, { segments: 12 })
  b.cylinder('thatch', [pos[0], pos[1] + h, pos[2]], r * 1.04, r * 1.04, 0.04, { segments: 12 })
  if (filled) b.sphere(filled, [pos[0], pos[1] + h - 0.03, pos[2]], r * 0.85, { scale: [1, 0.4, 1], widthSegments: 10, heightSegments: 4 })
}

export function firewood(b: Builder, pos: V3, rotY: number, len = 1.4, layers = 3, seed = 9) {
  const rand = mulberry32(seed)
  b.with(pos, rotY, () => {
    for (let l = 0; l < layers; l++) {
      const n = layers - l + 2
      for (let i = 0; i < n; i++) {
        const r = 0.07 + rand() * 0.025
        const x = (i - (n - 1) / 2) * 0.17 + (l % 2) * 0.08
        b.cylinder(rand() > 0.5 ? 'timber' : 'timberDark', [x, 0.08 + l * 0.15, (rand() - 0.5) * 0.1], r, r, len * (0.85 + rand() * 0.3), {
          rot: [Math.PI / 2, 0, 0],
          segments: 6,
        })
      }
    }
  })
}

export function ladder(b: Builder, pos: V3, rotY: number, h = 3, lean = 0.28) {
  b.with(pos, rotY, () => {
    const top = Math.cos(lean) * h
    const back = -Math.sin(lean) * h
    for (const x of [-0.24, 0.24]) b.beam('timber', [x, 0, 0], [x, top, back], 0.04, 6)
    const rungs = Math.floor(h / 0.35)
    for (let i = 1; i < rungs; i++) {
      const t = i / rungs
      b.beam('timberDark', [-0.26, top * t, back * t], [0.26, top * t, back * t], 0.028, 5)
    }
  })
}

export function rug(b: Builder, material: MaterialKey, pos: V3, rotY: number, w = 2, d = 1.4) {
  b.box(material, [pos[0], pos[1] + 0.012, pos[2]], [w, 0.024, d], { rot: rotY })
}

export function chest(b: Builder, pos: V3, rotY: number, w = 0.7, d = 0.45, h = 0.45) {
  b.with(pos, rotY, () => {
    b.box('timberDark', [0, h / 2, 0], [w, h, d], { bevel: 0.03, grain: 'x' })
    b.cylinder('timberDark', [0, h, 0], d / 2, d / 2, w, { rot: [0, 0, Math.PI / 2], thetaLength: Math.PI, segments: 8 })
    for (const x of [-w / 3, 0, w / 3]) b.box('gold', [x, h / 2 + 0.02, d / 2 + 0.005], [0.04, h + 0.04, 0.02])
    b.box('iron', [0, h * 0.7, d / 2 + 0.02], [0.1, 0.12, 0.02])
  })
}

/** Spoked cart wheel, leaning or lying. */
export function cartWheel(b: Builder, pos: V3, rot: V3, r = 0.55) {
  b.with(pos, 0, () => {
    b.add('timberDark', new THREE.TorusGeometry(r, 0.05, 6, 22), [0, 0, 0], rot)
    const q = new THREE.Quaternion().setFromEuler(new THREE.Euler(...rot))
    for (let i = 0; i < 8; i++) {
      const a = (i / 8) * Math.PI * 2
      const dir = new THREE.Vector3(Math.cos(a), Math.sin(a), 0).applyQuaternion(q)
      b.beam('timber', [0, 0, 0], [dir.x * r, dir.y * r, dir.z * r], 0.022, 5)
    }
    const axle = new THREE.Vector3(0, 0, 1).applyQuaternion(q)
    b.beam('timberDark', [-axle.x * 0.1, -axle.y * 0.1, -axle.z * 0.1], [axle.x * 0.1, axle.y * 0.1, axle.z * 0.1], 0.09, 8)
  })
}

/** Clay bread oven (tandyr): rounded body with a dark mouth. */
export function tandyr(b: Builder, pos: V3, rotY: number, r = 0.55) {
  b.with(pos, rotY, () => {
    b.cylinder('adobeWarm', [0, 0.3, 0], r * 0.95, r * 1.1, 0.6, { segments: 14 })
    b.sphere('adobeWarm', [0, 0.6, 0], r * 0.95, { scale: [1, 0.75, 1], widthSegments: 16, heightSegments: 6 })
    b.cylinder('void', [0, 0.96, 0], r * 0.35, r * 0.35, 0.06, { segments: 12 })
    b.cylinder('adobe', [0, 0.95, 0], r * 0.45, r * 0.5, 0.06, { segments: 12, open: true })
  })
}

/** Stone well ring with a timber cross-beam. */
export function well(b: Builder, pos: V3) {
  b.with(pos, 0, () => {
    b.cylinder('stone', [0, 0.35, 0], 0.85, 0.95, 0.7, { segments: 16 })
    b.cylinder('void', [0, 0.69, 0], 0.62, 0.62, 0.04, { segments: 16 })
    for (const x of [-0.75, 0.75]) b.beam('timberDark', [x, 0.6, 0], [x, 2.0, 0], 0.07)
    b.beam('timber', [-0.95, 1.95, 0], [0.95, 1.95, 0], 0.06)
    b.beam('leather', [0, 1.9, 0], [0, 1.1, 0], 0.012, 4)
    pot(b, 'jug', [0, 0.85, 0], 0.7, 'timberDark')
  })
}
