import { useFrame, useThree } from '@react-three/fiber'
import { useEffect, useRef } from 'react'
import type * as THREE from 'three'
import type { LocationId } from '../../data/locations'
import { useWorld } from '../../store/worldStore'
import type { Builder } from '../../utils/builder'
import { prefersReducedMotion } from '../../utils/performance'
import { Built, useBuilt } from './Built'

/**
 * Roof covering that smoothly lifts away while its building is selected, so the
 * open-front interior can be seen from the focus camera. The frame stays.
 */
export function CutawayRoof({ id, build }: { id: LocationId; build: (b: Builder) => void }) {
  const parts = useBuilt(build)
  const open = useWorld((s) => s.selectedId === id)
  const invalidate = useThree((s) => s.invalidate)
  const group = useRef<THREE.Group>(null)
  const lift = useRef(open ? 1 : 0)

  useEffect(() => {
    invalidate()
  }, [open, invalidate])

  useFrame((_, delta) => {
    const g = group.current
    if (!g) return
    const target = open ? 1 : 0
    if (Math.abs(target - lift.current) > 0.005) {
      const k = prefersReducedMotion() ? 1 : 1 - Math.exp(-Math.min(delta, 0.1) * 10)
      lift.current += (target - lift.current) * k
      invalidate()
    } else if (lift.current !== target) {
      lift.current = target
      invalidate()
    }
    const t = lift.current
    g.position.y = t * 1.1
    const s = 1 - t * 0.14
    g.scale.set(s, Math.max(0.01, 1 - t * 0.6), s)
    g.visible = t < 0.98
  })

  return (
    <group ref={group}>
      <Built parts={parts} />
    </group>
  )
}
