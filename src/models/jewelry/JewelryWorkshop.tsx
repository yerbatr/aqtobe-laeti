import * as THREE from 'three'
import type { Builder } from '../../utils/builder'
import { mulberry32 } from '../../utils/math'
import { Built, useBuilt } from '../shared/Built'
import { CutawayRoof } from '../shared/Cutaway'
import { awning, door, flatRoof, latticeWindow, post, wall } from '../shared/parts'
import { chest, pot, rug, table } from '../shared/props'

const FRONT_Z = 1.6
const H = 2.9

/** Tray of small ornaments. Props are slightly enlarged so they read at diorama scale. */
function tray(b: Builder, x: number, y: number, z: number, seed: number) {
  const rand = mulberry32(seed)
  b.box('timberDark', [x, y + 0.015, z], [0.42, 0.03, 0.3], { bevel: 0.008 })
  b.box('textileRed', [x, y + 0.032, z], [0.38, 0.005, 0.26])
  for (let i = 0; i < 6; i++) {
    const px = x - 0.13 + (i % 3) * 0.13
    const pz = z - 0.06 + Math.floor(i / 3) * 0.12
    const metal = rand() > 0.35 ? 'gold' : 'silver'
    if (rand() > 0.45) b.add(metal, new THREE.TorusGeometry(0.035, 0.011, 6, 14), [px, y + 0.045, pz], [Math.PI / 2, 0, 0])
    else b.cylinder(metal, [px, y + 0.042, pz], 0.04, 0.04, 0.012, { segments: 12 })
  }
}

function buildJewelry(b: Builder) {
  b.box('adobeWarm', [0, -0.12, -0.2], [7.8, 0.3, 7.2], { bevel: 0.08 })
  b.box('brickFloor', [0, 0.06, 2.55], [6.8, 0.14, 1.9], { bevel: 0.03 })
  // Shell: back and side walls; the front is pierced by a door and a wide stall window.
  wall(b, 'mudbrick', [-3.5, -3], [3.5, -3], H, 0.45, { seed: 31 })
  wall(b, 'mudbrick', [-3.3, -2.8], [-3.3, FRONT_Z - 0.2], H, 0.45, { seed: 32 })
  wall(b, 'mudbrick', [3.3, -2.8], [3.3, FRONT_Z - 0.2], H, 0.45, { seed: 33 })
  const fz = FRONT_Z
  wall(b, 'mudbrick', [-3.52, fz], [-2.65, fz], H, 0.45, { seed: 34 })
  b.box('mudbrick', [-2.1, 2.62, fz], [1.1, 0.56, 0.45])
  wall(b, 'mudbrick', [-1.55, fz], [-0.35, fz], H, 0.45, { seed: 35 })
  b.box('mudbrick', [1.15, 0.38, fz], [3.0, 0.98, 0.45])
  b.box('mudbrick', [1.15, 2.47, fz], [3.0, 0.86, 0.45])
  wall(b, 'mudbrick', [2.65, fz], [3.52, fz], H, 0.45, { seed: 36 })
  door(b, [-2.1, 0.1, fz + 0.04], 0, 0.95, 1.95)
  latticeWindow(b, [-0.95, 1.55, fz + 0.24], 0, 0.55, 0.55)
  // Stall window: counter, inner display shelf and a dim interior.
  b.box('timber', [1.15, 0.92, fz + 0.12], [3.2, 0.08, 0.75], { bevel: 0.02, grain: 'x' })
  b.box('timberDark', [1.15, 2.07, fz + 0.15], [3.25, 0.14, 0.6], { grain: 'x' })
  b.box('plaster', [0, 1.4, -2.74], [6.1, 2.6, 0.04])
  b.box('timber', [1.15, 1.35, -2.55], [2.8, 0.05, 0.35], { grain: 'x' })
  for (let i = 0; i < 6; i++) pot(b, i % 2 ? 'jug' : 'bowl', [0 + i * 0.45, 1.38, -2.55], 0.65, i % 3 === 0 ? 'gold' : i % 3 === 1 ? 'silver' : 'glaze')
  b.box('textileBlue', [-1.6, 1.4, -2.7], [1.2, 1.5, 0.02])
  tray(b, 0.6, 0.96, fz + 0.15, 3)
  tray(b, 1.6, 0.96, fz + 0.15, 4)
  // Porch: posts, beam, sagging cloth awning and hanging pendants.
  for (const x of [-3.1, 3.1]) post(b, x, 3.35, 2.45)
  b.beam('timberDark', [-3.4, 2.42, 3.35], [3.4, 2.42, 3.35], 0.08)
  b.beam('timberDark', [-3.4, 2.78, fz + 0.3], [3.4, 2.78, fz + 0.3], 0.07)
  awning(b, 'textileRed', 6.6, [2.82, fz + 0.25], [2.48, 3.45], 0.14)
  for (let i = 0; i < 7; i++) {
    const x = -2.4 + i * 0.8
    const len = 0.28 + (i % 3) * 0.08
    b.beam('leather', [x, 2.38, 3.35], [x, 2.38 - len, 3.35], 0.006, 4)
    b.cylinder(i % 2 ? 'silver' : 'gold', [x, 2.32 - len, 3.35], 0.07, 0.07, 0.018, { rot: [Math.PI / 2, 0, 0], segments: 14 })
  }
  // Workbench with trays, bowls and engraved plates.
  rug(b, 'textileOchre', [0.5, 0.13, 2.55], 0, 2.8, 1.6)
  table(b, [0.5, 0.13, 2.45], 0, 1.8, 0.75, 0.6)
  tray(b, 0.0, 0.79, 2.4, 7)
  tray(b, 0.55, 0.79, 2.55, 8)
  pot(b, 'bowl', [1.05, 0.79, 2.35], 0.5, 'gold')
  pot(b, 'plate', [1.15, 0.79, 2.65], 0.9, 'silver')
  pot(b, 'plate', [-0.25, 0.79, 2.7], 0.75, 'gold')
  // A small anvil block and hammer for fine work.
  b.box('iron', [0.95, 0.85, 2.7], [0.1, 0.1, 0.08])
  b.box('textileBlue', [0.5, 0.28, 3.15], [0.6, 0.18, 0.45], { bevel: 0.07 })
  chest(b, [-2.45, 0.13, 2.65], 0.1)
  pot(b, 'jar', [2.6, 0.13, 2.85], 1.0)
  pot(b, 'jug', [2.85, 0.13, 2.45], 1.1)
}

/** 03 — Jewellery workshop (Зергер шеберханасы). */
export function JewelryWorkshop() {
  const parts = useBuilt(buildJewelry)
  return (
    <group>
      <Built parts={parts} />
      <CutawayRoof id="jewelry" build={(b) => b.with([0, 0, -0.7], 0, () => flatRoof(b, 7, 4.9, H, { parapet: 0.32 }))} />
    </group>
  )
}
