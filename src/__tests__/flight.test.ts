import * as THREE from 'three'
import { describe, expect, it } from 'vitest'
import { HOME_VIEW, LOCATION_BY_ID } from '../data/locations'
import { planFlight, sampleFlight, smootherstep } from '../utils/flight'

const v = (a: [number, number, number]) => new THREE.Vector3(...a)

describe('camera flights', () => {
  const from = HOME_VIEW
  const to = LOCATION_BY_ID.bathhouse.view
  const plan = planFlight(v(from.position), v(from.target), v(to.position), v(to.target))
  const pos = new THREE.Vector3()
  const tgt = new THREE.Vector3()

  it('starts and ends exactly at the two views', () => {
    sampleFlight(plan, 0, pos, tgt)
    expect(pos.distanceTo(v(from.position))).toBeLessThan(1e-6)
    expect(tgt.distanceTo(v(from.target))).toBeLessThan(1e-6)
    sampleFlight(plan, 1, pos, tgt)
    expect(pos.distanceTo(v(to.position))).toBeLessThan(1e-6)
    expect(tgt.distanceTo(v(to.target))).toBeLessThan(1e-6)
  })

  it('eases in and out (no jump at either end)', () => {
    expect(smootherstep(0.02)).toBeLessThan(0.001)
    expect(1 - smootherstep(0.98)).toBeLessThan(0.001)
    // Small steps at the ends move the camera far less than a step mid-flight.
    const step = (t: number) => {
      const a = new THREE.Vector3()
      const b = new THREE.Vector3()
      sampleFlight(plan, t, a, tgt)
      sampleFlight(plan, t + 0.01, b, tgt)
      return a.distanceTo(b)
    }
    expect(step(0)).toBeLessThan(step(0.5) * 0.05)
    expect(step(0.99)).toBeLessThan(step(0.5) * 0.05)
  })

  it('lasts between 1 and 2.6 seconds and never passes below the board', () => {
    expect(plan.duration).toBeGreaterThanOrEqual(1)
    expect(plan.duration).toBeLessThanOrEqual(2.6)
    for (let t = 0; t <= 1; t += 0.02) {
      sampleFlight(plan, t, pos, tgt)
      expect(pos.y).toBeGreaterThan(2)
    }
  })

  it('turns the short way round', () => {
    const p = planFlight(new THREE.Vector3(-10, 10, -1), new THREE.Vector3(), new THREE.Vector3(-10, 10, 1), new THREE.Vector3())
    expect(Math.abs(p.deltaAzimuth)).toBeLessThan(Math.PI / 2)
  })
})
