import type { Builder } from '../../utils/builder'
import { Built, useBuilt } from '../shared/Built'
import { CutawayRoof } from '../shared/Cutaway'
import { Fire } from '../shared/Fire'
import { archWall, post, thatchRoof, wall } from '../shared/parts'
import { basket, bench, pot, potCluster, shelves, table } from '../shared/props'

/** Beehive kiln standing in the yard, in front of the workshop (as on the reference model). */
const KILN = { x: -2.6, z: 5.6, r: 1.45 }

function kiln(b: Builder) {
  const { x, z, r } = KILN
  b.cylinder('domePlaster', [x, 0.3, z], r * 1.02, r * 1.1, 0.6, { segments: 22 })
  b.sphere('domePlaster', [x, 0.6, z], r, { scale: [1, 1.05, 1], widthSegments: 26, heightSegments: 12 })
  b.cylinder('domePlaster', [x, 0.6 + r * 1.05, z], 0.2, 0.26, 0.14, { segments: 12 })
  b.cylinder('void', [x, 0.66 + r * 1.05, z], 0.13, 0.13, 0.04, { segments: 12 })
  // Stoking mouth: a small arched opening in a thickened collar, with live embers.
  archWall(b, 'domePlaster', [x, 0, z + r * 0.92], 0, { width: 1.1, height: 1.05, depth: 0.42, openW: 0.55, springH: 0.42 })
  b.box('void', [x, 0.45, z + r * 0.78], [0.55, 0.8, 0.06])
  b.box('ember', [x, 0.14, z + r * 0.86], [0.42, 0.08, 0.3])
  // A few vessels stacked beside the kiln, waiting for firing.
  potCluster(b, [x - 0.4, 0, z + 2.3], 5, 51, 0.5)
}

function wheel(b: Builder, x: number, z: number) {
  b.cylinder('timberDark', [x, 0.12, z], 0.46, 0.46, 0.08, { segments: 18 })
  b.cylinder('timber', [x, 0.42, z], 0.04, 0.04, 0.6, { segments: 6 })
  b.cylinder('timber', [x, 0.73, z], 0.26, 0.26, 0.05, { segments: 16 })
  b.sphere('clayBuff', [x, 0.75, z], 0.13, { scale: [1, 1.2, 1], thetaLength: Math.PI / 2 })
  b.box('timber', [x, 0.42, z - 0.7], [0.75, 0.08, 0.38], { bevel: 0.02, grain: 'x' })
  for (const sx of [-0.3, 0.3]) b.box('timberDark', [x + sx, 0.2, z - 0.7], [0.07, 0.4, 0.3])
}

function buildPottery(b: Builder) {
  b.box('adobeWarm', [0, -0.12, 0], [9.2, 0.3, 7.4], { bevel: 0.08 })
  wall(b, 'mudbrick', [-4.5, -3], [4.5, -3], 2.85, 0.45, { seed: 41 })
  wall(b, 'mudbrick', [-4.3, -2.8], [-4.3, 0.6], 2.85, 0.45, { seed: 42 })
  wall(b, 'mudbrick', [-4.3, 0.6], [-4.3, 2.3], 1.55, 0.45, { seed: 43 })
  wall(b, 'mudbrick', [4.3, -2.8], [4.3, 0.2], 2.6, 0.45, { seed: 44 })
  for (const x of [-2.1, 0.7, 3.4]) post(b, x, 2.85, 2.45)
  b.beam('timberDark', [-4.4, 2.42, 2.85], [4.4, 2.42, 2.85], 0.1)
  thatchRoof(b, 9.4, 6.6, 3.05, 2.5, { seed: 44, only: 'frame' })
  kiln(b)
  shelves(b, [-2.1, 0, -2.55], 0, 2.6, 1.95, 3, 9)
  shelves(b, [-3.85, 0, -0.6], Math.PI / 2, 1.8, 1.6, 3, 10)
  shelves(b, [2.2, 0, -2.55], 0, 3.2, 1.95, 3, 11)
  wheel(b, 0.4, 6.9)
  table(b, [1.9, 0, 1.6], 0.15, 1.3, 0.6, 0.72)
  for (let i = 0; i < 4; i++) pot(b, i % 2 ? 'bowl' : 'jug', [1.5 + i * 0.27, 0.76, 1.6 + (i % 2) * 0.12], 0.75, 'clayBuff')
  // Rows of freshly thrown vessels drying in the sun along the east side of the yard.
  for (let row = 0; row < 3; row++)
    for (let i = 0; i < 7; i++) {
      const kind = row === 1 ? 'jar' : i % 2 ? 'jug' : 'jar'
      pot(b, kind, [4.2 + row * 0.75, 0, 3.6 + i * 0.72], 0.85 + ((i + row) % 3) * 0.08, (i + row) % 4 === 0 ? 'clayBuff' : 'clay')
    }
  // Low drying bench with bowls in front of the shed.
  bench(b, [0.9, 0, 4.3], 0, 2.2, 0.4)
  for (let i = 0; i < 5; i++) pot(b, 'bowl', [0.0 + i * 0.45, 0.4, 4.3], 0.8, i % 2 ? 'clayBuff' : 'clay')
  // Raw clay heap, water trough and drying vessels in the yard.
  b.sphere('clayBuff', [-2.7, 0, 1.6], 0.55, { scale: [1.2, 0.55, 1], widthSegments: 14, heightSegments: 6 })
  b.box('timberDark', [-1.6, 0.18, 2.4], [1.2, 0.34, 0.45], { bevel: 0.03, grain: 'x' })
  b.box('glaze', [-1.6, 0.33, 2.4], [1.05, 0.04, 0.32])
  potCluster(b, [-3.3, 0, 3.2], 6, 52, 0.7, true)
  potCluster(b, [1.2, 0, 3.4], 6, 53, 0.8)
  pot(b, 'khum', [3.6, 0, 2.5], 1.05)
  pot(b, 'khum', [3.2, 0, 1.6], 0.9, 'clayBuff')
  basket(b, [3.6, 0, 0.9], 0.3, 0.34, 'clayBuff')
}

/** 04 — Pottery workshop (Қыш шеберханасы). */
export function PotteryWorkshop() {
  const parts = useBuilt(buildPottery)
  return (
    <group>
      <Built parts={parts} />
      <CutawayRoof id="pottery" build={(b) => thatchRoof(b, 9.4, 6.6, 3.05, 2.5, { seed: 44, only: 'cover' })} />
      <Fire position={[KILN.x, 0.18, KILN.z + KILN.r * 0.92]} scale={0.8} intensity={2.4} seed={2} />
    </group>
  )
}
