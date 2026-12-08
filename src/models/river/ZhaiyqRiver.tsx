import { useEffect, useMemo } from 'react'
import * as THREE from 'three'
import type { Builder } from '../../utils/builder'
import { RIVER, riverCenterX, terrainHeight, WORLD } from '../../utils/terrain'
import { Built, useBuilt } from '../shared/Built'
import { getWaterMaterials } from '../shared/materials'
import { basket, pot } from '../shared/props'

/** Animated water ribbon following the river centre line across the whole diorama. */
export function RiverWater() {
  const geometry = useMemo(() => {
    const steps = 120
    const half = RIVER.width / 2 + 1.6
    const verts: number[] = []
    const uvs: number[] = []
    const idx: number[] = []
    for (let i = 0; i <= steps; i++) {
      const z = WORLD.minZ + ((WORLD.maxZ - WORLD.minZ) * i) / steps
      const cx = riverCenterX(z)
      for (const side of [-1, 1]) {
        verts.push(cx + side * half, RIVER.waterLevel, z)
        uvs.push(side * half, z)
      }
      if (i < steps) {
        const a = i * 2
        idx.push(a, a + 2, a + 1, a + 1, a + 2, a + 3)
      }
    }
    const g = new THREE.BufferGeometry()
    g.setAttribute('position', new THREE.Float32BufferAttribute(verts, 3))
    g.setAttribute('uv', new THREE.Float32BufferAttribute(uvs, 2))
    g.setIndex(idx)
    g.computeVertexNormals()
    return g
  }, [])
  useEffect(() => () => geometry.dispose(), [geometry])
  return <mesh geometry={geometry} material={getWaterMaterials().river} receiveShadow renderOrder={1} />
}

/** Wooden landing, a moored boat and fishing gear — local to the river location origin. */
function buildLanding(b: Builder, origin: [number, number]) {
  const ground = (lx: number, lz: number) => terrainHeight(origin[0] + lx, origin[1] + lz)
  const deckY = 0.12
  const x0 = -3.2
  const x1 = 3.4
  // Stringers and posts driven into the riverbed.
  for (const z of [0.75, 2.25]) {
    b.beam('timberDark', [x0, deckY - 0.1, z], [x1, deckY - 0.1, z], 0.08)
    for (const x of [-1.6, 0.4, 2.2, 3.3]) b.beam('timberDark', [x, Math.min(ground(x, z), -0.2) - 0.3, z], [x, deckY + 0.28, z], 0.09)
  }
  // Deck planks across the stringers.
  const n = Math.round((x1 - x0) / 0.3)
  for (let i = 0; i < n; i++) {
    const x = x0 + 0.15 + i * 0.3
    b.box(i % 3 === 1 ? 'timberDark' : 'timber', [x, deckY, 1.5 + ((i * 37) % 7) * 0.01], [0.27, 0.06, 1.7], { bevel: 0.01, grain: 'z' })
  }
  // Moored dugout boat with solid thick-walled hull, floorboard, thwarts and an oar.
  const boatPts = [
    [0, -0.95],
    [0.48, -0.88],
    [0.82, -0.68],
    [0.97, -0.35],
    [1.0, 0],
    [0.86, 0],
    [0.83, -0.12],
    [0.68, -0.2],
    [0.35, -0.22],
    [0, -0.22],
  ].map(([r, y]) => new THREE.Vector2(r, y))
  const boat = new THREE.LatheGeometry(boatPts, 18)
  b.add('timber', boat, [2.4, RIVER.waterLevel + 0.14, 3.35], 0.04, [0.55, 0.42, 2.3])
  b.add('timberDark', new THREE.CylinderGeometry(1, 1, 0.025, 16), [2.4, RIVER.waterLevel + 0.055, 3.35], 0.04, [0.38, 1, 1.5])
  for (const z of [-0.6, 0.7]) b.box('timber', [2.4 + z * 0.04, RIVER.waterLevel + 0.11, 3.35 + z], [0.88, 0.05, 0.2], { rot: 0.04, grain: 'x' })
  b.beam('timber', [1.9, RIVER.waterLevel + 0.2, 2.8], [3.0, RIVER.waterLevel + 0.15, 5.0], 0.035)
  b.beam('leather', [3.3, deckY + 0.2, 2.3], [2.5, RIVER.waterLevel + 0.18, 2.6], 0.015, 4)
  // Net-drying rack and baskets on the bank.
  const gy = ground(-1.5, 4.6)
  for (const z of [3.2, 6.0]) b.beam('timberDark', [-1.5, gy - 0.2, z], [-1.5, gy + 1.7, z], 0.06)
  b.beam('timber', [-1.5, gy + 1.65, 3.0], [-1.5, gy + 1.65, 6.2], 0.045)
  b.box('reedMat', [-1.5, gy + 1.05, 4.6], [0.02, 1.15, 2.8])
  basket(b, [-3.4, ground(-3.4, 0.6), 0.6], 0.3, 0.3, 'silver')
  basket(b, [-3.9, ground(-3.9, 1.4), 1.4], 0.24, 0.26)
  pot(b, 'khum', [-2.9, ground(-2.9, 2.6), 2.6], 0.75)
}

/** 07 — Zhaiyq River landscape (Жайық өзені): the landing is the selectable part. */
export function ZhaiyqRiver({ origin }: { origin: [number, number] }) {
  const parts = useBuilt((b) => buildLanding(b, origin), [origin[0], origin[1]])
  return <Built parts={parts} />
}
