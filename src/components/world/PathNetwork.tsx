import { useEffect, useMemo } from 'react'
import * as THREE from 'three'
import { PATHS, type PathDef } from '../../data/layout'
import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js'
import { getTextures } from '../../utils/textures'
import { terrainHeight } from '../../utils/terrain'

/** Terrain-hugging ribbon along a smoothed path. UVs are in metres. */
export function ribbon(def: PathDef, widthScale = 1, lift = 0.04) {
  const curve = new THREE.CatmullRomCurve3(
    def.points.map(([x, z]) => new THREE.Vector3(x, 0, z)),
    false,
    'centripetal',
  )
  const length = curve.getLength()
  const steps = Math.max(8, Math.round(length / 0.8))
  const half = (def.width * widthScale) / 2
  const verts: number[] = []
  const uvs: number[] = []
  const idx: number[] = []
  for (let i = 0; i <= steps; i++) {
    const t = i / steps
    const p = curve.getPointAt(t)
    const tan = curve.getTangentAt(t)
    const nx = -tan.z
    const nz = tan.x
    // Slight width wobble so edges don't look ruled.
    const w = half * (1 + 0.08 * Math.sin(t * length * 0.9))
    for (const side of [-1, 1]) {
      const x = p.x + nx * w * side
      const z = p.z + nz * w * side
      verts.push(x, terrainHeight(x, z) + lift, z)
      uvs.push(side * w, t * length)
    }
    if (i < steps) {
      const a = i * 2
      idx.push(a, a + 1, a + 2, a + 1, a + 3, a + 2)
    }
  }
  const g = new THREE.BufferGeometry()
  g.setAttribute('position', new THREE.Float32BufferAttribute(verts, 3))
  g.setAttribute('uv', new THREE.Float32BufferAttribute(uvs, 2))
  g.setIndex(idx)
  g.computeVertexNormals()
  return g.toNonIndexed()
}

export function PathNetwork() {
  const tex = getTextures()
  const { core, verge } = useMemo(
    () => ({
      core: mergeGeometries(PATHS.map((p) => ribbon(p, 1, 0.05)))!,
      verge: mergeGeometries(PATHS.map((p) => ribbon(p, 1.45, 0.03)))!,
    }),
    [],
  )
  const mats = useMemo(
    () => ({
      core: new THREE.MeshStandardMaterial({
        map: tex.path.map,
        bumpMap: tex.path.bump,
        bumpScale: 1.2,
        color: '#d9b886',
        roughness: 1,
        polygonOffset: true,
        polygonOffsetFactor: -2,
      }),
      verge: new THREE.MeshStandardMaterial({
        map: tex.path.map,
        color: '#dcbf92',
        roughness: 1,
        transparent: true,
        opacity: 0.6,
        depthWrite: false,
        polygonOffset: true,
        polygonOffsetFactor: -1,
      }),
    }),
    [tex],
  )
  useEffect(
    () => () => {
      core.dispose()
      verge.dispose()
      mats.core.dispose()
      mats.verge.dispose()
    },
    [core, verge, mats],
  )
  return (
    <group>
      <mesh geometry={verge} material={mats.verge} receiveShadow />
      <mesh geometry={core} material={mats.core} receiveShadow />
    </group>
  )
}
