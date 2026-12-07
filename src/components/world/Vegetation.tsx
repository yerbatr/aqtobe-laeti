import { useEffect, useLayoutEffect, useMemo, useRef } from 'react'
import * as THREE from 'three'
import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js'
import { foliageBlob } from '../../models/courtyard/EnclosedCourtyard'
import { useWorld } from '../../store/worldStore'
import { mulberry32 } from '../../utils/math'
import { QUALITY_PROFILES } from '../../utils/performance'
import { clumps, scatter, type ScatterItem } from '../../utils/scatter'
import { GARDENS } from '../../data/layout'
import { terrainHeight } from '../../utils/terrain'

function colorGradient(g: THREE.BufferGeometry, bottom: THREE.Color, top: THREE.Color, height: number) {
  const pos = g.getAttribute('position')
  const colors = new Float32Array(pos.count * 3)
  const c = new THREE.Color()
  for (let i = 0; i < pos.count; i++) {
    c.copy(bottom).lerp(top, Math.min(1, Math.max(0, pos.getY(i) / height)))
    colors.set([c.r, c.g, c.b], i * 3)
  }
  g.setAttribute('color', new THREE.BufferAttribute(colors, 3))
  return g
}

/** A tuft of thin blades, merged into one geometry. */
function bladeTuft(blades: number, height: number, spread: number, seed: number, bottom: string, top: string, head?: string) {
  const rand = mulberry32(seed)
  const parts: THREE.BufferGeometry[] = []
  for (let i = 0; i < blades; i++) {
    const h = height * (0.65 + rand() * 0.5)
    const g = new THREE.ConeGeometry(0.025 + rand() * 0.015, h, 3, 1)
    g.translate(0, h / 2, 0)
    g.rotateZ((rand() - 0.5) * spread)
    g.rotateY(rand() * Math.PI * 2)
    g.translate((rand() - 0.5) * 0.15, 0, (rand() - 0.5) * 0.15)
    colorGradient(g, new THREE.Color(bottom), new THREE.Color(top), height)
    parts.push(g.toNonIndexed())
    if (head && i % 2 === 0) {
      const hg = new THREE.CylinderGeometry(0.035, 0.035, 0.22, 5)
      hg.translate(0, h * 0.86, 0)
      hg.rotateZ((rand() - 0.5) * spread * 0.4)
      hg.rotateY(rand() * Math.PI * 2)
      const c = new THREE.Color(head)
      colorGradient(hg, c, c, 1)
      parts.push(hg.toNonIndexed())
    }
  }
  const merged = mergeGeometries(parts)!
  merged.computeVertexNormals()
  return merged
}

function rockGeometry() {
  const g = new THREE.DodecahedronGeometry(1, 0)
  const pos = g.getAttribute('position')
  const rand = mulberry32(5)
  for (let i = 0; i < pos.count; i++) pos.setY(i, pos.getY(i) * (0.55 + rand() * 0.15))
  g.computeVertexNormals()
  return g
}

interface SetProps {
  items: ScatterItem[]
  geometry: THREE.BufferGeometry
  material: THREE.Material
  palette: string[]
  squash?: number
  yOffset?: number
  shadows?: boolean
}

/** One draw call for every instance of a kind of plant or stone. */
function InstancedSet({ items, geometry, material, palette, squash = 1, yOffset = 0, shadows = true }: SetProps) {
  const ref = useRef<THREE.InstancedMesh>(null)
  useLayoutEffect(() => {
    const mesh = ref.current
    if (!mesh) return
    const m = new THREE.Matrix4()
    const q = new THREE.Quaternion()
    const e = new THREE.Euler()
    const colors = palette.map((c) => new THREE.Color(c))
    items.forEach((it, i) => {
      q.setFromEuler(e.set(0, it.rotY, 0))
      m.compose(new THREE.Vector3(it.x, it.y + yOffset * it.scale, it.z), q, new THREE.Vector3(it.scale, it.scale * squash, it.scale))
      mesh.setMatrixAt(i, m)
      mesh.setColorAt(i, colors[Math.floor(it.tone * colors.length) % colors.length])
    })
    mesh.instanceMatrix.needsUpdate = true
    if (mesh.instanceColor) mesh.instanceColor.needsUpdate = true
    mesh.computeBoundingSphere()
  }, [items, palette, squash, yOffset])
  if (!items.length) return null
  return <instancedMesh key={items.length} ref={ref} args={[geometry, material, items.length]} castShadow={shadows} receiveShadow />
}

