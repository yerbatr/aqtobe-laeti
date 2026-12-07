import * as THREE from 'three'
import { clamp, fbm, hash2, periodicNoise } from './math'

/**
 * Procedural, tileable canvas textures. Generated once on load — no image
 * downloads and no external asset pipeline. Each painter returns an RGB colour
 * and a height value used for the matching bump map.
 */
type Painter = (u: number, v: number, px: number, py: number) => [r: number, g: number, b: number, h: number]

interface TextureSet {
  map: THREE.CanvasTexture
  bump: THREE.CanvasTexture
}

function paint(size: number, painter: Painter, metresPerTile: number): TextureSet {
  const colorCanvas = document.createElement('canvas')
  const bumpCanvas = document.createElement('canvas')
  colorCanvas.width = colorCanvas.height = bumpCanvas.width = bumpCanvas.height = size
  const cctx = colorCanvas.getContext('2d')!
  const bctx = bumpCanvas.getContext('2d')!
  const color = cctx.createImageData(size, size)
  const bump = bctx.createImageData(size, size)
  for (let py = 0; py < size; py++) {
    for (let px = 0; px < size; px++) {
      const [r, g, b, h] = painter(px / size, py / size, px, py)
      const i = (py * size + px) * 4
      color.data[i] = clamp(r, 0, 255)
      color.data[i + 1] = clamp(g, 0, 255)
      color.data[i + 2] = clamp(b, 0, 255)
      color.data[i + 3] = 255
      const hv = clamp(h * 255, 0, 255)
      bump.data[i] = bump.data[i + 1] = bump.data[i + 2] = hv
      bump.data[i + 3] = 255
    }
  }
  cctx.putImageData(color, 0, 0)
  bctx.putImageData(bump, 0, 0)
  const make = (canvas: HTMLCanvasElement, srgb: boolean) => {
    const t = new THREE.CanvasTexture(canvas)
    t.wrapS = t.wrapT = THREE.RepeatWrapping
    t.repeat.set(1 / metresPerTile, 1 / metresPerTile)
    t.anisotropy = 4
    if (srgb) t.colorSpace = THREE.SRGBColorSpace
    return t
  }
  return { map: make(colorCanvas, true), bump: make(bumpCanvas, false) }
}

/** Running-bond masonry cell lookup. Returns local coords inside the unit and its id. */
function bond(u: number, v: number, rows: number, cols: number) {
  const row = Math.floor(v * rows)
  const offset = row % 2 === 0 ? 0 : 0.5 / cols
  const uu = (u + offset) % 1
  const col = Math.floor(uu * cols)
  const lx = uu * cols - col
  const ly = v * rows - row
  return { row, col: col % cols, lx, ly }
}

