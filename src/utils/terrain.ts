import { clamp, smoothstep } from './math'

/**
 * World conventions: metres, ground at Y=0, +Z points "south" toward the default
 * camera, +X points "east" toward the Zhaiyq river.
 */
export const WORLD = {
  minX: -33,
  maxX: 36.5,
  minZ: -23.5,
  maxZ: 22.5,
  /** Depth of the diorama plinth below the ground surface. */
  plinthDepth: 2.6,
} as const

export const RIVER = {
  width: 6.2,
  waterLevel: -0.3,
  bedDepth: -0.95,
} as const

/** Centre line of the river (x as a function of z). Gentle meanders. */
export function riverCenterX(z: number) {
  return 30.2 + 0.35 * Math.sin(z * 0.09 + 0.4) + 0.2 * Math.sin(z * 0.21 + 1.1)
}

/** Signed distance (in X) from the river centre line; negative = town side. */
export function riverOffset(x: number, z: number) {
  return x - riverCenterX(z)
}

/** 0 inside the settlement core, 1 in the open steppe around it. */
export function openLandMask(x: number, z: number) {
  // The town fills most of the board (as in the reference diorama); only the
  // western margin, the bottom-left corner and the strip by the river are open.
  const west = smoothstep(-28, -31, x)
  const corner = smoothstep(-12, -16, x) * smoothstep(10, 13, z)
  const north = smoothstep(-20.5, -22.5, z)
  return clamp(Math.max(west, corner, north), 0, 1)
}

/** Height of the ground surface at (x, z). Deterministic and cheap. */
export function terrainHeight(x: number, z: number) {
  const open = openLandMask(x, z)
  const micro = 0.035 * Math.sin(x * 0.9 + z * 0.4) * Math.sin(z * 0.7 - x * 0.3)
  const rolling =
    0.32 * Math.sin(x * 0.11 + 0.8) * Math.cos(z * 0.13 - 0.4) +
    0.18 * Math.sin(x * 0.23 + z * 0.17) +
    0.22 * Math.max(0, Math.sin(-x * 0.05 - z * 0.06 + 1.6))
  // A model-maker's board is nearly flat: only faint undulation, a little more in the open.
  let h = micro + rolling * (0.12 + 0.18 * open)

  // River channel: short sloping banks down to the bed.
  const d = Math.abs(riverOffset(x, z))
  const half = RIVER.width / 2
  const channel = smoothstep(half + 0.9, half - 0.7, d)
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
