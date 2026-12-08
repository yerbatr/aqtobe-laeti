import { useFrame } from '@react-three/fiber'
import { useEffect, useMemo, useRef } from 'react'
import * as THREE from 'three'
import { LOCATION_BY_ID, type LocationId } from '../../data/locations'
import { BATH } from '../../models/bathhouse/bathhouseStructure'
import { useWorld } from '../../store/worldStore'
import { QUALITY_PROFILES } from '../../utils/performance'

/** Soft radial puff texture, drawn once per mount. */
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

interface SmokeSource {
  position: [number, number, number]
  strength: number
  steam?: boolean
}

const SOURCES: SmokeSource[] = [
  { position: moduleToWorld('bathhouse', -0.35, 7.55, -5.55), strength: 1 }, // bathhouse chimney
  { position: moduleToWorld('blacksmith', 1.4, 3.95, -2.25), strength: 0.8 }, // smithy stack
  { position: moduleToWorld('bathhouse', BATH.dome1.x, BATH.dome1.y + BATH.dome1.r * 0.82 + 0.15, BATH.dome1.z), strength: 0.45, steam: true },
  { position: moduleToWorld('bathhouse', BATH.dome2.x, BATH.dome2.y + BATH.dome2.r * 0.82 + 0.15, BATH.dome2.z), strength: 0.4, steam: true },
]
const PUFFS = 6

function SmokeEmitter() {
  const group = useRef<THREE.Group>(null)
  const { texture, puffs } = useMemo(() => {
    const tex = puffTexture()
    const items = SOURCES.flatMap((s, si) =>
      Array.from({ length: PUFFS }, (_, i) => ({
        s,
        phase: i / PUFFS,
        si,
        material: new THREE.SpriteMaterial({
          map: tex,
          color: s.steam ? '#f6f3ee' : '#e9e4dc',
          transparent: true,
          depthWrite: false,
          opacity: 0,
        }),
      })),
    )
    return { texture: tex, puffs: items }
  }, [])

  useEffect(
    () => () => {
      puffs.forEach((p) => p.material.dispose())
      texture.dispose()
    },
    [puffs, texture],
  )

  useFrame(({ clock }) => {
    const g = group.current
    if (!g) return
    const t = clock.elapsedTime
    g.children.forEach((child, i) => {
      const { s, phase, si } = puffs[i]
      const speed = s.steam ? 0.12 : 0.09
      const p = (t * speed + phase + si * 0.37) % 1
      const sprite = child as THREE.Sprite
      const driftX = s.steam ? 0.8 : 2.6
      const driftZ = s.steam ? 0.4 : 1.2
      const rise = s.steam ? 2.1 : 4.2
      sprite.position.set(s.position[0] + p * driftX + Math.sin(t * 0.7 + i) * 0.15 * p, s.position[1] + p * rise, s.position[2] + p * driftZ)
      const size = (0.45 + p * 2.2) * s.strength
      sprite.scale.set(size, size, size)
      puffs[i].material.opacity = Math.sin(p * Math.PI) * (s.steam ? 0.28 : 0.42) * s.strength
    })
  })

  return (
    <group ref={group}>
      {puffs.map((p, i) => (
        <sprite key={i} material={p.material} />
      ))}
    </group>
  )
}

/** Drifting smoke puffs above chimneys and faint steam from bath domes — gated by quality. */
export function Smoke() {
  const animate = useWorld((s) => QUALITY_PROFILES[s.quality].animate)
  if (!animate) return null
  return <SmokeEmitter />
}
