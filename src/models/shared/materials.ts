import * as THREE from 'three'
import { getTextures } from '../../utils/textures'
import type { MaterialKey } from './materialKeys'

type MaterialMap = Record<MaterialKey, THREE.Material>

let materials: MaterialMap | null = null

function standard(params: THREE.MeshStandardMaterialParameters) {
  return new THREE.MeshStandardMaterial({ roughness: 0.95, metalness: 0, ...params })
}

function create(): MaterialMap {
  const t = getTextures()
  const bumped = (set: { map: THREE.Texture; bump: THREE.Texture }, color: string, bumpScale = 1.4, extra: THREE.MeshStandardMaterialParameters = {}) =>
    standard({ map: set.map, bumpMap: set.bump, bumpScale, color, ...extra })

  return {
    adobe: bumped(t.adobe, '#e6cbb0', 2.2),
    adobeWarm: bumped(t.adobe, '#dcbb9c', 2),
    // Trodden, darker earth of the enclosed yards (streets stay paler).
    yardEarth: bumped(t.ground, '#d0b190', 1.6),
    mudbrick: bumped(t.mudbrick, '#e9ceb3', 2.6),
    blockWall: bumped(t.blocks, '#eed8c2', 3.4),
    domePlaster: bumped(t.adobe, '#f3dfc4', 1.1),
    plaster: bumped(t.adobe, '#fbf1e2', 0.8),
    brick: bumped(t.brick, '#f6e2d4', 2.4, { roughness: 0.9 }),
    brickDark: bumped(t.brick, '#d8b49c', 2.4, { roughness: 0.9 }),
    brickFloor: bumped(t.brick, '#d9b9a2', 1.6),
    timber: bumped(t.timber, '#f0dcc8', 1.8, { roughness: 0.85 }),
    timberDark: bumped(t.timber, '#a88c76', 1.8, { roughness: 0.85 }),
    thatch: bumped(t.thatch, '#d4c6ae', 2.6),
    reedMat: bumped(t.thatch, '#cbbd9f', 1.4),
    stone: bumped(t.stone, '#ffffff', 2),
    clay: bumped(t.clay, '#c0683f', 0.6, { roughness: 0.78 }),
    clayBuff: bumped(t.clay, '#d2a376', 0.6, { roughness: 0.82 }),
    glaze: standard({ color: '#3d8e88', roughness: 0.28, metalness: 0.05 }),
    iron: standard({ color: '#3c3a37', roughness: 0.55, metalness: 0.75 }),
    gold: standard({ color: '#d6ab4e', roughness: 0.28, metalness: 1 }),
    silver: standard({ color: '#d2d4d6', roughness: 0.3, metalness: 1 }),
    textileRed: bumped(t.textileRed, '#ffffff', 0.6, { side: THREE.DoubleSide }),
    textileBlue: bumped(t.textileBlue, '#ffffff', 0.6, { side: THREE.DoubleSide }),
    textileOchre: bumped(t.textileOchre, '#ffffff', 0.6, { side: THREE.DoubleSide }),
    leather: standard({ color: '#6b4429', roughness: 0.7 }),
    void: standard({ color: '#1d140e', roughness: 1 }),
    ember: standard({ color: '#3a1a0a', emissive: '#ff6a1f', emissiveIntensity: 2.2, roughness: 1, toneMapped: false }),
    foliage: standard({ color: '#7c8846', roughness: 0.9 }),
    // Figures: plain dyed cloth, skin, white caps and animal hide.
    robeBlue: standard({ color: '#3f5f86', roughness: 0.9 }),
    robeRed: standard({ color: '#8e3b2c', roughness: 0.9 }),
    robeBrown: standard({ color: '#7a5233', roughness: 0.9 }),
    robeTeal: standard({ color: '#3c776f', roughness: 0.9 }),
    robeCream: standard({ color: '#d8c6a2', roughness: 0.9 }),
    skin: standard({ color: '#b07a55', roughness: 0.75 }),
    capWhite: standard({ color: '#ece3d2', roughness: 0.9 }),
    hide: standard({ color: '#6b4a36', roughness: 0.85 }),
    feather: standard({ color: '#efe6d6', roughness: 0.9 }),
  }
}

/** Shared material registry: every building reuses the same handful of materials. */
export function getMaterials(): MaterialMap {
  if (!materials) materials = create()
  return materials
}

/** Water for pools and the river: shared animated ripple normal map. */
let water: { river: THREE.MeshStandardMaterial; pool: THREE.MeshStandardMaterial } | null = null

export function getWaterMaterials() {
  if (!water) {
    const normal = getTextures().water
    const riverNormal = normal.clone()
    riverNormal.repeat.set(0.09, 0.05)
    const poolNormal = normal.clone()
    poolNormal.repeat.set(0.6, 0.6)
    water = {
      river: new THREE.MeshStandardMaterial({
        color: '#33666c',
        roughness: 0.22,
        metalness: 0.05,
        normalMap: riverNormal,
        normalScale: new THREE.Vector2(0.16, 0.16),
        transparent: true,
        opacity: 0.9,
      }),
      pool: new THREE.MeshStandardMaterial({
        color: '#5a9d98',
        roughness: 0.15,
        metalness: 0.05,
        normalMap: poolNormal,
        normalScale: new THREE.Vector2(0.12, 0.12),
        transparent: true,
        opacity: 0.85,
      }),
    }
  }
  return water
}
