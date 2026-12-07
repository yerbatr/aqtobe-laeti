import * as THREE from 'three'
import type { Builder, V3 } from '../../utils/builder'
import { mulberry32 } from '../../utils/math'
import type { MaterialKey } from './materialKeys'

/**
 * Reusable architectural parts. Every function adds geometry to a Builder in
 * the builder's current local space, so the same wall, door or roof code is
 * used by every building in the settlement.
 */

type XZ = [number, number]

/** A thick wall between two ground points with a weathered, uneven top. */
export function wall(
  b: Builder,
  material: MaterialKey,
  from: XZ,
  to: XZ,
  height: number,
  thickness: number,
  opts: { y0?: number; seed?: number; bevel?: number; capMaterial?: MaterialKey; weathered?: boolean } = {},
) {
  const y0 = opts.y0 ?? -0.3
  const dx = to[0] - from[0]
  const dz = to[1] - from[1]
  const len = Math.hypot(dx, dz)
  const rot = -Math.atan2(dz, dx)
  const cx = (from[0] + to[0]) / 2
  const cz = (from[1] + to[1]) / 2
  const h = height - y0
  b.box(material, [cx, y0 + h / 2, cz], [len, h, thickness], { rot, bevel: opts.bevel ?? 0.05 })
  if (opts.weathered === false) return
  // Uneven cap: several overlapping rounded lumps give an eroded silhouette.
  const rand = mulberry32(opts.seed ?? Math.round((cx * 31 + cz * 17) * 10))
  const pieces = Math.max(1, Math.round(len / 1.6))
  const ux = dx / len
  const uz = dz / len
  for (let i = 0; i < pieces; i++) {
    const t = (i + 0.5) / pieces - 0.5
    const segLen = (len / pieces) * (0.85 + rand() * 0.3)
    const capH = 0.08 + rand() * 0.1
    b.box(
      opts.capMaterial ?? material,
      [cx + ux * t * len, height + capH / 2 - 0.04, cz + uz * t * len],
      [Math.min(segLen, len), capH, thickness * (1.02 + rand() * 0.06)],
      { rot, bevel: 0.05 },
    )
  }
}

/** Four walls around a rectangle, with optional gaps on the front (+Z) side. */
export function enclosure(
  b: Builder,
  material: MaterialKey,
  w: number,
  d: number,
  height: number,
  thickness: number,
  frontGaps: { x: number; width: number }[] = [],
  seed = 1,
) {
  const x0 = -w / 2
  const x1 = w / 2
  const z0 = -d / 2
  const z1 = d / 2
  const ht = thickness / 2
  wall(b, material, [x0 - ht, z0], [x1 + ht, z0], height, thickness, { seed })
  wall(b, material, [x0, z0 + ht], [x0, z1 - ht], height, thickness, { seed: seed + 1 })
  wall(b, material, [x1, z0 + ht], [x1, z1 - ht], height, thickness, { seed: seed + 2 })
  const gaps = [...frontGaps].sort((a, c) => a.x - c.x)
  let cursor = x0 - ht
  gaps.forEach((g, i) => {
    const gx0 = g.x - g.width / 2
    if (gx0 - cursor > 0.2) wall(b, material, [cursor, z1], [gx0, z1], height, thickness, { seed: seed + 3 + i })
    cursor = g.x + g.width / 2
  })
  if (x1 + ht - cursor > 0.2) wall(b, material, [cursor, z1], [x1 + ht, z1], height, thickness, { seed: seed + 9 })
}

/**
 * Wall panel with an arched opening, extruded along Z and centred on its depth.
 * The silhouette is one U-shaped polygon so the opening reaches the ground.
 */
