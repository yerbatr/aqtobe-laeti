import * as THREE from 'three'
import { detailWorldPosition, type LocationDef } from '../data/locations'

const _anchor = new THREE.Vector3()

/**
 * The location's detail whose anchor the click ray passes closest to, if close
 * enough. The ray is used rather than the hit point, because the invisible hit
 * volume around each compound is struck before the geometry inside it.
 */
export function nearestDetail(loc: LocationDef, ray: THREE.Ray, maxDistance = 1.8): string | null {
  let best: string | null = null
  let bestD = maxDistance
  for (const d of loc.details) {
    _anchor.set(...detailWorldPosition(loc, d))
    const dist = ray.distanceToPoint(_anchor)
    if (dist < bestD) {
      bestD = dist
      best = d.id
    }
  }
  return best
}
