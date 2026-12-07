import { describe, expect, it } from 'vitest'
import { COMPOUNDS } from '../data/layout'
import { LOCATION_BY_ID, LOCATIONS } from '../data/locations'
import { scatter } from '../utils/scatter'
import { RIVER, riverCenterX, terrainHeight, WORLD } from '../utils/terrain'

describe('locations', () => {
  it('have unique ids and numbers 1..7', () => {
    expect(new Set(LOCATIONS.map((l) => l.id)).size).toBe(LOCATIONS.length)
    expect(LOCATIONS.map((l) => l.number).sort((a, b) => a - b)).toEqual([1, 2, 3, 4, 5, 6, 7])
  })

  it('sit inside the world bounds', () => {
    for (const l of LOCATIONS) {
      const [x, z] = l.position
      const [w, d] = l.footprint
      expect(x - w / 2).toBeGreaterThan(WORLD.minX)
      expect(x + w / 2).toBeLessThan(WORLD.maxX)
      expect(z - d / 2).toBeGreaterThan(WORLD.minZ)
      expect(z + d / 2).toBeLessThan(WORLD.maxZ)
    }
  })

  it('building footprints do not overlap', () => {
    const b = LOCATIONS.filter((l) => l.id !== 'river')
    for (let i = 0; i < b.length; i++)
      for (let j = i + 1; j < b.length; j++) {
        const dx = Math.abs(b[i].position[0] - b[j].position[0]) * 2
        const dz = Math.abs(b[i].position[1] - b[j].position[1]) * 2
        const overlap = dx < b[i].footprint[0] + b[j].footprint[0] && dz < b[i].footprint[1] + b[j].footprint[1]
        expect(overlap, `${b[i].id} × ${b[j].id}`).toBe(false)
      }
  })
})

describe('compounds', () => {
  it('do not overlap one another and stay on the board', () => {
    for (let i = 0; i < COMPOUNDS.length; i++) {
      const a = COMPOUNDS[i]
      expect(a.center[0] - a.size[0] / 2).toBeGreaterThan(WORLD.minX)
      expect(a.center[0] + a.size[0] / 2).toBeLessThan(RIVER.width / -2 + riverCenterX(a.center[1]))
      for (let j = i + 1; j < COMPOUNDS.length; j++) {
        const b = COMPOUNDS[j]
        const overlap =
          Math.abs(a.center[0] - b.center[0]) * 2 < a.size[0] + b.size[0] && Math.abs(a.center[1] - b.center[1]) * 2 < a.size[1] + b.size[1]
        expect(overlap, `${a.id} × ${b.id}`).toBe(false)
      }
    }
  })

  it('have gates that fit inside their walls', () => {
    for (const c of COMPOUNDS) {
      expect(c.gates.length).toBeGreaterThan(0)
      for (const g of c.gates) {
        const len = g.side === 'n' || g.side === 's' ? c.size[0] : c.size[1]
        expect(Math.abs(g.at) + g.width / 2 + 0.6, c.id).toBeLessThan(len / 2)
      }
    }
  })

  it('match the compound of every walled location', () => {
    for (const c of COMPOUNDS.filter((c) => c.id in LOCATION_BY_ID)) {
      const loc = LOCATION_BY_ID[c.id as keyof typeof LOCATION_BY_ID]
      expect(loc.position).toEqual(c.center)
      expect(loc.footprint).toEqual(c.size)
    }
  })
})

describe('terrain', () => {
  it('is nearly flat under the buildings', () => {
    for (const l of LOCATIONS.filter((l) => l.id !== 'river')) {
      expect(Math.abs(terrainHeight(l.position[0], l.position[1]))).toBeLessThan(0.25)
    }
  })

  it('river bed lies below the water and the banks above it', () => {
    for (const z of [-30, -10, 0, 15, 30]) {
      const cx = riverCenterX(z)
      expect(terrainHeight(cx, z)).toBeLessThan(RIVER.waterLevel)
      expect(terrainHeight(cx - RIVER.width / 2 - 6, z)).toBeGreaterThan(RIVER.waterLevel)
    }
  })
})

describe('scatter', () => {
  it('is deterministic', () => {
    expect(scatter(40, 'land', 7, [0.5, 1])).toEqual(scatter(40, 'land', 7, [0.5, 1]))
  })

  it('keeps vegetation off building footprints', () => {
    const items = scatter(400, 'land', 11, [0.5, 1])
    expect(items.length).toBeGreaterThan(100)
    for (const it of items)
      for (const l of LOCATIONS.filter((l) => l.id !== 'river')) {
        const inside = Math.abs(it.x - l.position[0]) < l.footprint[0] / 2 && Math.abs(it.z - l.position[1]) < l.footprint[1] / 2
        expect(inside, `${l.id} at ${it.x.toFixed(1)},${it.z.toFixed(1)}`).toBe(false)
      }
  })
})