export function archGeometry(width: number, height: number, depth: number, openW: number, springH: number, pointed = 0, openX = 0) {
  const s = new THREE.Shape()
  const hw = width / 2
  const r = openW / 2
  const ox0 = openX - r
  const ox1 = openX + r
  s.moveTo(-hw, 0)
  s.lineTo(ox0, 0)
  s.lineTo(ox0, springH)
  if (pointed > 0) {
    // Two-centred (slightly pointed) arch.
    const apex = new THREE.Vector2(openX, springH + r + pointed)
    s.quadraticCurveTo(ox0, springH + r * 0.95, apex.x, apex.y)
    s.quadraticCurveTo(ox1, springH + r * 0.95, ox1, springH)
  } else {
    s.absarc(openX, springH, r, Math.PI, 0, true)
  }
  s.lineTo(ox1, 0)
  s.lineTo(hw, 0)
  s.lineTo(hw, height)
  s.lineTo(-hw, height)
  s.closePath()
  const g = new THREE.ExtrudeGeometry(s, { depth, bevelEnabled: true, bevelThickness: 0.025, bevelSize: 0.025, bevelSegments: 1, curveSegments: 14 })
  g.translate(0, 0, -depth / 2)
  return g
}

export function archWall(
  b: Builder,
  material: MaterialKey,
  pos: V3,
  rotY: number,
  dims: { width: number; height: number; depth: number; openW: number; springH: number; pointed?: number; openX?: number },
) {
  b.shape(material, archGeometry(dims.width, dims.height, dims.depth, dims.openW, dims.springH, dims.pointed, dims.openX), pos, rotY)
}

/** Heavy plank door with battens, iron studs and a ring pull, set in a timber frame. */
export function door(b: Builder, pos: V3, rotY: number, w = 1.0, h = 1.9, opts: { frame?: boolean; dark?: boolean } = {}) {
  b.with(pos, rotY, () => {
    const planks = Math.max(3, Math.round(w / 0.22))
    const pw = w / planks
    const mat: MaterialKey = opts.dark ? 'timberDark' : 'timber'
    for (let i = 0; i < planks; i++) {
      const x = -w / 2 + pw * (i + 0.5)
      b.box(mat, [x, h / 2, 0], [pw * 0.96, h - (i % 2) * 0.02, 0.07], { bevel: 0.012, grain: 'y' })
    }
    for (const y of [0.3, h - 0.3]) b.box('timberDark', [0, y, 0.05], [w * 0.92, 0.1, 0.04], { bevel: 0.01, grain: 'x' })
    for (const y of [0.3, h - 0.3])
      for (let i = 0; i < 4; i++) b.box('iron', [-w * 0.36 + (i * w * 0.72) / 3, y, 0.08], [0.035, 0.035, 0.02])
    const ring = new THREE.TorusGeometry(0.06, 0.012, 6, 12)
    b.add('iron', ring, [w * 0.28, h * 0.5, 0.085])
    if (opts.frame !== false) {
      b.box('timberDark', [-w / 2 - 0.07, h / 2 + 0.05, 0.02], [0.14, h + 0.1, 0.16], { bevel: 0.02, grain: 'y' })
      b.box('timberDark', [w / 2 + 0.07, h / 2 + 0.05, 0.02], [0.14, h + 0.1, 0.16], { bevel: 0.02, grain: 'y' })
      b.box('timberDark', [0, h + 0.14, 0.03], [w + 0.5, 0.16, 0.2], { bevel: 0.02, grain: 'x' })
    }
  })
}

/** Small window: dark recess, timber frame and a lattice screen. */
export function latticeWindow(b: Builder, pos: V3, rotY: number, w = 0.6, h = 0.6) {
  b.with(pos, rotY, () => {
    b.box('void', [0, 0, -0.04], [w, h, 0.08])
    b.box('timberDark', [0, h / 2 + 0.04, 0.02], [w + 0.16, 0.08, 0.1], { grain: 'x' })
    b.box('timberDark', [0, -h / 2 - 0.04, 0.02], [w + 0.2, 0.08, 0.14], { grain: 'x' })
    b.box('timberDark', [-w / 2 - 0.04, 0, 0.02], [0.08, h, 0.1], { grain: 'y' })
    b.box('timberDark', [w / 2 + 0.04, 0, 0.02], [0.08, h, 0.1], { grain: 'y' })
    const n = 3
    for (let i = 1; i < n; i++) {
      b.box('timber', [-w / 2 + (w * i) / n, 0, 0.0], [0.025, h, 0.03], { grain: 'y' })
      b.box('timber', [0, -h / 2 + (h * i) / n, 0.0], [w, 0.025, 0.03], { grain: 'x' })
    }
    b.box('timber', [0, 0, 0.005], [Math.hypot(w, h), 0.02, 0.025], { rot: [0, 0, Math.atan2(h, w)], grain: 'x' })
    b.box('timber', [0, 0, 0.005], [Math.hypot(w, h), 0.02, 0.025], { rot: [0, 0, -Math.atan2(h, w)], grain: 'x' })
  })
}

