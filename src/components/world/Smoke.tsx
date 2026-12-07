import { LOCATION_BY_ID, type LocationId } from '../../data/locations'
import { useFrame } from '@react-three/fiber'
import { useMemo, useRef } from 'react'
import * as THREE from 'three'
import { useWorld } from '../../store/worldStore'
import { QUALITY_PROFILES } from '../../utils/performance'

/** Soft radial puff texture, drawn once. */
function puffTexture() {
  const c = document.createElement('canvas')
  c.width = c.height = 64
  const ctx = c.getContext('2d')!
  const g = ctx.createRadialGradient(32, 32, 0, 32, 32, 32)
  g.addColorStop(0, 'rgba(255,255,255,0.9)')
  g.addColorStop(0.5, 'rgba(255,255,255,0.35)')
  g.addColorStop(1, 'rgba(255,255,255,0)')
  ctx.fillStyle = g
  ctx.fillRect(0, 0, 64, 64)
  const t = new THREE.CanvasTexture(c)
  t.colorSpace = THREE.SRGBColorSpace
  return t
}

/** World position of a point given in a module's local coordinates. */
function moduleToWorld(id: LocationId, x: number, y: number, z: number): [number, number, number] {
  const loc = LOCATION_BY_ID[id]
  return [loc.position[0] + loc.inner[0] + x, y, loc.position[1] + loc.inner[1] + z]
}

const SOURCES: { position: [number, number, number]; strength: number }[] = [
  { position: moduleToWorld('bathhouse', -0.35, 7.55, -5.55), strength: 1 }, // bathhouse chimney
  { position: moduleToWorld('blacksmith', 1.4, 3.95, -2.25), strength: 0.8 }, // smithy stack
]
const PUFFS = 7

/** A few drifting smoke puffs above chimneys — sprites only, gated by quality. */
export function Smoke() {
  const animate = useWorld((s) => QUALITY_PROFILES[s.quality].animate)
  const group = useRef<THREE.Group>(null)
  const material = useMemo(
    () => new THREE.SpriteMaterial({ map: puffTexture(), color: '#e9e4dc', transparent: true, depthWrite: false, opacity: 0.5 }),
    [],
  )
  const sprites = useMemo(() => SOURCES.flatMap((s, si) => Array.from({ length: PUFFS }, (_, i) => ({ s, phase: i / PUFFS, si }))), [])

  useFrame(({ clock }) => {
    const g = group.current
    if (!g) return
    const t = clock.elapsedTime
    g.children.forEach((child, i) => {
      const { s, phase, si } = sprites[i]
      const p = (t * 0.09 + phase + si * 0.37) % 1
      const sprite = child as THREE.Sprite
      sprite.position.set(s.position[0] + p * 2.6 + Math.sin(t * 0.7 + i) * 0.15 * p, s.position[1] + p * 4.2, s.position[2] + p * 1.2)
      const size = (0.5 + p * 2.4) * s.strength
      sprite.scale.set(size, size, size)
      ;(sprite.material as THREE.SpriteMaterial).opacity = Math.sin(p * Math.PI) * 0.42 * s.strength
    })
  })

  if (!animate) return null
  return (
    <group ref={group}>
      {sprites.map((_, i) => (
        <sprite key={i} material={material.clone()} />
      ))}
    </group>
  )
}
