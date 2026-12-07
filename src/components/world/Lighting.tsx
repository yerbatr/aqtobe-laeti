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
      <hemisphereLight args={['#fff3dc', '#8f7457', 1.15]} />
      <ambientLight intensity={0.18} color="#ffe9cc" />
      <directionalLight
        ref={sun}
        color="#ffe2b8"
        intensity={2.6}
        position={[-34, 46, 30]}
        castShadow={profile.shadows}
        shadow-bias={-0.0003}
        shadow-normalBias={0.035}
        shadow-camera-left={-60}
        shadow-camera-right={60}
        shadow-camera-top={52}
        shadow-camera-bottom={-52}
        shadow-camera-near={5}
        shadow-camera-far={150}
      />
      <directionalLight color="#cfe0f0" intensity={0.35} position={[30, 20, -40]} />
      <Environment resolution={64} frames={1}>
        <Lightformer intensity={1.6} color="#fff1d8" position={[0, 6, -9]} scale={[14, 6, 1]} />
        <Lightformer intensity={0.9} color="#ffd9a8" position={[-9, 2, 4]} rotation-y={Math.PI / 2} scale={[10, 3, 1]} />
        <Lightformer intensity={0.6} color="#c9dce8" position={[9, 3, 3]} rotation-y={-Math.PI / 2} scale={[10, 4, 1]} />
        <Lightformer intensity={0.4} color="#8a6f52" position={[0, -6, 0]} rotation-x={-Math.PI / 2} scale={[20, 20, 1]} />
      </Environment>
    </>
  )
}
