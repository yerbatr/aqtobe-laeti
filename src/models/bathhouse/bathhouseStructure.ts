import * as THREE from 'three'
import type { Builder } from '../../utils/builder'
import { archWall, wall, wallSlot } from '../shared/parts'

/**
 * Bathhouse shell — local coordinates, origin at the compound centre, front = +Z.
 * Compound 15 × 13 m. Dimensions are composition assumptions, not survey data.
 */
export const BATH = {
  w: 15,
  d: 13,
  perimeterH: 1.45,
  perimeterT: 0.45,
  gateX: -4,
  hall: { x0: -6.6, x1: 0.4, z0: -6, z1: -0.4, h: 3.0 },
  room: { x0: 0.4, x1: 6.6, z0: -6, z1: -0.7, h: 2.7 },
  vestibule: { x0: -6.6, x1: -1.4, z0: -0.4, z1: 3.6, h: 2.5 },
  dome1: { x: -3.1, z: -3.2, r: 2.7, y: 3.35 },
  dome2: { x: 3.5, z: -3.35, r: 2.35, y: 3.0 },
  chimney: { x: -0.35, z: -5.55, size: 0.95, h: 7.1 },
  pool: { x: 3.5, z: 2.5, w: 4.2, d: 3.2 },
} as const

const DOME_SQUASH = 0.82

/** Brick wall run with a neat projecting coping course (no adobe-style weathering). */
function brickRun(b: Builder, from: [number, number], to: [number, number], h: number, t: number) {
  wall(b, 'brick', from, to, h, t, { weathered: false, bevel: 0.03 })
  const dx = to[0] - from[0]
  const dz = to[1] - from[1]
  const len = Math.hypot(dx, dz)
  b.box('brickDark', [(from[0] + to[0]) / 2, h + 0.06, (from[1] + to[1]) / 2], [len + 0.08, 0.12, t + 0.1], { rot: -Math.atan2(dz, dx), bevel: 0.02 })
}

function block(b: Builder, r: { x0: number; x1: number; z0: number; z1: number; h: number }) {
  const w = r.x1 - r.x0
  const d = r.z1 - r.z0
  const cx = (r.x0 + r.x1) / 2
  const cz = (r.z0 + r.z1) / 2
  b.box('brick', [cx, (r.h - 0.3) / 2, cz], [w, r.h + 0.3, d], { bevel: 0.04 })
  // Roof terrace and coping.
  b.box('brickFloor', [cx, r.h + 0.02, cz], [w - 0.2, 0.06, d - 0.2])
  for (const [fx, fz, tx, tz] of [
    [r.x0, r.z0, r.x1, r.z0],
    [r.x0, r.z1, r.x1, r.z1],
    [r.x0, r.z0, r.x0, r.z1],
    [r.x1, r.z0, r.x1, r.z1],
  ])
    b.box('brickDark', [(fx + tx) / 2, r.h + 0.12, (fz + tz) / 2], [Math.abs(tx - fx) + 0.24, 0.2, Math.abs(tz - fz) + 0.24], { bevel: 0.03 })
  // A stringcourse halfway up adds a horizontal masonry rhythm.
  b.box('brickDark', [cx, r.h * 0.55, cz], [w + 0.06, 0.1, d + 0.06], { bevel: 0.02 })
}

function dome(b: Builder, x: number, z: number, y: number, r: number, ring: number, seed: number) {
  // Brick drum, then a lime-plastered shell (pale, as on the reference model).
  b.cylinder('brickDark', [x, y - 0.18, z], r + 0.12, r + 0.18, 0.36, { segments: 28 })
  b.sphere('domePlaster', [x, y, z], r, { scale: [1, DOME_SQUASH, 1], widthSegments: 32, heightSegments: 14 })
  // Light/steam holes: one at the crown and a ring around it, with a second
  // looser ring lower down — the pierced-dome pattern of Central Asian baths.
  const hole = (elevDeg: number, az: number, size: number) => {
    const elev = (elevDeg * Math.PI) / 180
    const nx = Math.cos(elev) * Math.cos(az)
    const ny = Math.sin(elev)
    const nz = Math.cos(elev) * Math.sin(az)
    const n = new THREE.Vector3(nx, ny / DOME_SQUASH, nz).normalize()
    const q = new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), n)
    const px = x + nx * r
    const py = y + ny * r * DOME_SQUASH
    const pz = z + nz * r
    b.cylinder('domePlaster', [px, py, pz], size + 0.06, size + 0.09, 0.08, { rot: q, segments: 12 })
    b.cylinder('void', [px + n.x * 0.02, py + n.y * 0.02, pz + n.z * 0.02], size, size, 0.09, { rot: q, segments: 12 })
  }
  hole(90, 0, 0.2)
  for (let i = 0; i < ring; i++) hole(58, (i / ring) * Math.PI * 2 + seed, 0.17)
}