const painters = {
  /** Sun-dried clay plaster with straw flecks and faint mud-brick courses. */
  adobe(courses: boolean, seed: number): Painter {
    return (u, v) => {
      const blot = fbm(u, v, 6, 4, seed)
      const grain = periodicNoise(u * 128, v * 128, 128, seed + 3)
      let h = 0.55 + (blot - 0.5) * 0.5 + (grain - 0.5) * 0.18
      let shade = (blot - 0.5) * 34 + (grain - 0.5) * 12
      if (courses) {
        const c = bond(u, v, 6, 4)
        const jitter = (fbm(u, v, 24, 2, seed + 9) - 0.5) * 0.05
        const edge = Math.min(c.ly + jitter, 1 - c.ly - jitter, (c.lx + jitter) * 1.5, (1 - c.lx - jitter) * 1.5)
        const joint = clamp(edge / 0.035, 0, 1)
        h *= 0.55 + 0.45 * joint
        shade -= (1 - joint) * 16
        shade += (hash2(c.row, c.col, seed) - 0.5) * 10
      }
      const straw = hash2(Math.floor(u * 180), Math.floor(v * 420), seed + 5) > 0.985 ? 22 : 0
      return [204 + shade + straw, 172 + shade * 0.9 + straw * 0.8, 128 + shade * 0.75, h]
    }
  },
  /**
   * Large hand-moulded clay blocks (as on the reference model's compound walls):
   * pillow-shaped faces, wide shadowed joints, per-block tone shifts.
   */
  blocks(seed: number): Painter {
    return (u, v) => {
      // Tile = 2 m: 4 courses of 0.5 m, blocks ~1 m long.
      const c = bond(u, v, 4, 2)
      const wob = (fbm(u, v, 12, 3, seed) - 0.5) * 0.07
      const k = 2 // block length / course height (in tile-normalised units: 0.5 / 0.25)
      const edge = Math.min(c.ly + wob, 1 - c.ly - wob, (c.lx + wob * 0.5) * k, (1 - c.lx - wob * 0.5) * k)
      const n = fbm(u, v, 10, 4, seed + 2) - 0.5
      const fine = periodicNoise(u * 160, v * 160, 160, seed + 4) - 0.5
      const tone = (hash2(c.row, c.col, seed) - 0.5) * 22
      if (edge < 0.05) {
        const m = 150 + n * 20
        return [m, m * 0.82, m * 0.62, 0.05]
      }
      const pillow = Math.sqrt(clamp((edge - 0.05) / 0.22, 0, 1))
      const shade = tone + n * 26 + fine * 10 - (1 - pillow) * 26
      return [214 + shade, 186 + shade * 0.92, 140 + shade * 0.8, 0.25 + pillow * 0.55 + n * 0.25 + fine * 0.1]
    }
  },
  /** Fired brick with recessed lime mortar joints. */
  brick(seed: number): Painter {
    return (u, v) => {
      // 8 courses x 3 bricks per metre: slightly oversized so courses read at diorama distance.
      const c = bond(u, v, 8, 3)
      const k = 0.333 / 0.125 // brick width / course height, so joints have equal thickness
      const edge = Math.min(c.ly, 1 - c.ly, c.lx * k, (1 - c.lx) * k)
      const mortar = edge < 0.06
      const variation = hash2(c.row, c.col, seed) - 0.5
      const n = fbm(u, v, 16, 3, seed + 1) - 0.5
      if (mortar) {
        const m = 178 + n * 20
        return [m, m * 0.86, m * 0.72, 0.2 + n * 0.1]
      }
      const burnt = hash2(c.row, c.col, seed + 7) > 0.88 ? -22 : 0
      const r = 196 + variation * 24 + n * 20 + burnt
      const bevel = clamp((edge - 0.06) / 0.1, 0, 1)
      return [r, r * 0.71 + variation * 6, r * 0.58, 0.55 + bevel * 0.3 + n * 0.12]
    }
  },
  /** Timber with grain running along V. */
  timber(seed: number, base: [number, number, number]): Painter {
    return (u, v) => {
      const streak = fbm(u * 1, v * 0.06, 18, 4, seed)
      const fine = periodicNoise(u * 96, v * 6, 96, seed + 2)
      const ring = Math.sin((u * 40 + streak * 6) * Math.PI) * 0.5 + 0.5
      const shade = (streak - 0.5) * 46 + (fine - 0.5) * 16 + ring * 10
      const crack = fine > 0.93 ? -30 : 0
      return [base[0] + shade + crack, base[1] + shade * 0.8 + crack, base[2] + shade * 0.6 + crack, 0.45 + (streak - 0.5) * 0.6 + ring * 0.15]
    }
  },
  /** Bundled reed / straw thatch: strands along V. */
  thatch(seed: number): Painter {
    return (u, v) => {
      const strand = periodicNoise(u * 220, v * 6, 220, seed)
      const clump = fbm(u, v, 8, 3, seed + 4)
      const layer = (v * 9) % 1
      const shadow = layer > 0.86 ? -40 * ((layer - 0.86) / 0.14) : 0
      const s = (strand - 0.5) * 60 + (clump - 0.5) * 30 + shadow
      return [202 + s, 166 + s * 0.9, 96 + s * 0.6, 0.35 + strand * 0.45 + (shadow / 40) * 0.25]
    }
  },
  /** Irregular grey-beige stone blocks. */
  stone(seed: number): Painter {
    return (u, v) => {
      const c = bond(u, v, 4, 3)
      const wobble = (fbm(u, v, 10, 3, seed) - 0.5) * 0.25
      const edge = Math.min(c.ly + wobble, 1 - c.ly - wobble, c.lx + wobble, 1 - c.lx - wobble)
      const joint = edge < 0.07
      const n = fbm(u, v, 20, 4, seed + 3) - 0.5
      const tone = (hash2(c.row, c.col, seed) - 0.5) * 30
      if (joint) return [120 + n * 20, 108 + n * 20, 92 + n * 20, 0.1]
      const g = 168 + tone + n * 40
      return [g, g * 0.95, g * 0.85, 0.5 + n * 0.5 + clamp(edge * 2, 0, 0.3)]
    }
  },
  /** Fine clay / terracotta surface for pottery. */
  clay(seed: number): Painter {
    return (u, v) => {
      const n = fbm(u, v, 8, 4, seed) - 0.5
      const ring = Math.sin(v * Math.PI * 90) * 0.5 + 0.5
      const s = n * 30 + ring * 6
      return [230 + s, 230 + s, 230 + s, 0.5 + n * 0.3 + ring * 0.12]
    }
  },
  /** Woven textile with a simple border and lozenge band (generic, not a specific pattern). */
  textile(seed: number, base: [number, number, number], accent: [number, number, number]): Painter {
    return (u, v) => {
      const weave = ((Math.floor(u * 256) + Math.floor(v * 256)) % 2) * 8
      const band = v % 0.5
      const lozenge = Math.abs(((u * 8) % 1) - 0.5) + Math.abs(((band * 8) % 1) - 0.5) < 0.32 && band > 0.18 && band < 0.32
      const stripe = band < 0.04 || (band > 0.46 && band < 0.5)
      const n = (fbm(u, v, 8, 2, seed) - 0.5) * 20
      const c = lozenge || stripe ? accent : base
      return [c[0] + weave + n, c[1] + weave + n, c[2] + weave + n, 0.5 + weave / 32]
    }
  },
  /** Dry sandy ground: sun-cracked crust, grit and small pebbles. */
  ground(seed: number): Painter {
    return (u, v) => {
      const n = fbm(u, v, 6, 5, seed) - 0.5
      const fine = periodicNoise(u * 256, v * 256, 256, seed + 1) - 0.5
      const pebble = hash2(Math.floor(u * 96), Math.floor(v * 96), seed + 2) > 0.94
      // Ridged noise gives a network of thin cracks in the dried mud.
      const r = fbm(u, v, 9, 3, seed + 6)
      const crack = clamp(1 - Math.abs(r - 0.5) / 0.018, 0, 1) * clamp((fbm(u, v, 4, 2, seed + 9) - 0.42) * 6, 0, 1)
      const s = n * 30 + fine * 16 + (pebble ? -22 : 0) - crack * 40
      return [222 + s, 200 + s * 0.95, 164 + s * 0.85, 0.5 + n * 0.5 + fine * 0.3 + (pebble ? 0.25 : 0) - crack * 0.4]
    }
  },
  /** Packed earth for paths. */
  path(seed: number): Painter {
    return (u, v) => {
      const n = fbm(u, v, 5, 5, seed) - 0.5
      const rut = Math.sin(u * Math.PI * 6 + n * 2) * 0.5 + 0.5
      const pebble = hash2(Math.floor(u * 140), Math.floor(v * 140), seed + 8) > 0.95
      const s = n * 40 + rut * 8 + (pebble ? 20 : 0)
      return [214 + s, 196 + s, 168 + s, 0.45 + n * 0.5 + (pebble ? 0.3 : 0)]
    }
  },
}