/** Rows of young plants on the tilled furrows of each garden plot. */
function gardenCrops(): ScatterItem[] {
  const rand = mulberry32(77)
  const out: ScatterItem[] = []
  for (const g of GARDENS) {
    const [w, d] = g.size
    const rows = Math.floor(w / 0.9)
    for (let i = 0; i < rows; i++) {
      for (let z = -d / 2 + 0.7; z < d / 2 - 0.6; z += 0.55) {
        const x = g.position[0] - w / 2 + 0.6 + i * 0.9
        const wz = g.position[1] + z
        out.push({ x, y: terrainHeight(x, wz) + 0.1, z: wz, scale: 0.8 + rand() * 0.5, rotY: rand() * 6.28, tone: rand() })
      }
    }
  }
  return out
}

export function Vegetation() {
  const quality = useWorld((s) => s.quality)
  const density = QUALITY_PROFILES[quality].density
  const assets = useMemo(() => {
    const plant = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.9 })
    const solid = new THREE.MeshStandardMaterial({ roughness: 0.92 })
    const stone = new THREE.MeshStandardMaterial({ roughness: 1, flatShading: true })
    const trunk = new THREE.CylinderGeometry(0.1, 0.17, 2.2, 7).translate(0, 1.1, 0)
    const canopyParts = [0, 1, 2, 3].map((i) => {
      const g = foliageBlob(400 + i)
      const a = (i / 4) * Math.PI * 2
      g.scale(i === 0 ? 1.2 : 0.9, i === 0 ? 1.0 : 0.8, i === 0 ? 1.2 : 0.9)
      g.translate(i === 0 ? 0 : Math.cos(a) * 0.8, 2.7 + (i % 2) * 0.35, i === 0 ? 0 : Math.sin(a) * 0.8)
      return g
    })
    return {
      plant,
      solid,
      stone,
      shrub: foliageBlob(301),
      tuft: bladeTuft(9, 0.45, 0.9, 11, '#6f6a3c', '#c9c48a'),
      reed: bladeTuft(9, 1.7, 0.35, 12, '#5d6b34', '#b6b46c', '#6b4a2b'),
      crop: bladeTuft(6, 0.4, 0.6, 13, '#4f6a2c', '#93a85a'),
      rock: rockGeometry(),
      trunk,
      canopy: mergeGeometries(canopyParts)!,
    }
  }, [])
  useEffect(
    () => () => {
      Object.values(assets).forEach((a) => (a as { dispose?: () => void }).dispose?.())
    },
    [assets],
  )

  const sets = useMemo(() => {
    const n = (v: number) => Math.round(v * density)
    return {
      shrubs: scatter(n(240), 'open', 101, [0.25, 0.6]),
      tufts: [...clumps(n(150), 5, 1.3, 'open', 102, [0.6, 1.2]), ...clumps(n(70), 4, 1.0, 'land', 108, [0.45, 0.85])],
      reeds: clumps(n(130), 7, 1.4, 'bank', 103, [0.7, 1.15]),
      shoreRocks: scatter(n(90), 'shore', 104, [0.12, 0.35]),
      rocks: scatter(n(90), 'open', 105, [0.15, 0.5]),
      trees: [...scatter(n(14), 'shore', 106, [0.9, 1.3]), ...scatter(n(16), 'open', 107, [0.8, 1.2])],
      crops: gardenCrops(),
    }
  }, [density])

  return (
    <group>
      <InstancedSet items={sets.shrubs} geometry={assets.shrub} material={assets.solid} palette={['#7f8a5a', '#8d9466', '#6f7b4c', '#9a9a6e']} squash={0.7} yOffset={0.35} />
      <InstancedSet items={sets.tufts} geometry={assets.tuft} material={assets.plant} palette={['#ffffff', '#f2ead0', '#e2e6c8']} shadows={false} />
      <InstancedSet items={sets.reeds} geometry={assets.reed} material={assets.plant} palette={['#ffffff', '#efe6c4', '#d8dcb0']} shadows={false} />
      <InstancedSet items={sets.shoreRocks} geometry={assets.rock} material={assets.stone} palette={['#b5ab98', '#9d9584', '#c4baa5']} yOffset={0.05} />
      <InstancedSet items={sets.rocks} geometry={assets.rock} material={assets.stone} palette={['#b9ae99', '#a59b88', '#cdbfa6']} yOffset={0.05} />
      <InstancedSet items={sets.crops} geometry={assets.crop} material={assets.plant} palette={['#ffffff', '#e8efd0']} shadows={false} />
      <InstancedSet items={sets.trees} geometry={assets.trunk} material={assets.solid} palette={['#5b4330', '#6a4e36']} />
      <InstancedSet items={sets.trees} geometry={assets.canopy} material={assets.solid} palette={['#6d7d44', '#7c8a50', '#5f7040', '#889457']} />
    </group>
  )
}