/** Small dark wall opening (vent / slit window). */
export function wallSlot(b: Builder, pos: V3, rotY: number, w = 0.3, h = 0.4) {
  b.with(pos, rotY, () => {
    b.box('void', [0, 0, 0], [w, h, 0.1])
    b.box('timberDark', [0, h / 2 + 0.05, 0.02], [w + 0.2, 0.07, 0.1], { grain: 'x' })
  })
}

/** Flat roof slab with parapet and protruding beam ends along the front. */
export function flatRoof(
  b: Builder,
  w: number,
  d: number,
  y: number,
  opts: { parapet?: number; beams?: boolean; material?: MaterialKey; overhang?: number } = {},
) {
  const mat = opts.material ?? 'adobe'
  const oh = opts.overhang ?? 0.15
  b.box(mat, [0, y + 0.12, 0], [w + oh * 2, 0.24, d + oh * 2], { bevel: 0.06 })
  const p = opts.parapet ?? 0.35
  if (p > 0) {
    const t = 0.24
    const W = w + oh * 2
    const D = d + oh * 2
    wall(b, mat, [-W / 2, -D / 2 + t / 2], [W / 2, -D / 2 + t / 2], y + 0.24 + p, t, { y0: y + 0.2 })
    wall(b, mat, [-W / 2, D / 2 - t / 2], [W / 2, D / 2 - t / 2], y + 0.24 + p, t, { y0: y + 0.2 })
    wall(b, mat, [-W / 2 + t / 2, -D / 2 + t], [-W / 2 + t / 2, D / 2 - t], y + 0.24 + p, t, { y0: y + 0.2 })
    wall(b, mat, [W / 2 - t / 2, -D / 2 + t], [W / 2 - t / 2, D / 2 - t], y + 0.24 + p, t, { y0: y + 0.2 })
  }
  if (opts.beams !== false) {
    const count = Math.max(3, Math.round(w / 0.9))
    for (let i = 0; i < count; i++) {
      const x = -w / 2 + 0.35 + ((w - 0.7) * i) / (count - 1)
      b.cylinder('timberDark', [x, y - 0.08, d / 2 + 0.12], 0.085, 0.09, 0.5, { rot: [Math.PI / 2, 0, 0], segments: 7 })
    }
  }
}

/** Mono-pitch reed thatch roof with layered eave bundles, sloping down toward +Z. */
export type RoofPart = 'all' | 'cover' | 'frame'

export function thatchRoof(b: Builder, w: number, d: number, yBack: number, yFront: number, opts: { thickness?: number; seed?: number; only?: RoofPart } = {}) {
  const only = opts.only ?? 'all'
  const t = opts.thickness ?? 0.32
  const slope = Math.atan2(yBack - yFront, d)
  const len = Math.hypot(d, yBack - yFront)
  const yMid = (yBack + yFront) / 2
  if (only !== 'cover') {
    // Rafters underneath.
    const rafters = Math.max(3, Math.round(w / 1.1))
    for (let i = 0; i < rafters; i++) {
      const x = -w / 2 + 0.3 + ((w - 0.6) * i) / (rafters - 1)
      b.beam('timberDark', [x, yBack - 0.08, -d / 2 - 0.1], [x, yFront - 0.08, d / 2 + 0.1], 0.07)
    }
  }
  if (only === 'frame') return
  b.box('thatch', [0, yMid + t / 2, 0], [w, t, len], { rot: [slope, 0, 0], bevel: 0.12, uv: 'grain', grain: 'z' })
  // Second, slightly shorter layer for a stepped, bundled look.
  b.box('thatch', [0, yMid + t * 1.1, -0.15], [w - 0.3, t * 0.6, len - 0.6], { rot: [slope, 0, 0], bevel: 0.1, uv: 'grain', grain: 'z' })
  // Eave fringe: reed bundle ends.
  const rand = mulberry32(opts.seed ?? 7)
  const n = Math.round(w / 0.18)
  const ey = yFront - Math.sin(slope) * 0.05
  for (let i = 0; i < n; i++) {
    const x = -w / 2 + 0.09 + ((w - 0.18) * i) / (n - 1)
    const l = 0.35 + rand() * 0.15
    b.cylinder('thatch', [x, ey + 0.05, d / 2 + l / 2 - 0.1], 0.07, 0.11, l, { rot: [Math.PI / 2 + slope, 0, 0], segments: 5 })
  }
}

