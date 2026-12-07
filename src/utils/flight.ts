import * as THREE from 'three'

/**
 * Smooth camera flights between two views.
 *
 * The camera travels around its target instead of in a straight line:
 * distance, compass direction and height angle are blended separately, the
 * target glides along an eased path, and on longer trips the camera rises
 * gently mid-way, like moving around a model on a table.
 */
export interface Flight {
  fromTarget: THREE.Vector3
  toTarget: THREE.Vector3
  fromRadius: number
  toRadius: number
  fromAzimuth: number
  deltaAzimuth: number
  fromElevation: number
  toElevation: number
  /** Extra distance at mid-flight, as a fraction of the radius. */
  lift: number
  /** Seconds. */
  duration: number
}

const _offset = new THREE.Vector3()

function polar(position: THREE.Vector3, target: THREE.Vector3) {
  _offset.subVectors(position, target)
  const radius = Math.max(0.001, _offset.length())
  return {
    radius,
    azimuth: Math.atan2(_offset.x, _offset.z),
    elevation: Math.asin(THREE.MathUtils.clamp(_offset.y / radius, -1, 1)),
  }
}

/** Quintic ease (zero velocity and acceleration at both ends). */
export function smootherstep(t: number) {
  const x = THREE.MathUtils.clamp(t, 0, 1)
  return x * x * x * (x * (x * 6 - 15) + 10)
}

export function planFlight(fromPosition: THREE.Vector3, fromTarget: THREE.Vector3, toPosition: THREE.Vector3, toTarget: THREE.Vector3): Flight {
  const a = polar(fromPosition, fromTarget)
  const b = polar(toPosition, toTarget)
  // Turn the short way round.
  let deltaAzimuth = b.azimuth - a.azimuth
  deltaAzimuth = Math.atan2(Math.sin(deltaAzimuth), Math.cos(deltaAzimuth))
  const travel = fromTarget.distanceTo(toTarget)
  const zoom = Math.abs(Math.log(b.radius / a.radius))
  const duration = THREE.MathUtils.clamp(0.9 + 0.22 * Math.sqrt(travel) + 0.35 * zoom + 0.25 * Math.abs(deltaAzimuth), 1, 2.6)
  return {
    fromTarget: fromTarget.clone(),
    toTarget: toTarget.clone(),
    fromRadius: a.radius,
    toRadius: b.radius,
    fromAzimuth: a.azimuth,
    deltaAzimuth,
    fromElevation: a.elevation,
    toElevation: b.elevation,
    lift: THREE.MathUtils.clamp(travel / 90, 0, 0.3),
    duration,
  }
}

/** Camera position and target at progress `t` (0…1, linear time). */
export function sampleFlight(f: Flight, t: number, outPosition: THREE.Vector3, outTarget: THREE.Vector3) {
  const s = smootherstep(t)
  outTarget.lerpVectors(f.fromTarget, f.toTarget, s)
  const radius = Math.exp(THREE.MathUtils.lerp(Math.log(f.fromRadius), Math.log(f.toRadius), s)) * (1 + f.lift * Math.sin(Math.PI * s))
  const azimuth = f.fromAzimuth + f.deltaAzimuth * s
  const elevation = THREE.MathUtils.lerp(f.fromElevation, f.toElevation, s)
  outPosition.set(
    outTarget.x + Math.sin(azimuth) * Math.cos(elevation) * radius,
    outTarget.y + Math.sin(elevation) * radius,
    outTarget.z + Math.cos(azimuth) * Math.cos(elevation) * radius,
  )
}
