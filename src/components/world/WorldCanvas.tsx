import { Canvas, events as pointerEvents, useThree, type RootState } from '@react-three/fiber'
import { Suspense, useEffect } from 'react'
import * as THREE from 'three'
import { useWorld } from '../../store/worldStore'
import { QUALITY_PROFILES } from '../../utils/performance'
import { CameraRig } from './CameraRig'
import { Lighting } from './Lighting'
import { Settlement } from './Settlement'

/**
 * Default pointer events, except that events coming from the HTML markers and
 * callouts (which live inside the canvas container) are not raycast into the
 * scene. Their coordinates are relative to the button, not the canvas, so the
 * ray hit an unrelated object and re-selected it — e.g. clicking the river
 * marker while the bathhouse was open kept the bathhouse selected.
 */
function overlaySafeEvents(store: Parameters<typeof pointerEvents>[0]) {
  const base = pointerEvents(store)
  return {
    ...base,
    compute(event: Parameters<NonNullable<typeof base.compute>>[0], state: RootState, previous?: RootState) {
      if (event.target !== state.gl.domElement) {
        state.raycaster.far = 0
        return
      }
      state.raycaster.far = Infinity
      base.compute?.(event, state, previous)
    },
  }
}

function ContextGuard({ onLost, onRestored }: { onLost?: () => void; onRestored?: () => void }) {
  const gl = useThree((s) => s.gl)
  useEffect(() => {
    const el = gl.domElement
    const handleLost = (e: Event) => {
      e.preventDefault()
      onLost?.()
    }
    const handleRestored = () => onRestored?.()
    el.addEventListener('webglcontextlost', handleLost)
    el.addEventListener('webglcontextrestored', handleRestored)
    return () => {
      el.removeEventListener('webglcontextlost', handleLost)
      el.removeEventListener('webglcontextrestored', handleRestored)
    }
  }, [gl, onLost, onRestored])
  return null
}

export const SCENE_BACKGROUND = '#e8dcc5'

export function WorldCanvas({ onContextLost, onContextRestored }: { onContextLost?: () => void; onContextRestored?: () => void }) {
  const quality = useWorld((s) => s.quality)
  const profile = QUALITY_PROFILES[quality]
  return (
    <>
      <Canvas
        className="world-canvas"
        shadows={profile.shadows ? { type: THREE.PCFSoftShadowMap } : false}
        dpr={profile.dpr}
        frameloop={profile.animate ? 'always' : 'demand'}
        gl={{ antialias: profile.antialias, powerPreference: 'high-performance', preserveDrawingBuffer: false }}
        camera={{ fov: 38, near: 0.3, far: 420, position: [20, 60, 80] }}
        onPointerMissed={() => useWorld.getState().setHovered(null)}
        events={overlaySafeEvents}
        aria-label="3D"
      >
        <color attach="background" args={[SCENE_BACKGROUND]} />
        <fog attach="fog" args={[SCENE_BACKGROUND, 120, 300]} />
        <Suspense fallback={null}>
          <Lighting />
          <Settlement />
        </Suspense>
        <CameraRig />
        <ContextGuard onLost={onContextLost} onRestored={onContextRestored} />
      </Canvas>
      {/* Screen-space tilt-shift: blurs the far and near edges like a macro photo of a model.
        Sits under the 3D markers and the UI and never takes pointer events. */}
      {profile.tiltShift && <div className="tilt-shift" aria-hidden="true" />}
    </>
  )
}
