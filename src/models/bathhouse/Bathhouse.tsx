import { useEffect, useMemo } from 'react'
import * as THREE from 'three'
import { Built, useBuilt } from '../shared/Built'
import { getWaterMaterials } from '../shared/materials'
import { buildBathhouseDetails } from './BathhouseDetails'
import { BATH, buildBathhouseStructure } from './bathhouseStructure'

/** 01 — Bathhouse (Монша): the visual anchor of the settlement. */
export function Bathhouse() {
  const parts = useBuilt((b) => {
    buildBathhouseStructure(b)
    buildBathhouseDetails(b)
  })
  const water = getWaterMaterials().pool
  const poolGeo = useMemo(() => new THREE.PlaneGeometry(BATH.pool.w - 0.3, BATH.pool.d - 0.3).rotateX(-Math.PI / 2), [])
  const hotGeo = useMemo(() => new THREE.PlaneGeometry(1.25, 0.9).rotateX(-Math.PI / 2), [])
  useEffect(
    () => () => {
      poolGeo.dispose()
      hotGeo.dispose()
    },
    [poolGeo, hotGeo],
  )
  const rcx = (BATH.room.x0 + BATH.room.x1) / 2
  return (
    <group>
      <Built parts={parts} />
      <mesh geometry={poolGeo} material={water} position={[BATH.pool.x, 0.36, BATH.pool.z]} receiveShadow />
      <mesh geometry={hotGeo} material={water} position={[rcx - 0.4, 0.31, -2.4]} />
    </group>
  )
}
