import { useFrame } from '@react-three/fiber'
import { useRef } from 'react'
import * as THREE from 'three'
import { useWorld } from '../../store/worldStore'
import { QUALITY_PROFILES } from '../../utils/performance'
import type { V3 } from '../../utils/builder'
import { getMaterials } from './materials'

const flameMaterial = new THREE.MeshBasicMaterial({
  color: '#ff8f3a',
  transparent: true,
  opacity: 0.6,
  blending: THREE.AdditiveBlending,
  depthWrite: false,
  toneMapped: false,
})
const flameGeometry = new THREE.ConeGeometry(0.12, 0.42, 7, 1, true)
flameGeometry.translate(0, 0.21, 0)

/** Small flame tongues plus an optional flickering point light (quality-gated). */
export function Fire({ position, scale = 1, light = true, intensity = 3.2, seed = 0 }: { position: V3; scale?: number; light?: boolean; intensity?: number; seed?: number }) {
  const quality = useWorld((s) => s.quality)
  const profile = QUALITY_PROFILES[quality]
  const lightRef = useRef<THREE.PointLight>(null)
  const flames = useRef<THREE.Group>(null)

  useFrame(({ clock }) => {
    if (!profile.animate) return
    const t = clock.elapsedTime + seed * 3.1
    const f = 0.82 + 0.12 * Math.sin(t * 11.3) + 0.08 * Math.sin(t * 23.7 + 1.3)
    if (lightRef.current) lightRef.current.intensity = intensity * f
    flames.current?.children.forEach((c, i) => {
      c.scale.y = 0.75 + 0.35 * Math.abs(Math.sin(t * (7 + i * 2.3) + i))
      c.rotation.y = t * (0.6 + i * 0.2)
    })
  })

  return (
    <group position={position} scale={scale}>
      <group ref={flames}>
        <mesh geometry={flameGeometry} material={flameMaterial} position={[0, 0, 0]} />
        <mesh geometry={flameGeometry} material={flameMaterial} position={[0.09, 0, 0.04]} scale={0.7} />
        <mesh geometry={flameGeometry} material={flameMaterial} position={[-0.08, 0, -0.03]} scale={0.6} />
      </group>
      {light && profile.fireLights && <pointLight ref={lightRef} color="#ff8a3d" intensity={intensity} distance={5.5} decay={1.6} position={[0, 0.35, 0.25]} />}
    </group>
  )
}

/** Drives the shared ember glow (one material for every hearth in town). */
export function EmberAnimator() {
  const quality = useWorld((s) => s.quality)
  const animate = QUALITY_PROFILES[quality].animate
  useFrame(({ clock }) => {
    if (!animate) return
    const t = clock.elapsedTime
    ;(getMaterials().ember as THREE.MeshStandardMaterial).emissiveIntensity = 2 + 0.5 * Math.sin(t * 3.7) + 0.25 * Math.sin(t * 9.1)
  })
  return null
}
