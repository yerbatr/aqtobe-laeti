import * as THREE from 'three'
import { describe, expect, it } from 'vitest'
import { detailWorldPosition, LOCATION_BY_ID, LOCATIONS } from '../data/locations'
import { nearestDetail } from '../utils/picking'
import { terrainHeight } from '../utils/terrain'

/** A ray from a camera-like point above and in front of `target`, aimed at it. */
function rayTo(target: THREE.Vector3, from = new THREE.Vector3(6, 14, 16)) {
  const origin = target.clone().add(from)
  return new THREE.Ray(origin, target.clone().sub(origin).normalize())
}

describe('clicking a detail of an open location', () => {
  it('focuses the bathhouse pool when the pool is clicked', () => {
    const bath = LOCATION_BY_ID.bathhouse
    const pool = bath.details.find((d) => d.id === 'pool')!
    expect(nearestDetail(bath, rayTo(new THREE.Vector3(...detailWorldPosition(bath, pool))))).toBe('pool')
  })

  it('finds every detail of every location from a ray aimed at it', () => {
    for (const loc of LOCATIONS)
      for (const d of loc.details) expect(nearestDetail(loc, rayTo(new THREE.Vector3(...detailWorldPosition(loc, d)))), `${loc.id}.${d.id}`).toBe(d.id)
  })

  it('returns nothing for a click far from any detail', () => {
    const bath = LOCATION_BY_ID.bathhouse
    const far = new THREE.Vector3(bath.position[0] - 8, 0, bath.position[1] + 7)
    expect(nearestDetail(bath, rayTo(far))).toBeNull()
  })

  it('includes terrain elevation in detailWorldPosition for non-river locations', () => {
    const pottery = LOCATION_BY_ID.pottery
    const kiln = pottery.details.find((d) => d.id === 'kiln')!
    const pos = detailWorldPosition(pottery, kiln)
    expect(pos[1]).toBeCloseTo(kiln.anchor[1] + terrainHeight(pottery.position[0], pottery.position[1]), 6)
  })
})
