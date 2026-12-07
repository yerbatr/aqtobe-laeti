import { OrbitControls } from '@react-three/drei'
import { useFrame, useThree } from '@react-three/fiber'
import { useEffect, useRef } from 'react'
import * as THREE from 'three'
import type { OrbitControls as OrbitControlsImpl } from 'three-stdlib'
import { HOME_VIEW, LOCATION_BY_ID, type CameraView } from '../../data/locations'
import { useWorld, type CameraRequest } from '../../store/worldStore'
import { cameraTelemetry, prefersReducedMotion } from '../../utils/performance'
import { planFlight, sampleFlight, type Flight } from '../../utils/flight'
import { clampToWorld } from '../../utils/terrain'

/** Pull the camera back on narrow (portrait) screens so the view still fits. */
function fitView(view: CameraView, aspect: number, isHome: boolean): CameraView {
  const factor = isHome ? Math.min(2.05, Math.max(1, 1.4 / aspect)) : Math.min(1.7, Math.max(1, 1.1 / aspect))
  if (factor === 1) return view
  // On portrait screens the overview is nudged east and south so the river edge
  // stays in frame and the board sits in the middle of the free screen space.
  const portrait = isHome ? Math.min(1, Math.max(0, (1.2 - aspect) / 0.6)) : 0
  const [tx, ty, tz] = [view.target[0] + portrait * 8.2, view.target[1], view.target[2] + portrait * 3]
  const [px, py, pz] = view.position
  const [ox, oz] = [px - view.target[0], pz - view.target[2]]
  return { target: [tx, ty, tz], position: [tx + ox * factor, ty + (py - ty) * factor, tz + oz * factor] }
}

function resolve(req: CameraRequest): CameraView {
  if (req.kind === 'home') return HOME_VIEW
  const loc = LOCATION_BY_ID[req.id]
  if (req.kind === 'detail') return loc.details.find((d) => d.id === req.detailId)?.view ?? loc.view
  return loc.view
}

/**
 * Orbit controls plus smooth, interruptible focus transitions. The animation
 * runs entirely in the render loop (refs only) — no per-frame React state.
 */
export function CameraRig() {
  const controls = useRef<OrbitControlsImpl>(null)
  const { camera, size, invalidate } = useThree()
  const flight = useRef<{ plan: Flight; elapsed: number } | null>(null)
  const reduced = useRef(prefersReducedMotion())
  // Vertical view offset (px) that lifts the focus above the mobile bottom sheet.
  const offset = useRef(0)

  // Initial placement.
  useEffect(() => {
    const v = fitView(HOME_VIEW, size.width / size.height, true)
    camera.position.set(...v.position)
    controls.current?.target.set(...v.target)
    controls.current?.update()
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  // Development aid: place the camera exactly (used to compare renders with the
  // reference photographs from the same viewpoint). Not included in production builds.
  useEffect(() => {
    if (!import.meta.env.DEV) return
    const w = window as unknown as { __setView?: (p: [number, number, number], t: [number, number, number]) => void }
    w.__setView = (p, t) => {
      flight.current = null
      camera.position.set(...p)
      controls.current?.target.set(...t)
      controls.current?.update()
      invalidate()
    }
    return () => {
      delete w.__setView
    }
  }, [camera, invalidate])

  useEffect(() => {
    const apply = (req: CameraRequest) => {
      const v = fitView(resolve(req), size.width / size.height, req.kind === 'home')
      const c = controls.current
      const to = new THREE.Vector3(...v.position)
      const toTarget = new THREE.Vector3(...v.target)
      if (!c || reduced.current) {
        camera.position.copy(to)
        c?.target.copy(toTarget)
        flight.current = null
      } else {
        // Start from wherever the camera is now (even mid-flight) for a seamless hand-over.
        flight.current = { plan: planFlight(camera.position, c.target, to, toTarget), elapsed: 0 }
      }
      invalidate()
    }
    return useWorld.subscribe((s, prev) => {
      if (s.camera.seq !== prev.camera.seq) apply(s.camera)
    })
  }, [size.width, size.height, invalidate])

  // A drag or wheel by the visitor cancels any running transition.
  useEffect(() => {
    const c = controls.current
    if (!c) return
    const cancel = () => (flight.current = null)
    c.addEventListener('start', cancel)
    return () => c.removeEventListener('start', cancel)
  }, [])

  useFrame((state, delta) => {
    const c = controls.current
    if (!c) return
    const { width, height } = state.size
    const want = width < 860 && useWorld.getState().selectedId ? height * 0.2 : 0
    if (Math.abs(want - offset.current) > 0.5) {
      offset.current += (want - offset.current) * (reduced.current ? 1 : Math.min(1, delta * 6))
      const cam = camera as THREE.PerspectiveCamera
      if (Math.abs(offset.current) < 0.5) cam.clearViewOffset()
      else cam.setViewOffset(width, height, 0, offset.current, width, height)
      invalidate()
    }
    const f = flight.current
    if (f) {
      // Clamp the step so a hidden tab or a dropped frame does not jump the flight.
      f.elapsed += Math.min(delta, 1 / 20)
      const t = Math.min(1, f.elapsed / f.plan.duration)
      sampleFlight(f.plan, t, camera.position, c.target)
      if (t >= 1) flight.current = null
      invalidate()
    }
    // Keep the orbit pivot over the model.
    const [x, z] = clampToWorld(c.target.x, c.target.z, 2)
    if (x !== c.target.x || z !== c.target.z) c.target.set(x, c.target.y, z)
    if (c.target.y < 0) c.target.y = 0
    cameraTelemetry.x = camera.position.x
    cameraTelemetry.z = camera.position.z
    cameraTelemetry.tx = c.target.x
    cameraTelemetry.tz = c.target.z
    cameraTelemetry.version++
  })

  return (
    <OrbitControls
      ref={controls}
      makeDefault
      enableDamping
      dampingFactor={0.08}
      minDistance={3}
      maxDistance={150}
      minPolarAngle={0.15}
      maxPolarAngle={1.42}
      screenSpacePanning={false}
      zoomSpeed={0.9}
      rotateSpeed={0.6}
    />
  )
}
