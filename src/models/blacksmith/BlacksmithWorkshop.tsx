import type { Builder } from '../../utils/builder'
import { Built, useBuilt } from '../shared/Built'
import { CutawayRoof } from '../shared/Cutaway'
import { Fire } from '../shared/Fire'
import { archWall, door, poleRoof, post, wall } from '../shared/parts'
import { basket, cartWheel, firewood, table } from '../shared/props'

const FORGE = { x: 1.4, z: -2.2 }

function tools(b: Builder) {
  // Rack on the back wall with tongs and hammers.
  b.beam('timberDark', [-2.4, 1.95, -2.7], [0, 1.95, -2.7], 0.05)
  for (let i = 0; i < 6; i++) {
    const x = -2.2 + i * 0.4
    if (i % 2 === 0) {
      // Tongs: two long jaws, slightly splayed.
      b.box('iron', [x - 0.03, 1.55, -2.66], [0.03, 0.75, 0.025], { rot: [0, 0, 0.05] })
      b.box('iron', [x + 0.03, 1.55, -2.66], [0.03, 0.75, 0.025], { rot: [0, 0, -0.05] })
    } else {
      // Hammer hanging head-down.
      b.box('timber', [x, 1.68, -2.66], [0.04, 0.5, 0.04], { grain: 'y' })
      b.box('iron', [x, 1.4, -2.66], [0.2, 0.09, 0.09], { bevel: 0.01 })
    }
  }
}

function anvil(b: Builder, x: number, z: number) {
  b.cylinder('timberDark', [x, 0.28, z], 0.3, 0.36, 0.56, { segments: 12 })
  b.box('iron', [x, 0.64, z], [0.32, 0.16, 0.2], { bevel: 0.02 })
  b.box('iron', [x, 0.76, z], [0.24, 0.1, 0.14])
  b.box('iron', [x - 0.04, 0.86, z], [0.5, 0.1, 0.2], { bevel: 0.015 })
  b.cylinder('iron', [x + 0.35, 0.86, z], 0.0, 0.08, 0.32, { rot: [0, 0, -Math.PI / 2], segments: 8 })
  // Hammer and a bar resting on the anvil.
  b.box('timber', [x - 0.1, 0.94, z + 0.1], [0.06, 0.04, 0.36], { rot: 0.4, grain: 'z' })
  b.box('iron', [x - 0.02, 0.95, z - 0.05], [0.12, 0.07, 0.07], { rot: 0.4 })
  b.box('ember', [x + 0.08, 0.93, z + 0.02], [0.22, 0.03, 0.04], { rot: -0.3 })
}

function forge(b: Builder) {
  const { x, z } = FORGE
  b.box('stone', [x, 0.8, z - 0.2], [1.9, 1.6, 0.9], { bevel: 0.05 })
  archWall(b, 'stone', [x, 0, z + 0.4], 0, { width: 1.9, height: 1.6, depth: 0.4, openW: 0.8, springH: 0.72 })
  b.box('void', [x, 0.75, z + 0.18], [0.8, 0.9, 0.05])
  b.box('ember', [x, 0.48, z + 0.38], [0.7, 0.09, 0.42])
  b.box('adobeWarm', [x, 1.66, z + 0.05], [2.05, 0.14, 1.35], { bevel: 0.04 })
  // Clay hood narrowing into a stack that rises through the roof.
  b.cylinder('adobeWarm', [x, 2.2, z - 0.05], 0.42, 0.95, 1.0, { segments: 4, rot: Math.PI / 4 })
  b.box('adobeWarm', [x, 3.25, z - 0.05], [0.58, 1.3, 0.58], { bevel: 0.05 })
  b.box('void', [x, 3.91, z - 0.05], [0.34, 0.04, 0.34])
  // Bellows: leather wedge with timber boards and a nozzle into the hearth.
  b.box('timberDark', [x + 1.45, 0.62, z + 0.1], [0.95, 0.05, 0.55], { rot: [0, 0, 0.12], grain: 'x' })
  b.box('leather', [x + 1.45, 0.5, z + 0.1], [0.9, 0.18, 0.5], { rot: [0, 0, 0.06], bevel: 0.06 })
  b.box('timberDark', [x + 1.45, 0.38, z + 0.1], [0.95, 0.05, 0.55], { grain: 'x' })
  b.beam('iron', [x + 0.95, 0.45, z + 0.1], [x + 0.7, 0.5, z + 0.1], 0.04)
  b.cylinder('stone', [x + 1.45, 0.17, z + 0.1], 0.3, 0.35, 0.34, { segments: 8 })
}

