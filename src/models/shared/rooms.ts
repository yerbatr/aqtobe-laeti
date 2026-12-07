import type { Builder, V3 } from '../../utils/builder'
import { terrainHeight } from '../../utils/terrain'
import { wall } from './parts'
import { basket, chest, pot, rug, shelves, table } from './props'

const g = (x: number, z: number): V3 => [x, terrainHeight(x, z), z]

export type RoomKind = 'living' | 'store' | 'craft'

/**
 * A room shown open to view, as rooms are on the reference model: back and side
 * walls, short front returns, open rafters instead of a roof, and the furnishings
 * inside (carpets, hangings, shelves, chests, vessels). +Z is the open front.
 */
/** `onTerrain`: sit on the terrain at world (x, z); pass false inside a module's local space. */
export function openRoom(b: Builder, x: number, z: number, rotY: number, w: number, d: number, kind: RoomKind, seed: number, onTerrain = true) {
  const h = 2.5
  b.with(onTerrain ? g(x, z) : [x, 0, z], rotY, () => {
    b.box('adobeWarm', [0, 0.02, 0], [w, 0.1, d], { bevel: 0.03 })
    wall(b, 'mudbrick', [-w / 2, -d / 2], [w / 2, -d / 2], h, 0.4, { seed })
    wall(b, 'mudbrick', [-w / 2 + 0.2, -d / 2 + 0.2], [-w / 2 + 0.2, d / 2], h, 0.4, { seed: seed + 1 })
    wall(b, 'mudbrick', [w / 2 - 0.2, -d / 2 + 0.2], [w / 2 - 0.2, d / 2], h, 0.4, { seed: seed + 2 })
    wall(b, 'mudbrick', [-w / 2, d / 2 - 0.2], [-w / 2 + 0.9, d / 2 - 0.2], h, 0.4, { seed: seed + 3 })
    wall(b, 'mudbrick', [w / 2 - 0.9, d / 2 - 0.2], [w / 2, d / 2 - 0.2], h, 0.4, { seed: seed + 4 })
    // Open rafters across the top, with their ends showing on the front.
    const n = Math.max(3, Math.round(w / 0.9))
    for (let i = 0; i < n; i++) {
      const bx = -w / 2 + 0.45 + ((w - 0.9) * i) / (n - 1)
      b.beam('timberDark', [bx, h + 0.08, -d / 2 - 0.1], [bx, h + 0.08, d / 2 + 0.25], 0.075, 6)
    }
    b.beam('timberDark', [-w / 2 - 0.1, h - 0.05, d / 2 - 0.2], [w / 2 + 0.1, h - 0.05, d / 2 - 0.2], 0.1)
    if (kind === 'living') {
      rug(b, seed % 2 ? 'textileRed' : 'textileBlue', [0, 0.08, 0], 0, w - 1.3, d - 1.1)
      b.box('textileOchre', [0, 1.4, -d / 2 + 0.22], [Math.min(2.2, w - 1.4), 1.2, 0.03])
      chest(b, [-w / 2 + 0.85, 0.08, -d / 2 + 0.65], 0.1)
      for (let i = 0; i < 3; i++) b.cylinder(i % 2 ? 'textileBlue' : 'textileRed', [w / 2 - 0.75, 0.2 + i * 0.16, -d / 2 + 0.55], 0.28, 0.3, 0.14, { segments: 10 })
      pot(b, 'jug', [w / 2 - 0.7, 0.08, d / 2 - 0.9], 0.9)
    } else if (kind === 'store') {
      shelves(b, [0, 0.08, -d / 2 + 0.45], 0, Math.min(3, w - 1.2), 1.9, 3, seed)
      for (let i = 0; i < 4; i++) pot(b, 'khum', [-w / 2 + 0.85 + i * 0.75, 0.08, d / 2 - 1.0], 0.85 + (i % 2) * 0.1, i % 2 ? 'clayBuff' : 'clay')
      basket(b, [w / 2 - 0.8, 0.08, 0], 0.3, 0.34, 'clayBuff')
    } else {
      table(b, [0, 0.08, -0.2], 0, Math.min(1.8, w - 1.6), 0.7, 0.72)
      for (let i = 0; i < 4; i++) pot(b, i % 2 ? 'bowl' : 'jug', [-0.55 + i * 0.37, 0.8, -0.2], 0.7, i % 2 ? 'clayBuff' : 'clay')
      b.box('textileRed', [0, 1.4, -d / 2 + 0.22], [1.4, 1, 0.03])
      basket(b, [-w / 2 + 0.8, 0.08, -d / 2 + 0.7], 0.3, 0.34, 'clay')
    }
  })
}
