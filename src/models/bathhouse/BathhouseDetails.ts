import type { Builder } from '../../utils/builder'
import { archWall } from '../shared/parts'
import { bench, firewood, pot, potCluster } from '../shared/props'
import { BATH } from './bathhouseStructure'

/** Pool, interior furnishings and props for the bathhouse. */
export function buildBathhouseDetails(b: Builder) {
  const { pool, room } = BATH

  // Open basin: brick rim, glazed lining, steps on the near side.
  const rimT = 0.3
  const rimH = 0.42
  const px0 = pool.x - pool.w / 2
  const px1 = pool.x + pool.w / 2
  const pz0 = pool.z - pool.d / 2
  const pz1 = pool.z + pool.d / 2
  b.box('brick', [pool.x, rimH / 2 - 0.1, pz0], [pool.w + rimT, rimH + 0.2, rimT], { bevel: 0.03 })
  b.box('brick', [pool.x, rimH / 2 - 0.1, pz1], [pool.w + rimT, rimH + 0.2, rimT], { bevel: 0.03 })
  b.box('brick', [px0, rimH / 2 - 0.1, pool.z], [rimT, rimH + 0.2, pool.d - rimT], { bevel: 0.03 })
  b.box('brick', [px1, rimH / 2 - 0.1, pool.z], [rimT, rimH + 0.2, pool.d - rimT], { bevel: 0.03 })
  for (const [x, z, w, d] of [
    [pool.x, pz0, pool.w + rimT + 0.1, rimT + 0.1],
    [pool.x, pz1, pool.w + rimT + 0.1, rimT + 0.1],
    [px0, pool.z, rimT + 0.1, pool.d + 0.2],
    [px1, pool.z, rimT + 0.1, pool.d + 0.2],
  ])
    b.box('stone', [x, rimH + 0.13, z], [w, 0.08, d], { bevel: 0.02 })
  b.box('glaze', [pool.x, 0.09, pool.z], [pool.w - rimT, 0.06, pool.d - rimT])
  b.box('plaster', [pool.x, 0.22, pz0 + rimT / 2 + 0.01], [pool.w - rimT, 0.3, 0.02])
  b.box('plaster', [px0 + rimT / 2 + 0.01, 0.22, pool.z], [0.02, 0.3, pool.d - rimT])
  b.box('plaster', [px1 - rimT / 2 - 0.01, 0.22, pool.z], [0.02, 0.3, pool.d - rimT])
  b.box('plaster', [pool.x, 0.22, pz1 - rimT / 2 - 0.01], [pool.w - rimT, 0.3, 0.02])
  for (let i = 0; i < 2; i++) b.box('stone', [px0 + 0.75, 0.14 + i * 0.12, pz1 - 0.35 - i * 0.3], [1, 0.12, 0.4], { bevel: 0.02 })

  // Bathing room interior: stepped bench (sufa), small hot basin, a niche and vessels.
  const rcx = (room.x0 + room.x1) / 2
  b.box('plaster', [rcx, 0.25, room.z0 + 1.0], [room.x1 - room.x0 - 1.2, 0.4, 0.9], { bevel: 0.05 })
  b.box('plaster', [room.x1 - 1.05, 0.25, (room.z0 + room.z1) / 2 + 0.6], [0.9, 0.4, 2.2], { bevel: 0.05 })
  b.box('stone', [rcx - 0.4, 0.15, -2.4], [1.6, 0.24, 1.2], { bevel: 0.04 })
  b.box('glaze', [rcx - 0.4, 0.2, -2.4], [1.25, 0.2, 0.9])
  archWall(b, 'brickDark', [rcx - 1.2, 0.8, room.z0 + 0.54], 0, { width: 1.0, height: 1.3, depth: 0.04, openW: 0.6, springH: 0.7 })
  b.box('void', [rcx - 1.2, 1.3, room.z0 + 0.52], [0.6, 0.98, 0.02])
  pot(b, 'jug', [rcx - 1.2, 0.82, room.z0 + 0.58], 0.9)
  potCluster(b, [rcx + 1.2, 0.46, room.z0 + 1.0], 4, 41, 0.55)
  pot(b, 'bowl', [rcx - 0.4, 0.5, room.z0 + 1.0], 1.1, 'glaze')

  // Benches, towel rail and vessels around the basin.
  bench(b, [6.55 - 0.9, 0.06, 2.5], Math.PI / 2, 2.4)
  bench(b, [pool.x, 0.06, pz1 + 1.1], 0, 2.2)
  potCluster(b, [1.0, 0.06, 4.9], 5, 17, 0.6, true)
  pot(b, 'khum', [6.3, 0.06, 5.6], 1)
  pot(b, 'khum', [6.6, 0.06, 4.8], 0.85, 'clayBuff')
  b.beam('timber', [-0.8, 1.0, 5.9], [1.6, 1.0, 5.9], 0.035)
  for (const x of [-0.8, 1.6]) b.beam('timberDark', [x, 0, 5.9], [x, 1.05, 5.9], 0.04)
  b.box('textileBlue', [0.2, 0.75, 5.9], [1.1, 0.5, 0.02])
  b.box('textileRed', [1.2, 0.8, 5.9], [0.5, 0.42, 0.02])

  // Fuel for the furnace, stacked outside the east wall.
  firewood(b, [8.4, -0.05, -3.2], Math.PI / 2, 2.2, 3, 12)
  firewood(b, [8.4, -0.05, -0.6], Math.PI / 2, 1.6, 2, 13)
}
