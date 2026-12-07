import { Environment, Lightformer } from '@react-three/drei'
import { useEffect, useRef } from 'react'
import * as THREE from 'three'
import { useWorld } from '../../store/worldStore'
import { QUALITY_PROFILES } from '../../utils/performance'

/**
 * Warm late-afternoon sun, soft sky fill and a procedural environment map
 * (Lightformers rendered locally — no HDR download).
 */
export function Lighting() {
  const quality = useWorld((s) => s.quality)
  const profile = QUALITY_PROFILES[quality]
  const sun = useRef<THREE.DirectionalLight>(null)

  useEffect(() => {
    const light = sun.current
    if (!light) return
    light.shadow.mapSize.set(profile.shadowMapSize, profile.shadowMapSize)
    light.shadow.map?.dispose()
    light.shadow.map = null
    light.shadow.needsUpdate = true
  }, [profile.shadowMapSize])

  return (
    <>
      <hemisphereLight args={['#ffe9d6', '#8a6a4e', 0.85]} />
      <ambientLight intensity={0.16} color="#ffe2b8" />
      <directionalLight
        ref={sun}
        color="#ffcfb2"
        intensity={3.2}
        position={[-40, 36, 22]}
        castShadow={profile.shadows}
        shadow-bias={-0.0003}
        shadow-normalBias={0.035}
        shadow-camera-left={-48}
        shadow-camera-right={48}
        shadow-camera-top={40}
        shadow-camera-bottom={-40}
        shadow-camera-near={5}
        shadow-camera-far={150}
      />
      <directionalLight color="#d8e2ea" intensity={0.28} position={[30, 20, -40]} />
      <Environment resolution={64} frames={1}>
        <Lightformer intensity={1.6} color="#fff1d8" position={[0, 6, -9]} scale={[14, 6, 1]} />
        <Lightformer intensity={0.9} color="#ffd9a8" position={[-9, 2, 4]} rotation-y={Math.PI / 2} scale={[10, 3, 1]} />
        <Lightformer intensity={0.6} color="#c9dce8" position={[9, 3, 3]} rotation-y={-Math.PI / 2} scale={[10, 4, 1]} />
        <Lightformer intensity={0.4} color="#8a6f52" position={[0, -6, 0]} rotation-x={-Math.PI / 2} scale={[20, 20, 1]} />
      </Environment>
    </>
  )
}
