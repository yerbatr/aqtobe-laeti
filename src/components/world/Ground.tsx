import { useEffect, useMemo } from 'react'
import * as THREE from 'three'
import { getTextures } from '../../utils/textures'
import { openLandMask, RIVER, riverCenterX, riverOffset, terrainHeight, WORLD } from '../../utils/terrain'
import { smoothstep } from '../../utils/math'

const STEP = 0.75

function buildTerrain() {
  const nx = Math.round((WORLD.maxX - WORLD.minX) / STEP)
  const nz = Math.round((WORLD.maxZ - WORLD.minZ) / STEP)
  const positions = new Float32Array((nx + 1) * (nz + 1) * 3)
  const colors = new Float32Array((nx + 1) * (nz + 1) * 3)
  const uvs = new Float32Array((nx + 1) * (nz + 1) * 2)
  const indices: number[] = []
  const town = new THREE.Color('#dcbfa6')
  const steppe = new THREE.Color('#d3b69c')
  const damp = new THREE.Color('#b09a74')
  const bed = new THREE.Color('#6f6450')
  const c = new THREE.Color()
  let i = 0
  for (let iz = 0; iz <= nz; iz++) {
    for (let ix = 0; ix <= nx; ix++) {
      const x = WORLD.minX + ix * STEP
      const z = WORLD.minZ + iz * STEP
      const y = terrainHeight(x, z)
      positions.set([x, y, z], i * 3)
      uvs.set([x, z], i * 2)
      const open = openLandMask(x, z)
      const d = Math.abs(riverOffset(x, z))
      const wet = smoothstep(RIVER.width / 2 + 1.8, RIVER.width / 2 + 0.2, d)
      const under = smoothstep(RIVER.width / 2, RIVER.width / 2 - 1.5, d)
      const patch = 0.5 + 0.5 * Math.sin(x * 0.31 + Math.sin(z * 0.23) * 2) * Math.cos(z * 0.27)
      c.copy(town).lerp(steppe, open * (0.4 + 0.4 * patch))
      c.lerp(damp, wet * 0.75).lerp(bed, under)
      colors.set([c.r, c.g, c.b], i * 3)
      i++
    }
  }
  for (let iz = 0; iz < nz; iz++) {
    for (let ix = 0; ix < nx; ix++) {
      const a = iz * (nx + 1) + ix
      const b = a + 1
      const cc = a + nx + 1
      const d = cc + 1
      indices.push(a, cc, b, b, cc, d)
    }
  }
  const g = new THREE.BufferGeometry()
  g.setAttribute('position', new THREE.BufferAttribute(positions, 3))
  g.setAttribute('color', new THREE.BufferAttribute(colors, 3))
  g.setAttribute('uv', new THREE.BufferAttribute(uvs, 2))
  g.setIndex(indices)
  g.computeVertexNormals()
  return g
}

/** Vertical "cut" faces around the model so it reads as a museum diorama block. */
function buildSkirt() {
  const verts: number[] = []
  const uvs: number[] = []
  const bottom = -WORLD.plinthDepth
  const edge = (pts: [number, number][]) => {
    for (let k = 0; k < pts.length - 1; k++) {
      const [x0, z0] = pts[k]
      const [x1, z1] = pts[k + 1]
      const y0 = terrainHeight(x0, z0)
      const y1 = terrainHeight(x1, z1)
      const u0 = k * STEP
      const u1 = (k + 1) * STEP
      verts.push(x0, y0, z0, x0, bottom, z0, x1, y1, z1, x1, y1, z1, x0, bottom, z0, x1, bottom, z1)
      uvs.push(u0, y0, u0, bottom, u1, y1, u1, y1, u0, bottom, u1, bottom)
    }
  }
  const line = (ax: number, az: number, bx: number, bz: number) => {
    const n = Math.round(Math.hypot(bx - ax, bz - az) / STEP)
    return Array.from({ length: n + 1 }, (_, k) => [ax + ((bx - ax) * k) / n, az + ((bz - az) * k) / n] as [number, number])
  }
  edge(line(WORLD.minX, WORLD.maxZ, WORLD.maxX, WORLD.maxZ))
  edge(line(WORLD.maxX, WORLD.maxZ, WORLD.maxX, WORLD.minZ))
  edge(line(WORLD.maxX, WORLD.minZ, WORLD.minX, WORLD.minZ))
  edge(line(WORLD.minX, WORLD.minZ, WORLD.minX, WORLD.maxZ))
  const g = new THREE.BufferGeometry()
  g.setAttribute('position', new THREE.Float32BufferAttribute(verts, 3))
  g.setAttribute('uv', new THREE.Float32BufferAttribute(uvs, 2))
  g.computeVertexNormals()
  return g
}