/** Timber pole roof: beams across, round poles laid front-to-back on top. */
export function poleRoof(b: Builder, w: number, d: number, yBack: number, yFront: number, seed = 3, only: RoofPart = 'all') {
  const rand = mulberry32(seed)
  const lerpY = (z: number) => yBack + ((z + d / 2) / d) * (yFront - yBack)
  if (only !== 'cover')
    for (const z of [-d / 2 + 0.2, 0, d / 2 - 0.15]) b.beam('timberDark', [-w / 2 - 0.25, lerpY(z) - 0.12, z], [w / 2 + 0.25, lerpY(z) - 0.12, z], 0.11)
  if (only === 'frame') return
  const n = Math.round(w / 0.2)
  for (let i = 0; i < n; i++) {
    const x = -w / 2 + ((w - 0.1) * i) / (n - 1) + 0.05
    const r = 0.065 + rand() * 0.025
    const over = 0.25 + rand() * 0.3
    b.beam(rand() > 0.3 ? 'timber' : 'timberDark', [x, yBack + r - 0.02, -d / 2 - 0.2], [x, yFront + r - 0.02, d / 2 + over], r, 6)
  }
  // A few loose cross poles on top give an irregular, hand-built silhouette.
  for (let i = 0; i < 3; i++) {
    const z = -d / 3 + (i * d) / 3 + rand() * 0.4
    b.beam('timberDark', [-w / 2 + rand(), lerpY(z) + 0.16, z], [w / 2 - rand(), lerpY(z) + 0.16, z + 0.1], 0.06)
  }
}

/** Timber post with a capital block and stone footing. */
export function post(b: Builder, x: number, z: number, h: number, r = 0.1) {
  b.cylinder('stone', [x, 0.06, z], r * 1.9, r * 2.2, 0.2, { segments: 7 })
  b.cylinder('timber', [x, h / 2, z], r * 0.9, r, h, { segments: 8 })
  b.box('timberDark', [x, h - 0.06, z], [r * 3.2, 0.12, r * 2.4], { bevel: 0.02, grain: 'x' })
}

/** A sagging cloth awning between a back edge and a front edge. */
export function awning(b: Builder, material: MaterialKey, w: number, from: [y: number, z: number], to: [y: number, z: number], sag = 0.12) {
  const depth = Math.hypot(to[1] - from[1], to[0] - from[0])
  const geo = new THREE.PlaneGeometry(w, depth, 8, 6)
  const pos = geo.getAttribute('position')
  for (let i = 0; i < pos.count; i++) {
    const x = pos.getX(i) / (w / 2)
    const y = pos.getY(i) / (depth / 2)
    const scallop = y < -0.9 ? Math.abs(Math.sin(x * Math.PI * 3)) * 0.06 : 0
    pos.setZ(i, -sag * (1 - x * x) * (1 - y * y) - scallop)
  }
  geo.rotateX(-Math.PI / 2)
  geo.computeVertexNormals()
  // Tilt so the back edge sits at `from` and the front edge at `to`.
  const tilt = Math.atan2(from[0] - to[0], to[1] - from[1])
  b.shape(material, geo, [0, (from[0] + to[0]) / 2, (from[1] + to[1]) / 2], [tilt, 0, 0], 1, 'world')
}