function buildBlacksmith(b: Builder) {
  // Packed-earth floor.
  b.box('adobeWarm', [0, -0.12, 0], [8.6, 0.3, 6.6], { bevel: 0.08 })
  // Back wall, enclosed storeroom on the left, low stone-and-adobe wall on the right.
  wall(b, 'mudbrick', [-4.2, -3], [4.2, -3], 2.75, 0.45, { seed: 21 })
  wall(b, 'mudbrick', [-4, -2.8], [-4, 1.4], 2.75, 0.45, { seed: 22 })
  wall(b, 'mudbrick', [-1.7, -2.8], [-1.7, 1.4], 2.6, 0.38, { seed: 23 })
  wall(b, 'mudbrick', [-4.2, 1.4], [-1.5, 1.4], 2.6, 0.38, { seed: 24 })
  wall(b, 'stone', [4, -2.8], [4, 0.9], 0.6, 0.5, { seed: 25, weathered: false })
  wall(b, 'mudbrick', [4, -2.8], [4, 0.9], 1.35, 0.42, { y0: 0.6, seed: 26 })
  door(b, [-2.85, 0, 1.62], 0, 0.95, 1.85)
  // Front posts and timber pole roof.
  for (const x of [-0.5, 1.8, 3.95]) post(b, x, 2.95, 2.5)
  poleRoof(b, 8.8, 6.6, 2.92, 2.5, 4, 'frame')
  forge(b)
  anvil(b, 0.55, 0.35)
  tools(b)
  table(b, [-0.75, 0, -2.25], 0, 1.4, 0.6, 0.78)
  for (let i = 0; i < 4; i++) b.box('iron', [-1.2 + i * 0.28, 0.83, -2.2 + (i % 2) * 0.1], [0.06, 0.04, 0.42], { rot: 0.1 * i })
  // Quench barrel.
  b.cylinder('timberDark', [2.55, 0.32, 1.0], 0.3, 0.27, 0.64, { segments: 14 })
  b.cylinder('void', [2.55, 0.62, 1.0], 0.26, 0.26, 0.04, { segments: 14 })
  for (const y of [0.12, 0.52]) b.cylinder('iron', [2.55, y, 1.0], 0.305, 0.305, 0.04, { segments: 14, open: true })
  basket(b, [3.3, 0, -2.2], 0.28, 0.36, 'void')
  basket(b, [3.35, 0, -1.5], 0.24, 0.3, 'void')
  // Iron bar stock leaning on the right wall.
  for (let i = 0; i < 4; i++) b.box('iron', [3.7, 0.7, -0.4 + i * 0.12], [0.04, 1.4, 0.04], { rot: [0.05 * i, 0, 0.18] })
  cartWheel(b, [-3.1, 0.56, 1.95], [-0.22, 0.1, 0])
  firewood(b, [-4.75, -0.05, -0.8], 0, 1.8, 3, 31)
}

/** 02 — Blacksmith workshop (Темір ұстаханасы). */
export function BlacksmithWorkshop() {
  const parts = useBuilt(buildBlacksmith)
  return (
    <group>
      <Built parts={parts} />
      <CutawayRoof
        id="blacksmith"
        build={(b) => {
          poleRoof(b, 8.8, 6.6, 2.92, 2.5, 4, 'cover')
          // Reed matting and a mud screed laid over the poles.
          b.box('adobe', [0, 2.9, 0], [8.7, 0.2, 6.5], { rot: [Math.atan2(0.42, 6.6), 0, 0], bevel: 0.08 })
        }}
      />
      <Fire position={[FORGE.x, 0.52, FORGE.z + 0.4]} scale={1.1} intensity={3.5} seed={1} />
    </group>
  )
}
