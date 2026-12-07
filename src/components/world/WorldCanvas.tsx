import { Canvas } from '@react-three/fiber'
import { Suspense } from 'react'
import * as THREE from 'three'
import { useWorld } from '../../store/worldStore'
import { QUALITY_PROFILES } from '../../utils/performance'
import { CameraRig } from './CameraRig'
import { Lighting } from './Lighting'
import { Settlement } from './Settlement'

export const SCENE_BACKGROUND = '#e8dcc5'

export function WorldCanvas() {
  const quality = useWorld((s) => s.quality)
  const profile = QUALITY_PROFILES[quality]
  return (
    <>
      <Canvas
        className="world-canvas"
        shadows={{ type: THREE.PCFSoftShadowMap }}
        dpr={profile.dpr}
        frameloop={profile.animate ? 'always' : 'demand'}
        gl={{ antialias: true, powerPreference: 'high-performance', preserveDrawingBuffer: false }}
        camera={{ fov: 38, near: 0.3, far: 420, position: [20, 60, 80] }}
        onPointerMissed={() => useWorld.getState().setHovered(null)}
        aria-label="3D"
      >
        <color attach="background" args={[SCENE_BACKGROUND]} />
        <fog attach="fog" args={[SCENE_BACKGROUND, 120, 300]} />
        <Suspense fallback={null}>
          <Lighting />
          <Settlement />
        </Suspense>
        <CameraRig />
      </Canvas>
      {/* Screen-space tilt-shift: blurs the far and near edges like a macro photo of a model.
        Sits under the 3D markers and the UI and never takes pointer events. */}
      {profile.tiltShift && <div className="tilt-shift" aria-hidden="true" />}
    </>
  )
}