/** Water visible in the cut faces where the river leaves the diorama. */
function buildRiverCuts() {
  const verts: number[] = []
  for (const z of [WORLD.minZ, WORLD.maxZ]) {
    const cx = riverCenterX(z)
    const n = 24
    const half = RIVER.width / 2 + 1
    for (let k = 0; k < n; k++) {
      const xa = cx - half + (2 * half * k) / n
      const xb = cx - half + (2 * half * (k + 1)) / n
      const ya = Math.min(terrainHeight(xa, z), RIVER.waterLevel)
      const yb = Math.min(terrainHeight(xb, z), RIVER.waterLevel)
      const w = RIVER.waterLevel
      const off = z > 0 ? 0.01 : -0.01
      verts.push(xa, w, z + off, xa, ya, z + off, xb, w, z + off, xb, w, z + off, xa, ya, z + off, xb, yb, z + off)
    }
  }
  const g = new THREE.BufferGeometry()
  g.setAttribute('position', new THREE.Float32BufferAttribute(verts, 3))
  g.computeVertexNormals()
  return g
}

export function Ground() {
  const tex = getTextures()
  const terrain = useMemo(buildTerrain, [])
  const skirt = useMemo(buildSkirt, [])
  const cuts = useMemo(buildRiverCuts, [])
  const { mats, wood } = useMemo(() => {
    // Polished timber sides, grain running horizontally like a display case.
    const w = tex.timber.map.clone()
    w.center.set(0.5, 0.5)
    w.rotation = Math.PI / 2
    w.repeat.set(0.6, 0.25)
    return {
      wood: w,
      mats: {
        ground: new THREE.MeshStandardMaterial({ map: tex.ground.map, bumpMap: tex.ground.bump, bumpScale: 1.4, vertexColors: true, roughness: 1 }),
        skirt: new THREE.MeshStandardMaterial({ map: w, color: '#a8754e', roughness: 0.55, side: THREE.DoubleSide }),
        cut: new THREE.MeshStandardMaterial({ color: '#3d7570', roughness: 0.3, side: THREE.DoubleSide }),
        frame: new THREE.MeshStandardMaterial({ color: '#4a3324', roughness: 0.55, metalness: 0.05 }),
        rim: new THREE.MeshStandardMaterial({ map: w, color: '#8a5a38', roughness: 0.5 }),
      },
    }
  }, [tex])
  useEffect(
    () => () => {
      terrain.dispose()
      skirt.dispose()
      cuts.dispose()
      wood.dispose()
      Object.values(mats).forEach((m) => m.dispose())
    },
    [terrain, skirt, cuts, wood, mats],
  )
  const W = WORLD.maxX - WORLD.minX
  const D = WORLD.maxZ - WORLD.minZ
  const frameH = 0.7
  const frameY = -WORLD.plinthDepth - frameH / 2 + 0.25
  const cx = (WORLD.minX + WORLD.maxX) / 2
  const cz = (WORLD.minZ + WORLD.maxZ) / 2
  const rimW = 0.5
  const rimH = 0.55
  const rimY = 0.22 - rimH / 2
  return (
    <group>
      <mesh geometry={terrain} material={mats.ground} receiveShadow />
      {/* Raised timber lip around the board, as on the museum model. */}
      <mesh material={mats.rim} position={[cx, rimY, WORLD.maxZ + rimW / 2]} castShadow receiveShadow>
        <boxGeometry args={[W + rimW * 2, rimH, rimW]} />
      </mesh>
      <mesh material={mats.rim} position={[cx, rimY, WORLD.minZ - rimW / 2]} castShadow receiveShadow>
        <boxGeometry args={[W + rimW * 2, rimH, rimW]} />
      </mesh>
      <mesh material={mats.rim} position={[WORLD.minX - rimW / 2, rimY, cz]} castShadow receiveShadow>
        <boxGeometry args={[rimW, rimH, D]} />
      </mesh>
      <mesh material={mats.rim} position={[WORLD.maxX + rimW / 2, rimY, cz]} castShadow receiveShadow>
        <boxGeometry args={[rimW, rimH, D]} />
      </mesh>
      <mesh geometry={skirt} material={mats.skirt} />
      <mesh geometry={cuts} material={mats.cut} />
      {/* Walnut display base */}
      <mesh material={mats.frame} position={[(WORLD.minX + WORLD.maxX) / 2, frameY, (WORLD.minZ + WORLD.maxZ) / 2]} receiveShadow>
        <boxGeometry args={[W + 1.4, frameH, D + 1.4]} />
      </mesh>
      <mesh material={mats.frame} position={[(WORLD.minX + WORLD.maxX) / 2, frameY - frameH / 2 - 0.12, (WORLD.minZ + WORLD.maxZ) / 2]}>
        <boxGeometry args={[W + 2.2, 0.24, D + 2.2]} />
      </mesh>
    </group>
  )
}
