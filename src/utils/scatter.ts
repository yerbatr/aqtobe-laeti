import { COMPOUNDS, PATHS, STALL } from '../data/layout'
import { mulberry32 } from './math'
import { openLandMask, RIVER, riverOffset, terrainHeight, WORLD } from './terrain'

export interface ScatterItem {
  x: number
  y: number
  z: number
  scale: number
  rotY: number
  /** 0..1 tone used to pick per-instance colour variation. */
  tone: number
}

interface Rect {
  x: number
  z: number
  hw: number
  hd: number
}

const BLOCKERS: Rect[] = [
  // Every walled compound (plus the wall thickness).
  ...COMPOUNDS.map((c) => ({ x: c.center[0], z: c.center[1], hw: c.size[0] / 2 + 0.7, hd: c.size[1] / 2 + 0.7 })),
  // Market stall and the river landing deck.
  { x: STALL.position[0], z: STALL.position[1], hw: 3, hd: 2.4 },
  { x: 27, z: -1, hw: 3.8, hd: 1.4 },
]

function distToSegment(px: number, pz: number, ax: number, az: number, bx: number, bz: number) {
  const dx = bx - ax
  const dz = bz - az
  const t = Math.max(0, Math.min(1, ((px - ax) * dx + (pz - az) * dz) / (dx * dx + dz * dz)))
  return Math.hypot(px - (ax + dx * t), pz - (az + dz * t))
}

export function onPath(x: number, z: number, margin = 0.5) {
  for (const p of PATHS) {
    for (let i = 0; i < p.points.length - 1; i++) {
      const [ax, az] = p.points[i]
      const [bx, bz] = p.points[i + 1]
      if (distToSegment(x, z, ax, az, bx, bz) < p.width / 2 + margin) return true
    }
  }
  return false
}

export function blocked(x: number, z: number) {
  return BLOCKERS.some((r) => Math.abs(x - r.x) < r.hw && Math.abs(z - r.z) < r.hd)
}

type Zone = 'land' | 'open' | 'bank' | 'shore'

function accept(zone: Zone, x: number, z: number, rand: () => number) {
  if (x < WORLD.minX + 0.6 || x > WORLD.maxX - 0.6 || z < WORLD.minZ + 0.6 || z > WORLD.maxZ - 0.6) return false
  const d = Math.abs(riverOffset(x, z))
  const half = RIVER.width / 2
  // Reeds fringe both banks: a little into the water and a short way up the bank.
  if (zone === 'bank') return d > half - 0.7 && d < half + 1.2 && !blocked(x, z)
  if (zone === 'shore') return d > half - 0.6 && d < half + 4.5 && !blocked(x, z)
  if (d < half + 1.2) return false
  if (blocked(x, z) || onPath(x, z)) return false
  if (zone === 'open') return rand() < 0.15 + openLandMask(x, z) * 0.85
  return true
}

/** Deterministic rejection sampling of `count` items in a zone. */
export function scatter(count: number, zone: Zone, seed: number, scale: [number, number]): ScatterItem[] {
  const rand = mulberry32(seed)
  const out: ScatterItem[] = []
  let guard = count * 40
  while (out.length < count && guard-- > 0) {
    const x = WORLD.minX + rand() * (WORLD.maxX - WORLD.minX)
    const z = WORLD.minZ + rand() * (WORLD.maxZ - WORLD.minZ)
    if (!accept(zone, x, z, rand)) continue
    out.push({ x, y: terrainHeight(x, z), z, scale: scale[0] + rand() * (scale[1] - scale[0]), rotY: rand() * Math.PI * 2, tone: rand() })
  }
  return out
}

/** Clumps: several items around random centres (reeds and grasses grow in patches). */
export function clumps(centres: number, perClump: number, radius: number, zone: Zone, seed: number, scale: [number, number]) {
  const rand = mulberry32(seed + 1000)
  const out: ScatterItem[] = []
  for (const c of scatter(centres, zone, seed, [1, 1])) {
    for (let i = 0; i < perClump; i++) {
      const a = rand() * Math.PI * 2
      const r = Math.sqrt(rand()) * radius
      const x = c.x + Math.cos(a) * r
      const z = c.z + Math.sin(a) * r
      if (zone !== 'bank' && zone !== 'shore' && (blocked(x, z) || onPath(x, z, 0.2))) continue
      out.push({ x, y: terrainHeight(x, z), z, scale: scale[0] + rand() * (scale[1] - scale[0]), rotY: rand() * Math.PI * 2, tone: rand() })
    }
  }
  return out
}
