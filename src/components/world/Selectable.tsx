import { useFrame, useThree, type ThreeEvent } from '@react-three/fiber'
import { useEffect, useMemo, useRef, type ReactNode } from 'react'
import * as THREE from 'three'
import type { LocationDef } from '../../data/locations'
import { useWorld } from '../../store/worldStore'
import { QUALITY_PROFILES, prefersReducedMotion } from '../../utils/performance'
import { nearestDetail } from '../../utils/picking'
import { terrainHeight } from '../../utils/terrain'

const hitMaterial = new THREE.MeshBasicMaterial({ colorWrite: false, depthWrite: false })
const ringMaterial = new THREE.MeshBasicMaterial({ color: '#c8553a', transparent: true, opacity: 0, depthWrite: false, toneMapped: false })

/** Rounded-rectangle outline used as the hover/selection highlight on the ground. */
function outlineGeometry(w: number, d: number) {
  const r = Math.min(w, d) * 0.18
  const shape = new THREE.Shape()
  const hw = w / 2
  const hd = d / 2
  shape.moveTo(-hw + r, -hd)
  shape.lineTo(hw - r, -hd)
  shape.quadraticCurveTo(hw, -hd, hw, -hd + r)
  shape.lineTo(hw, hd - r)
  shape.quadraticCurveTo(hw, hd, hw - r, hd)
  shape.lineTo(-hw + r, hd)
  shape.quadraticCurveTo(-hw, hd, -hw, hd - r)
  shape.lineTo(-hw, -hd + r)
  shape.quadraticCurveTo(-hw, -hd, -hw + r, -hd)
  const inner = new THREE.Path()
  const t = 0.22
  const ri = Math.max(0.05, r - t)
  inner.moveTo(-hw + t + ri, -hd + t)
  inner.lineTo(hw - t - ri, -hd + t)
  inner.quadraticCurveTo(hw - t, -hd + t, hw - t, -hd + t + ri)
  inner.lineTo(hw - t, hd - t - ri)
  inner.quadraticCurveTo(hw - t, hd - t, hw - t - ri, hd - t)
  inner.lineTo(-hw + t + ri, hd - t)
  inner.quadraticCurveTo(-hw + t, hd - t, -hw + t, hd - t - ri)
  inner.lineTo(-hw + t, -hd + t + ri)
  inner.quadraticCurveTo(-hw + t, -hd + t, -hw + t + ri, -hd + t)
  shape.holes.push(inner)
  return new THREE.ShapeGeometry(shape, 6).rotateX(-Math.PI / 2)
}

/**
 * Wraps a module: places it in the world, gives it a generous invisible hit
 * area and a pulsing ground outline on hover / selection.
 */
export function Selectable({ loc, children, hitHeight = 4, ring: showRing = true }: { loc: LocationDef; children: ReactNode; hitHeight?: number; ring?: boolean }) {
  const select = useWorld((s) => s.select)
  const setHovered = useWorld((s) => s.setHovered)
  const invalidate = useThree((s) => s.invalidate)
  const ring = useRef<THREE.Mesh>(null)
  const material = useMemo(() => ringMaterial.clone(), [])
  const outline = useMemo(() => outlineGeometry(loc.footprint[0] + 1.2, loc.footprint[1] + 1.2), [loc.footprint])
  const [x, z] = loc.position
  const y = loc.id === 'river' ? 0 : terrainHeight(x, z)

  useEffect(() => () => material.dispose(), [material])
  useEffect(() => () => outline.dispose(), [outline])
  useEffect(() => {
    const unsub = useWorld.subscribe((s, prev) => {
      if (s.selectedId !== prev.selectedId || s.hoveredId !== prev.hoveredId || s.quality !== prev.quality) invalidate()
    })
    return () => {
      unsub()
      if (useWorld.getState().hoveredId === loc.id) document.body.style.cursor = ''
    }
  }, [invalidate, loc.id])

  useFrame(({ clock }, delta) => {
    const { hoveredId, selectedId, quality } = useWorld.getState()
    const reduced = prefersReducedMotion()
    const shouldPulse = selectedId === loc.id && QUALITY_PROFILES[quality].animate && !reduced
    const target = selectedId === loc.id ? (shouldPulse ? 0.55 + 0.2 * Math.sin(clock.elapsedTime * 2.4) : 0.65) : hoveredId === loc.id ? 0.45 : 0
    if (Math.abs(target - material.opacity) > 0.004) {
      const k = reduced ? 1 : 1 - Math.exp(-Math.min(delta, 0.1) * 10)
      material.opacity += (target - material.opacity) * k
      invalidate()
    } else if (material.opacity !== target) {
      material.opacity = target
      invalidate()
    }
    if (ring.current) ring.current.visible = material.opacity > 0.01
  })

  const onClick = (e: ThreeEvent<MouseEvent>) => {
    e.stopPropagation()
    // Ignore clicks that were really orbit drags.
    if (e.delta > 6) return
    // Inside a location that is already open, a click on one of its notable
    // details (the pool, a dome, the forge…) focuses that detail.
    if (useWorld.getState().selectedId === loc.id) {
      const hit = nearestDetail(loc, e.ray)
      if (hit) {
        useWorld.getState().focusDetail(loc.id, hit)
        return
      }
    }
    select(loc.id)
  }

  return (
    <group position={[x, y, z]}>
      <group
        onClick={onClick}
        onPointerOver={(e) => {
          e.stopPropagation()
          setHovered(loc.id)
          document.body.style.cursor = 'pointer'
        }}
        onPointerOut={() => {
          setHovered(null)
          document.body.style.cursor = ''
        }}
      >
        {children}
        <mesh material={hitMaterial} position={[0, hitHeight / 2, 0]}>
          <boxGeometry args={[loc.footprint[0], hitHeight, loc.footprint[1]]} />
        </mesh>
      </group>
      {showRing && <mesh ref={ring} geometry={outline} material={material} position={[0, 0.12, 0]} renderOrder={2} visible={false} />}
    </group>
  )
}
