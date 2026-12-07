import { clamp, smoothstep } from './math'

/**
 * World conventions: metres, ground at Y=0, +Z points "south" toward the default
 * camera, +X points "east" toward the Zhaiyq river.
 */
export const WORLD = {
  minX: -48,
  maxX: 48,
  minZ: -40,
  maxZ: 40,
  /** Depth of the diorama plinth below the ground surface. */
  plinthDepth: 2.6,
} as const

export const RIVER = {
  width: 10,
  waterLevel: -0.36,
  bedDepth: -1.05,
} as const

/** Centre line of the river (x as a function of z). Gentle meanders. */
export function riverCenterX(z: number) {
  return 37 + 2.4 * Math.sin(z * 0.075 + 0.6) + 1.1 * Math.sin(z * 0.19 + 1.3)
}

/** Signed distance (in X) from the river centre line; negative = town side. */
export function riverOffset(x: number, z: number) {
  return x - riverCenterX(z)
}

/** 0 inside the settlement core, 1 in the open steppe around it. */
export function openLandMask(x: number, z: number) {
  const nx = Math.abs(x + 4) / 34
  const nz = Math.abs(z + 1) / 30
  const d = Math.pow(Math.pow(nx, 4) + Math.pow(nz, 4), 0.25)
  return smoothstep(0.82, 1.12, d)
}

/** Height of the ground surface at (x, z). Deterministic and cheap. */
export function terrainHeight(x: number, z: number) {
  const open = openLandMask(x, z)
  const micro = 0.035 * Math.sin(x * 0.9 + z * 0.4) * Math.sin(z * 0.7 - x * 0.3)
  const rolling =
    0.32 * Math.sin(x * 0.11 + 0.8) * Math.cos(z * 0.13 - 0.4) +
    0.18 * Math.sin(x * 0.23 + z * 0.17) +
    0.22 * Math.max(0, Math.sin(-x * 0.05 - z * 0.06 + 1.6))
  let h = micro + rolling * open * 1.25

  // River channel: sloping banks down to the bed.
  const d = Math.abs(riverOffset(x, z))
  const half = RIVER.width / 2
  const channel = smoothstep(half + 4.5, half - 2, d)
  h = h * (1 - channel) + RIVER.bedDepth * channel
  return h
}

/** Clamp a point to the plinth area (used to keep the orbit target on the model). */
export function clampToWorld(x: number, z: number, margin = 0): [number, number] {
  return [clamp(x, WORLD.minX + margin, WORLD.maxX - margin), clamp(z, WORLD.minZ + margin, WORLD.maxZ - margin)]
}

export function isInRiver(x: number, z: number, extra = 0) {
  return Math.abs(riverOffset(x, z)) < RIVER.width / 2 + extra
}
