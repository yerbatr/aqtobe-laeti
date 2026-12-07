import type { CompoundDef, GateDef, Side } from '../../data/layout'
import type { Builder } from '../../utils/builder'
import { mulberry32 } from '../../utils/math'
import { door } from './parts'

/** Compound walls of chunky, hand-moulded clay blocks (as on the reference model). */
export const WALL = { height: 1.75, thickness: 0.72 }

type XZ = [number, number]

/**
 * Wall body textured with large blocks, crowned by a course of separate
 * pillow-shaped blocks so the top edge has the lumpy, hand-made silhouette.
 */
export function blockWall(b: Builder, from: XZ, to: XZ, height: number, thickness: number, seed: number) {
  const dx = to[0] - from[0]
  const dz = to[1] - from[1]
  const len = Math.hypot(dx, dz)
  if (len < 0.25) return
  const rot = -Math.atan2(dz, dx)
  const ux = dx / len
  const uz = dz / len
  const cx = (from[0] + to[0]) / 2
  const cz = (from[1] + to[1]) / 2
  const y0 = -0.25
  const bodyTop = height - 0.36
  b.box('blockWall', [cx, (y0 + bodyTop) / 2, cz], [len, bodyTop - y0, thickness], { rot, bevel: 0.1 })
  const rand = mulberry32(seed)
  const n = Math.max(1, Math.round(len / 0.95))
  const step = len / n
  for (let i = 0; i < n; i++) {
    const t = -len / 2 + step * (i + 0.5) + (rand() - 0.5) * 0.06
    const h = 0.4 + rand() * 0.07
    b.box('blockWall', [cx + ux * t, bodyTop + h / 2 - 0.03, cz + uz * t], [step * (0.95 + rand() * 0.04), h, thickness + 0.04 + rand() * 0.05], {
      rot: rot + (rand() - 0.5) * 0.05,
      bevel: 0.15,
    })
  }
  // A few blocks in the face stand slightly proud, breaking up the flat body.
  const proud = Math.floor(len / 2.2)
  for (let i = 0; i < proud; i++) {
    const t = (rand() - 0.5) * (len - 1)
    const course = Math.floor(rand() * 2)
    const side = rand() > 0.5 ? 1 : -1
    const ox = -uz * side * (thickness / 2)
    const oz = ux * side * (thickness / 2)
    b.box('blockWall', [cx + ux * t + ox, 0.25 + course * 0.5 + 0.02, cz + uz * t + oz], [0.92, 0.44, 0.12], { rot, bevel: 0.05 })
  }
}

/** Slightly taller, wider pier at corners and beside gates. */
function pier(b: Builder, x: number, z: number, height: number, size: number) {
  b.box('blockWall', [x, (height - 0.3) / 2 - 0.1, z], [size, height + 0.1, size], { bevel: 0.12 })
  b.box('blockWall', [x, height + 0.02, z], [size + 0.08, 0.42, size + 0.08], { bevel: 0.16 })
}

function sideSegment(def: CompoundDef, side: Side): [XZ, XZ] {
  const [cx, cz] = def.center
  const hw = def.size[0] / 2
  const hd = def.size[1] / 2
  switch (side) {
    case 'n':
      return [[cx - hw, cz - hd], [cx + hw, cz - hd]]
    case 's':
      return [[cx - hw, cz + hd], [cx + hw, cz + hd]]
    case 'w':
      return [[cx - hw, cz - hd], [cx - hw, cz + hd]]
    case 'e':
      return [[cx + hw, cz - hd], [cx + hw, cz + hd]]
  }
}

function gateLeaves(b: Builder, side: Side, x: number, z: number, g: GateDef) {
  if (g.open) return
  const rotY = side === 'n' || side === 's' ? 0 : Math.PI / 2
  const w = g.width - 0.1
  // Two plank leaves, one pushed slightly ajar, and a lintel beam across the opening.
  b.with([x, 0, z], rotY, () => {
    door(b, [-w / 4, 0, 0], 0, w / 2, 1.7, { frame: false, dark: true })
    door(b, [w / 4 + 0.08, 0, 0.18], -0.35, w / 2, 1.7, { frame: false, dark: true })
    b.box('timberDark', [0, 1.78, 0], [g.width + 0.5, 0.16, 0.5], { grain: 'x' })
  })
}

/** All four walls of a compound with its gate openings, corner piers and gate leaves. */
export function compoundWalls(b: Builder, def: CompoundDef, seed: number) {
  const h = def.height ?? WALL.height
  const t = WALL.thickness
  const sides: Side[] = ['n', 's', 'w', 'e']
  sides.forEach((side, si) => {
    const [a, c] = sideSegment(def, side)
    const horizontal = side === 'n' || side === 's'
    const len = horizontal ? c[0] - a[0] : c[1] - a[1]
    const mid = len / 2
    // Openings along this side, in distance from its start.
    const gaps = def.gates
      .filter((g) => g.side === side)
      .map((g) => ({ g, from: mid + g.at - g.width / 2, to: mid + g.at + g.width / 2 }))
      .sort((p, q) => p.from - q.from)
    // Inset the side walls so corners are not doubled.
    let cursor = horizontal ? 0 : t / 2
    const end = horizontal ? len : len - t / 2
    const point = (d: number): XZ => (horizontal ? [a[0] + d, a[1]] : [a[0], a[1] + d])
    gaps.forEach((gap, gi) => {
      if (gap.from - cursor > 0.3) blockWall(b, point(cursor), point(gap.from - 0.25), h, t, seed * 13 + si * 5 + gi)
      const p0 = point(gap.from - 0.25)
      const p1 = point(gap.to + 0.25)
      pier(b, p0[0], p0[1], h + 0.15, t + 0.12)
      pier(b, p1[0], p1[1], h + 0.15, t + 0.12)
      const m = point((gap.from + gap.to) / 2)
      gateLeaves(b, side, m[0], m[1], gap.g)
      cursor = gap.to + 0.25
    })
    if (end - cursor > 0.3) blockWall(b, point(cursor), point(end), h, t, seed * 13 + si * 5 + 4)
  })
  const [cx, cz] = def.center
  const hw = def.size[0] / 2
  const hd = def.size[1] / 2
  // Beaten-earth yard floor inside the walls.
  b.box('yardEarth', [cx, -0.02, cz], [def.size[0] - t, 0.06, def.size[1] - t], { bevel: 0.02 })
  for (const [x, z] of [
    [cx - hw, cz - hd],
    [cx + hw, cz - hd],
    [cx - hw, cz + hd],
    [cx + hw, cz + hd],
  ])
    pier(b, x, z, h + 0.1, t + 0.18)
}

/** Low boundary wall with openings for the lanes. */
export function boundaryWall(b: Builder, z: number, x0: number, x1: number, height: number, gaps: number[], seed: number) {
  let cursor = x0
  const sorted = [...gaps].sort((p, q) => p - q)
  sorted.forEach((gx, i) => {
    blockWall(b, [cursor, z], [gx - 1.3, z], height, 0.62, seed + i)
    pier(b, gx - 1.3, z, height + 0.1, 0.75)
    pier(b, gx + 1.3, z, height + 0.1, 0.75)
    cursor = gx + 1.3
  })
  blockWall(b, [cursor, z], [x1, z], height, 0.62, seed + 9)
}