/** Normal map for water ripples, from tileable noise. */
function waterNormal(size: number) {
  const canvas = document.createElement('canvas')
  canvas.width = canvas.height = size
  const ctx = canvas.getContext('2d')!
  const img = ctx.createImageData(size, size)
  const height = (u: number, v: number) => fbm(u, v, 6, 4, 77) * 0.7 + fbm(u, v * 1.0, 14, 2, 91) * 0.3
  const e = 1 / size
  for (let y = 0; y < size; y++) {
    for (let x = 0; x < size; x++) {
      const u = x / size
      const v = y / size
      const dx = (height(u + e, v) - height(u - e, v)) * 18
      const dy = (height(u, v + e) - height(u, v - e)) * 18
      const len = Math.hypot(dx, dy, 1)
      const i = (y * size + x) * 4
      img.data[i] = ((-dx / len) * 0.5 + 0.5) * 255
      img.data[i + 1] = ((-dy / len) * 0.5 + 0.5) * 255
      img.data[i + 2] = ((1 / len) * 0.5 + 0.5) * 255
      img.data[i + 3] = 255
    }
  }
  ctx.putImageData(img, 0, 0)
  const t = new THREE.CanvasTexture(canvas)
  t.wrapS = t.wrapT = THREE.RepeatWrapping
  return t
}

let cache: ReturnType<typeof generate> | null = null

function generate() {
  return {
    adobe: paint(256, painters.adobe(false, 11), 2),
    mudbrick: paint(256, painters.adobe(true, 12), 2),
    blocks: paint(256, painters.blocks(13), 2),
    brick: paint(256, painters.brick(21), 1),
    timber: paint(128, painters.timber(31, [118, 80, 50]), 0.8),
    thatch: paint(256, painters.thatch(41), 1.2),
    stone: paint(256, painters.stone(51), 1.6),
    clay: paint(128, painters.clay(61), 0.6),
    textileRed: paint(128, painters.textile(71, [150, 52, 38], [214, 170, 92]), 1),
    textileBlue: paint(128, painters.textile(72, [52, 74, 102], [206, 170, 104]), 1),
    textileOchre: paint(128, painters.textile(73, [184, 132, 62], [118, 42, 32]), 1),
    ground: paint(256, painters.ground(81), 5),
    path: paint(256, painters.path(82), 3),
    water: waterNormal(128),
  }
}

/** Lazily generates (once) and returns every procedural texture. */
export function getTextures() {
  if (!cache) cache = generate()
  return cache
}
