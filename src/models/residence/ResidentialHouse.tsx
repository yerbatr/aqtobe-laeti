import type { Builder } from '../../utils/builder'
import { Built, useBuilt } from '../shared/Built'
import { awning, door, flatRoof, latticeWindow, post, wallSlot } from '../shared/parts'
import { basket, bench, firewood, ladder, pot, potCluster } from '../shared/props'

/** Compact closed dwelling: shared by the residence module and the courtyard / background houses. */
export function dwelling(b: Builder, w: number, d: number, h: number, opts: { doorX?: number; windows?: number[]; seed?: number } = {}) {
  b.box('mudbrick', [0, (h - 0.3) / 2, 0], [w, h + 0.3, d], { bevel: 0.08 })
  // Slightly thicker, darker plinth band where walls meet the ground.
  b.box('adobeWarm', [0, 0.2, 0], [w + 0.1, 0.55, d + 0.1], { bevel: 0.06 })
  flatRoof(b, w, d, h, { parapet: 0.3 })
  door(b, [opts.doorX ?? 0, 0.02, d / 2 + 0.04], 0, 0.95, 1.9)
  for (const x of opts.windows ?? []) latticeWindow(b, [x, 1.55, d / 2 + 0.04], 0, 0.55, 0.55)
  wallSlot(b, [w / 2 + 0.02, 1.9, 0], Math.PI / 2, 0.3, 0.4)
  wallSlot(b, [-w / 2 - 0.02, 1.9, -d / 4], -Math.PI / 2, 0.3, 0.4)
}

function buildResidence(b: Builder) {
  b.box('adobeWarm', [0, -0.12, 0.3], [8.2, 0.3, 7.6], { bevel: 0.08 })
  b.with([0, 0, -0.6], 0, () => dwelling(b, 7, 5, 2.8, { doorX: -0.8, windows: [1.8] }))
  latticeWindow(b, [3.54, 1.6, -0.9], Math.PI / 2, 0.5, 0.5)
  // Porch with a cloth canopy.
  for (const x of [-2.6, 0.9]) post(b, x, 3.35, 2.3)
  b.beam('timberDark', [-2.9, 2.28, 3.35], [1.2, 2.28, 3.35], 0.08)
  b.with([-0.85, 0, 0], 0, () => awning(b, 'textileRed', 3.9, [2.55, 1.95], [2.32, 3.45], 0.12))
  bench(b, [-2.2, 0, 2.3], 0, 1.3)
  b.cylinder('textileBlue', [-2.4, 0.56, 2.3], 0.1, 0.1, 0.8, { rot: [0, 0, Math.PI / 2], segments: 10 })
  basket(b, [-1.65, 0.46, 2.3], 0.14, 0.16, 'clayBuff')
  potCluster(b, [2.5, 0, 2.7], 4, 61, 0.5)
  pot(b, 'khum', [1.6, 0, 2.5], 0.85)
  basket(b, [0.9, 0, 2.85], 0.28, 0.32)
  // Hanging textile on the porch beam.
  b.box('textileOchre', [0.2, 1.75, 3.37], [0.9, 1.0, 0.02])
  ladder(b, [3.0, 0, 2.75], 0, 3.25, 0.25)
  firewood(b, [-4.0, -0.05, -0.8], 0, 2.2, 3, 62)
}

/** 05 — Residential house (Тұрғын үй). */
export function ResidentialHouse() {
  const parts = useBuilt(buildResidence)
  return <Built parts={parts} />
}