export function buildBathhouseStructure(b: Builder) {
  const { w, d, perimeterH: ph, perimeterT: pt } = BATH
  const x0 = -w / 2
  const x1 = w / 2
  const z0 = -d / 2
  const z1 = d / 2

  // Brick-paved compound floor on a low plinth.
  b.box('brickFloor', [0, -0.12, 0], [w + 0.7, 0.36, d + 0.7], { bevel: 0.05 })

  // Perimeter wall with gate gap and corner piers.
  brickRun(b, [x0 - pt / 2, z0], [x1 + pt / 2, z0], ph, pt)
  brickRun(b, [x0, z0 + pt / 2], [x0, z1 - pt / 2], ph, pt)
  brickRun(b, [x1, z0 + pt / 2], [x1, z1 - pt / 2], ph, pt)
  const gateHalf = 1.25
  brickRun(b, [x0 - pt / 2, z1], [BATH.gateX - gateHalf, z1], ph, pt)
  brickRun(b, [BATH.gateX + gateHalf, z1], [x1 + pt / 2, z1], ph, pt)
  for (const [px, pz] of [
    [x0, z0],
    [x1, z0],
    [x0, z1],
    [x1, z1],
    [BATH.gateX - gateHalf - 0.2, z1],
    [BATH.gateX + gateHalf + 0.2, z1],
  ]) {
    b.box('brick', [px, (ph + 0.5) / 2 - 0.15, pz], [0.7, ph + 0.5, 0.7], { bevel: 0.04 })
    b.box('brickDark', [px, ph + 0.42, pz], [0.82, 0.14, 0.82], { bevel: 0.03 })
  }
  // Small square openings in the perimeter wall.
  for (const sx of [-1.5, 2.5, 5.5]) wallSlot(b, [sx, 0.95, z1 + pt / 2 + 0.01], 0, 0.24, 0.24)
  for (const sz of [-3.5, 0.5, 3.5]) wallSlot(b, [x1 + pt / 2 + 0.01, 0.95, sz], Math.PI / 2, 0.24, 0.24)

  // Domed hall, cutaway bathing room and vestibule.
  block(b, BATH.hall)
  const room = BATH.room
  // The bathing room is built from separate walls so its front can open as a large arch.
  b.box('brick', [(room.x0 + room.x1) / 2, (room.h - 0.3) / 2, room.z0 + 0.25], [room.x1 - room.x0, room.h + 0.3, 0.5], { bevel: 0.04 })
  b.box('brick', [room.x1 - 0.25, (room.h - 0.3) / 2, (room.z0 + room.z1) / 2], [0.5, room.h + 0.3, room.z1 - room.z0], { bevel: 0.04 })
  b.box('brick', [(room.x0 + room.x1) / 2, room.h + 0.02, (room.z0 + room.z1) / 2], [room.x1 - room.x0, 0.36, room.z1 - room.z0], { bevel: 0.04 })
  b.box('plaster', [(room.x0 + room.x1) / 2, room.h - 0.17, (room.z0 + room.z1) / 2 + 0.1], [room.x1 - room.x0 - 0.9, 0.02, room.z1 - room.z0 - 0.6])
  // Tall arched front (iwan-like) revealing the interior.
  archWall(b, 'brick', [(room.x0 + room.x1) / 2 + 0.05, -0.1, room.z1 - 0.05], 0, {
    width: room.x1 - room.x0 + 0.1,
    height: 3.75,
    depth: 0.55,
    openW: 3.7,
    springH: 1.75,
    pointed: 0.25,
  })
  // Recessed outer arch ring for depth.
  archWall(b, 'brickDark', [(room.x0 + room.x1) / 2 + 0.05, -0.1, room.z1 + 0.26], 0, {
    width: 4.5,
    height: 3.55,
    depth: 0.08,
    openW: 3.7,
    springH: 1.75,
    pointed: 0.25,
  })
  b.box('brickDark', [(room.x0 + room.x1) / 2 + 0.05, 3.76, room.z1 - 0.05], [room.x1 - room.x0 + 0.3, 0.16, 0.7], { bevel: 0.03 })
  // Floor and lining of the bathing room (plaster) so the cutaway reads as an interior.
  b.box('plaster', [(room.x0 + room.x1) / 2, 0.08, (room.z0 + room.z1) / 2], [room.x1 - room.x0 - 0.6, 0.06, room.z1 - room.z0 - 0.5])
  b.box('plaster', [(room.x0 + room.x1) / 2 - 0.2, 1.3, room.z0 + 0.52], [room.x1 - room.x0 - 1.4, 2.4, 0.04])

  block(b, BATH.vestibule)

  dome(b, BATH.dome1.x, BATH.dome1.z, BATH.dome1.y, BATH.dome1.r, 7, 0.3)
  dome(b, BATH.dome2.x, BATH.dome2.z, BATH.dome2.y, BATH.dome2.r, 6, 1.1)

  // Entrance portal (pishtaq) on the vestibule front.
  const v = BATH.vestibule
  const px = (v.x0 + v.x1) / 2
  archWall(b, 'brick', [px, -0.1, v.z1 + 0.22], 0, { width: 3.1, height: 3.45, depth: 0.5, openW: 1.35, springH: 1.65, pointed: 0.18 })
  archWall(b, 'brickDark', [px, -0.1, v.z1 + 0.5], 0, { width: 2.2, height: 2.9, depth: 0.08, openW: 1.35, springH: 1.65, pointed: 0.18 })
  b.box('void', [px, 1.1, v.z1 + 0.02], [1.35, 2.4, 0.06])
  b.box('brickDark', [px, 3.15, v.z1 + 0.5], [2.6, 0.38, 0.1], { bevel: 0.02 })
  b.box('plaster', [px, 3.15, v.z1 + 0.56], [2.2, 0.22, 0.02])
  b.box('brickDark', [px, 3.5, v.z1 + 0.22], [3.3, 0.14, 0.64], { bevel: 0.03 })
  for (const sx of [-0.88, 0.88]) {
    b.cylinder('brickDark', [px + sx, 0.85, v.z1 + 0.5], 0.09, 0.1, 1.7, { segments: 10 })
    b.box('brickDark', [px + sx, 1.74, v.z1 + 0.5], [0.26, 0.1, 0.2])
  }
  // Steps up to the portal.
  b.box('stone', [px, 0.02, v.z1 + 0.95], [2, 0.16, 0.6], { bevel: 0.03 })

  // Chimney rising behind the domes, with corbelled cap and smoke opening.
  const c = BATH.chimney
  b.box('brick', [c.x, c.h / 2 - 0.2, c.z], [c.size, c.h + 0.4, c.size], { bevel: 0.03 })
  b.box('brickDark', [c.x, c.h - 0.25, c.z], [c.size + 0.2, 0.18, c.size + 0.2], { bevel: 0.03 })
  b.box('brick', [c.x, c.h + 0.05, c.z], [c.size + 0.06, 0.4, c.size + 0.06], { bevel: 0.03 })
  b.box('brickDark', [c.x, c.h + 0.3, c.z], [c.size + 0.24, 0.12, c.size + 0.24], { bevel: 0.03 })
  b.box('void', [c.x, c.h + 0.33, c.z], [c.size - 0.35, 0.08, c.size - 0.35])
  for (const y of [4.6, 5.8]) b.box('void', [c.x, y, c.z + c.size / 2 + 0.01], [0.16, 0.36, 0.04])

  // Small windows / light slots in the outer walls of the hall and room.
  for (const sz of [-4.6, -2]) wallSlot(b, [BATH.hall.x0 - 0.01, 1.9, sz], -Math.PI / 2, 0.32, 0.5)
  for (const sz of [-4.5, -2.4]) wallSlot(b, [BATH.room.x1 + 0.01, 1.8, sz], Math.PI / 2, 0.32, 0.5)
  wallSlot(b, [-5.5, 1.6, BATH.vestibule.z1 + 0.01], 0, 0.3, 0.45)
}
