import { FILLERS, GARDENS, WELL_POSITION, type FillerDef } from '../../data/layout'
import type { Builder } from '../../utils/builder'
import { mulberry32 } from '../../utils/math'
import { terrainHeight } from '../../utils/terrain'
import { Built, useBuilt } from '../shared/Built'
import { enclosure, post, thatchRoof, wall } from '../shared/parts'
import { firewood, pot, potCluster, well } from '../shared/props'
import { dwelling } from '../residence/ResidentialHouse'

function filler(b: Builder, f: FillerDef) {
  const [w, d] = f.size
  const rand = mulberry32(f.seed)
  const y = terrainHeight(f.position[0], f.position[1])
  b.with([f.position[0], y, f.position[1]], f.rotationY, () => {
    if (f.kind === 'house') {
      dwelling(b, w, d, 2.5 + rand() * 0.4, { doorX: (rand() - 0.5) * w * 0.4, windows: [w * 0.28], seed: f.seed })
      potCluster(b, [w * 0.35, 0, d / 2 + 0.7], 3, f.seed * 3, 0.4)
    } else if (f.kind === 'compound') {
      b.box('adobeWarm', [0, -0.15, 0], [w + 0.6, 0.3, d + 0.6], { bevel: 0.08 })
      enclosure(b, 'mudbrick', w, d, 1.9, 0.42, [{ x: -w * 0.2, width: 1.4 }], f.seed)
      b.with([w * 0.12, 0, -d * 0.22], 0, () => dwelling(b, w * 0.55, d * 0.42, 2.4, { doorX: 0, seed: f.seed }))
      potCluster(b, [-w * 0.3, 0, d * 0.15], 3, f.seed * 5, 0.5, true)
    } else {
      for (const [x, z] of [
        [-w / 2 + 0.2, d / 2 - 0.2],
        [w / 2 - 0.2, d / 2 - 0.2],
      ])
        post(b, x, z, 2.1)
      wall(b, 'mudbrick', [-w / 2, -d / 2], [w / 2, -d / 2], 2.45, 0.4, { seed: f.seed })
      thatchRoof(b, w + 0.4, d + 0.4, 2.55, 2.15, { seed: f.seed, thickness: 0.26 })
      firewood(b, [0, -0.05, -d / 2 + 0.6], Math.PI / 2, 2, 3, f.seed)
    }
  })
}

function garden(b: Builder, pos: [number, number], size: [number, number], seed: number) {
  const y = terrainHeight(pos[0], pos[1])
  b.with([pos[0], y, pos[1]], 0, () => {
    // Low mud fence and tilled furrows.
    const [w, d] = size
    for (const [ax, az, bx, bz] of [
      [-w / 2, -d / 2, w / 2, -d / 2],
      [-w / 2, d / 2, w / 2, d / 2],
      [-w / 2, -d / 2, -w / 2, d / 2],
      [w / 2, -d / 2, w / 2, d / 2 - 1.2],
    ])
      wall(b, 'adobe', [ax, az], [bx, bz], 0.55, 0.3, { seed: seed + ax })
    const rows = Math.floor(w / 0.9)
    for (let i = 0; i < rows; i++) b.box('adobeWarm', [-w / 2 + 0.6 + i * 0.9, 0.04, 0], [0.45, 0.14, d - 0.8], { bevel: 0.06 })
  })
}

/** Secondary houses, gardens and the well that tie the seven modules into one settlement. */
export function BackgroundBuildings() {
  const parts = useBuilt((b) => {
    FILLERS.forEach((f) => filler(b, f))
    GARDENS.forEach((g, i) => garden(b, g.position, g.size, 90 + i))
    const wy = terrainHeight(...WELL_POSITION)
    well(b, [WELL_POSITION[0], wy, WELL_POSITION[1]])
    pot(b, 'jar', [WELL_POSITION[0] + 1.1, wy, WELL_POSITION[1] + 0.3], 1)
    pot(b, 'jug', [WELL_POSITION[0] + 1.4, wy, WELL_POSITION[1] - 0.2], 1)
  })
  return <Built parts={parts} />
}
