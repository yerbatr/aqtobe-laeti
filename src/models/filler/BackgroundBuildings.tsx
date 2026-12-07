import { COMPOUNDS, PERIMETER, STALL } from '../../data/layout'
import type { Builder, V3 } from '../../utils/builder'
import { terrainHeight } from '../../utils/terrain'
import { Built, useBuilt } from '../shared/Built'
import { boundaryWall, compoundWalls } from '../shared/compound'
import { chicken, donkey, person, seatedPerson, type PersonOpts } from '../shared/figures'
import { awning, poleRoof, post, thatchRoof, wall } from '../shared/parts'
import { basket, bench, chest, firewood, ladder, pot, potCluster, rug, shelves, table, tandyr } from '../shared/props'
import { tree } from '../courtyard/EnclosedCourtyard'
import { dwelling } from '../residence/ResidentialHouse'

/**
 * The town fabric around the seven modules, traced from the reference model:
 * every compound wall, the side buildings and lean-tos inside the compounds,
 * the market stall, trees, townspeople and animals.
 */

const g = (x: number, z: number): V3 => [x, terrainHeight(x, z), z]

/** Open-fronted shed: back wall, two posts and a sloping reed-thatch roof; +Z is the open side. */
function shed(b: Builder, x: number, z: number, rotY: number, w: number, d: number, seed: number) {
  b.with(g(x, z), rotY, () => {
    for (const sx of [-1, 1]) post(b, sx * (w / 2 - 0.2), d / 2 - 0.2, 2.1)
    wall(b, 'mudbrick', [-w / 2, -d / 2], [w / 2, -d / 2], 2.45, 0.4, { seed })
    thatchRoof(b, w + 0.4, d + 0.4, 2.55, 2.15, { seed, thickness: 0.26 })
  })
}

/** Shade canopy: four posts, pole roof and a reed mat on top. */
function canopy(b: Builder, x: number, z: number, w: number, d: number, seed: number) {
  b.with(g(x, z), 0, () => {
    for (const [px, pz] of [
      [-w / 2 + 0.2, -d / 2 + 0.2],
      [w / 2 - 0.2, -d / 2 + 0.2],
      [-w / 2 + 0.2, d / 2 - 0.2],
      [w / 2 - 0.2, d / 2 - 0.2],
    ])
      post(b, px, pz, 2.2)
    poleRoof(b, w, d, 2.35, 2.2, seed)
    b.box('reedMat', [0, 2.5, 0], [w - 0.2, 0.05, d - 0.2], { rot: [0.03, 0, 0] })
  })
}

/** House facing +Z after rotation. */
function house(b: Builder, x: number, z: number, rotY: number, w: number, d: number, h: number, seed: number, doorX = 0) {
  b.with(g(x, z), rotY, () => dwelling(b, w, d, h, { doorX, windows: [w * 0.3], seed }))
}

type RoomKind = 'living' | 'store' | 'craft'

/**
 * A room shown open to view, as rooms are on the reference model: back and side
 * walls, short front returns, open rafters instead of a roof, and the furnishings
 * inside (carpets, hangings, shelves, chests, vessels). +Z is the open front.
 */
function openRoom(b: Builder, x: number, z: number, rotY: number, w: number, d: number, kind: RoomKind, seed: number) {
  const h = 2.5
  b.with(g(x, z), rotY, () => {
    b.box('adobeWarm', [0, 0.02, 0], [w, 0.1, d], { bevel: 0.03 })
    wall(b, 'mudbrick', [-w / 2, -d / 2], [w / 2, -d / 2], h, 0.4, { seed })
    wall(b, 'mudbrick', [-w / 2 + 0.2, -d / 2 + 0.2], [-w / 2 + 0.2, d / 2], h, 0.4, { seed: seed + 1 })
    wall(b, 'mudbrick', [w / 2 - 0.2, -d / 2 + 0.2], [w / 2 - 0.2, d / 2], h, 0.4, { seed: seed + 2 })
    wall(b, 'mudbrick', [-w / 2, d / 2 - 0.2], [-w / 2 + 0.9, d / 2 - 0.2], h, 0.4, { seed: seed + 3 })
    wall(b, 'mudbrick', [w / 2 - 0.9, d / 2 - 0.2], [w / 2, d / 2 - 0.2], h, 0.4, { seed: seed + 4 })
    // Open rafters across the top, with their ends showing on the front.
    const n = Math.max(3, Math.round(w / 0.9))
    for (let i = 0; i < n; i++) {
      const bx = -w / 2 + 0.45 + ((w - 0.9) * i) / (n - 1)
      b.beam('timberDark', [bx, h + 0.08, -d / 2 - 0.1], [bx, h + 0.08, d / 2 + 0.25], 0.075, 6)
    }
    b.beam('timberDark', [-w / 2 - 0.1, h - 0.05, d / 2 - 0.2], [w / 2 + 0.1, h - 0.05, d / 2 - 0.2], 0.1)
    if (kind === 'living') {
      rug(b, seed % 2 ? 'textileRed' : 'textileBlue', [0, 0.08, 0], 0, w - 1.3, d - 1.1)
      b.box('textileOchre', [0, 1.4, -d / 2 + 0.22], [Math.min(2.2, w - 1.4), 1.2, 0.03])
      chest(b, [-w / 2 + 0.85, 0.08, -d / 2 + 0.65], 0.1)
      for (let i = 0; i < 3; i++) b.cylinder(i % 2 ? 'textileBlue' : 'textileRed', [w / 2 - 0.75, 0.2 + i * 0.16, -d / 2 + 0.55], 0.28, 0.3, 0.14, { segments: 10 })
      pot(b, 'jug', [w / 2 - 0.7, 0.08, d / 2 - 0.9], 0.9)
    } else if (kind === 'store') {
      shelves(b, [0, 0.08, -d / 2 + 0.45], 0, Math.min(3, w - 1.2), 1.9, 3, seed)
      for (let i = 0; i < 4; i++) pot(b, 'khum', [-w / 2 + 0.85 + i * 0.75, 0.08, d / 2 - 1.0], 0.85 + (i % 2) * 0.1, i % 2 ? 'clayBuff' : 'clay')
      basket(b, [w / 2 - 0.8, 0.08, 0], 0.3, 0.34, 'clayBuff')
    } else {
      table(b, [0, 0.08, -0.2], 0, Math.min(1.8, w - 1.6), 0.7, 0.72)
      for (let i = 0; i < 4; i++) pot(b, i % 2 ? 'bowl' : 'jug', [-0.55 + i * 0.37, 0.8, -0.2], 0.7, i % 2 ? 'clayBuff' : 'clay')
      b.box('textileRed', [0, 1.4, -d / 2 + 0.22], [1.4, 1, 0.03])
      basket(b, [-w / 2 + 0.8, 0.08, -d / 2 + 0.7], 0.3, 0.34, 'clay')
    }
  })
}

function walk(b: Builder, x: number, z: number, rotY: number, o: PersonOpts) {
  person(b, g(x, z), rotY, o)
}

function blacksmithCompound(b: Builder) {
  openRoom(b, -24.3, -16.6, 0, 4.4, 5.2, 'store', 101)
  shed(b, -25.4, -10.4, Math.PI / 2, 4.6, 2.4, 102)
  house(b, -12.75, -8.9, -Math.PI / 2, 5.8, 2.6, 2.6, 103, -0.8)
  shed(b, -23.6, -6.2, Math.PI, 3.4, 1.6, 104)
  // Flagstone working yard in front of the forge.
  b.box('stone', [-18.6, -0.02, -8.7], [8.4, 0.1, 6.2], { bevel: 0.03 })
  table(b, g(-19.6, -8.4), 0, 1.3, 0.7, 0.78)
  for (let i = 0; i < 3; i++) b.box('iron', [-20 + i * 0.35, 0.83, -8.4], [0.08, 0.05, 0.44], { rot: 0.2 * i })
  b.cylinder('timberDark', [-15.2, 0.35, -7.4], 0.32, 0.29, 0.7, { segments: 14 })
  potCluster(b, g(-14.9, -6.2), 3, 105, 0.45)
  firewood(b, g(-26.1, -14.2), Math.PI / 2, 1.6, 3, 106)
  // The smith at the anvil and a helper at the work table.
  walk(b, -16.95, -14.55, Math.PI, { robe: 'robeBrown', sash: 'leather', head: 'cap', pose: 'work' })
  walk(b, -19.6, -7.75, Math.PI, { robe: 'robeBlue', sash: 'textileRed', head: 'cap', pose: 'work' })
}

function jewelryCompound(b: Builder) {
  house(b, -8.3, -12, Math.PI / 2, 8, 2.6, 2.7, 111, 1.4)
  openRoom(b, -7.6, -18.1, 0, 4, 2.8, 'living', 112)
  canopy(b, 3.35, -9.9, 2.5, 4.2, 113)
  // Carpet in the yard with a low table where the jewellers sit and work.
  rug(b, 'textileRed', [-1.6, 0.03, -8.4], 0, 4.4, 3)
  table(b, [-1.6, 0.03, -8.4], 0, 1.7, 0.85, 0.42)
  for (let i = 0; i < 4; i++) pot(b, i % 2 ? 'plate' : 'bowl', [-2.2 + i * 0.4, 0.45, -8.4 + (i % 2) * 0.15], 0.6, i % 2 ? 'silver' : 'gold')
  seatedPerson(b, [-1.6, 0.04, -9.35], 0, { robe: 'robeTeal', sash: 'textileOchre', head: 'turban' })
  seatedPerson(b, [-2.95, 0.04, -8.2], Math.PI / 2, { robe: 'robeBlue', head: 'turban' })
  seatedPerson(b, [-0.25, 0.04, -8.2], -Math.PI / 2, { robe: 'robeBrown', sash: 'textileRed', head: 'cap' })
  rug(b, 'textileBlue', [3.35, 0.03, -9.9], 0, 2, 3)
  seatedPerson(b, [3.35, 0.04, -10.1], -Math.PI / 2, { robe: 'robeRed', head: 'turban' })
  pot(b, 'khum', g(-5.2, -6.0), 0.9)
  pot(b, 'jar', g(-4.5, -5.8), 0.9, 'clayBuff')
}

function bathCompound(b: Builder) {
  tree(b, 8.6, -16.4, 4, 121)
  tree(b, 8.3, -4.2, 3.4, 122)
  // An attendant inside the bathing room and a visitor at the portal.
  walk(b, 23.3, -8.4, -Math.PI / 2, { robe: 'robeCream', head: 'turban', pose: 'stand' })
  walk(b, 12.3, -0.9, Math.PI, { robe: 'robeTeal', sash: 'textileOchre', head: 'cap' })
  seatedPerson(b, [20.6, 0.2, -10.6], 0, { robe: 'robeCream', head: 'none' })
}

function potteryCompound(b: Builder) {
  // The potter at the wheel (local wheel (0.4, 6.9) → seat 0.7 m behind it).
  seatedPerson(b, [-22.2, 0.3, 6.15], 0, { robe: 'robeBlue', sash: 'textileOchre', head: 'cap' })
  walk(b, -25.6, 8.3, 0.6, { robe: 'robeBrown', head: 'cap', pose: 'carry' })
  tree(b, -15.8, -2.4, 3.2, 131)
}

function centreHouses(b: Builder) {
  house(b, -7.4, 3.3, 0, 6.4, 4, 2.6, 141, -1.2)
  // Reed-thatched porch in front of the left house.
  b.with(g(-7.4, 6.1), 0, () => {
    for (const sx of [-2.9, 0, 2.9]) post(b, sx, 0.8, 2.1)
    thatchRoof(b, 6.4, 1.9, 2.55, 2.15, { seed: 142, thickness: 0.24 })
  })
  openRoom(b, -0.4, 3.25, 0, 3.6, 3.9, 'craft', 146)
  house(b, 3.2, 3.2, 0, 3.4, 3.8, 2.7, 143, 0.3)
  ladder(b, [4.0, 0, 5.2], 0, 3.0, 0.25)
  table(b, g(-0.6, 6.8), 0.1, 1.4, 0.7, 0.72)
  potCluster(b, g(2.6, 6.6), 5, 144, 0.6)
  pot(b, 'khum', g(6.3, 5.4), 1)
  pot(b, 'khum', g(6.4, 6.3), 0.9, 'clayBuff')
  tree(b, 4.9, 7.7, 3.2, 145)
  basket(b, g(-9.8, 7.5), 0.3, 0.32, 'clayBuff')
  walk(b, -4.6, 7.3, 0.4, { robe: 'robeRed', head: 'scarf' })
}

function eastHouses(b: Builder) {
  house(b, 11.3, 3.0, 0, 3.6, 3.8, 2.7, 151, 0.3)
  openRoom(b, 15.3, 3.05, 0, 4.2, 3.9, 'living', 156)
  canopy(b, 21.4, 4.6, 3, 3, 152)
  firewood(b, g(21.4, 4.6), 0, 1.6, 2, 153)
  tree(b, 18.2, 6.6, 3.4, 154)
  potCluster(b, g(10.4, 6.8), 4, 155, 0.5)
  bench(b, g(15.6, 5.6), 0, 1.6)
}

function residenceCompound(b: Builder) {
  openRoom(b, -1.6, 12.4, 0, 4.6, 4.2, 'living', 161)
  canopy(b, -1.0, 18.3, 2.8, 2.6, 162)
  firewood(b, g(-1.0, 18.3), 0, 1.6, 3, 163)
  tandyr(b, g(-9.4, 17.9), 0, 0.6)
  tree(b, -11.2, 19.6, 3.6, 164)
  for (const [x, z, r] of [
    [-5.4, 18.6, 0.4],
    [-4.6, 19.4, 2.1],
    [-6.2, 19.8, 4.3],
    [-3.9, 18.2, 3.2],
  ])
    chicken(b, g(x, z), r)
  walk(b, -7.6, 18.3, -0.5, { robe: 'robeRed', head: 'scarf', pose: 'carry' })
}

function courtyardCompound(b: Builder) {
  house(b, 6.4, 12.6, 0, 3.4, 5.2, 2.7, 171, 0.2)
  openRoom(b, 9.6, 12.5, 0, 3.0, 5.0, 'store', 174)
  canopy(b, 6.8, 18.6, 2.6, 2.4, 172)
  firewood(b, g(6.8, 18.6), 0, 1.5, 2, 173)
  for (const [x, z, r] of [
    [16.2, 19.2, 1],
    [17.1, 18.6, 3.6],
    [15.4, 18.3, 5.2],
  ])
    chicken(b, g(x, z), r)
  walk(b, 11.0, 16.8, 0.3, { robe: 'robeBlue', sash: 'textileRed', head: 'cap', pose: 'talk' })
}

function marketStall(b: Builder) {
  const [sx, sz] = STALL.position
  b.with(g(sx, sz), STALL.rotationY, () => {
    for (const [px, pz] of [
      [-1.8, -1.2],
      [1.8, -1.2],
      [-1.8, 1.2],
      [1.8, 1.2],
    ])
      b.beam('timberDark', [px, 0, pz], [px, pz < 0 ? 2.45 : 2.15, pz], 0.06)
    awning(b, 'robeCream', 4.1, [2.5, -1.45], [2.2, 1.45], 0.18)
    // Trestle counter loaded with pottery, baskets and bowls of produce.
    table(b, [0, 0, -0.1], 0, 3.2, 1.1, 0.8)
    for (let i = 0; i < 6; i++) pot(b, i % 3 === 0 ? 'jug' : 'bowl', [-1.3 + i * 0.5, 0.82, -0.25 + (i % 2) * 0.3], 0.75, i % 2 ? 'clayBuff' : 'clay')
    for (const [bx, bz, m] of [
      [-0.9, 0.2, 'clayBuff'],
      [0.6, -0.4, 'textileOchre'],
      [1.3, 0.25, 'foliage'],
    ] as const)
      basket(b, [bx, 0.82, bz], 0.2, 0.18, m)
    for (let i = 0; i < 3; i++) b.cylinder('reedMat', [-1.4 + i * 0.55, 0.3, 1.05], 0.25, 0.28, 0.6, { segments: 10 })
  })
  walk(b, sx - 0.8, sz - 1.6, 0, { robe: 'robeBrown', sash: 'textileRed', head: 'turban', pose: 'work' })
  walk(b, sx + 0.9, sz - 1.7, 0, { robe: 'robeTeal', head: 'cap', pose: 'work' })
  walk(b, sx - 0.4, sz + 1.6, Math.PI, { robe: 'robeBlue', head: 'cap', pose: 'talk' })
}

function street(b: Builder) {
  // A man leading a pack donkey toward the river landing, and passers-by.
  donkey(b, g(7.8, -2.8), 0)
  walk(b, 9.7, -2.85, -Math.PI / 2, { robe: 'robeBrown', sash: 'textileOchre', head: 'turban', pose: 'lead' })
  walk(b, 1.2, -2.0, 1.9, { robe: 'robeRed', head: 'scarf' })
  walk(b, 2.1, -2.5, -1.2, { robe: 'robeCream', head: 'cap', pose: 'talk' })
  walk(b, -12.6, 1.8, 0.1, { robe: 'robeBlue', head: 'cap' })
  walk(b, -13.1, 9.4, Math.PI, { robe: 'robeRed', sash: 'textileOchre', head: 'scarf' })
  walk(b, 18.4, -0.6, 1.6, { robe: 'robeTeal', head: 'turban' })
  walk(b, -21.6, 16.4, 1.2, { robe: 'robeRed', head: 'scarf', pose: 'carry' })
  // Open land in the south-west corner and along the western edge.
  tree(b, -25.2, 13.6, 3.6, 181)
  tree(b, -19.4, 20.2, 3.2, 182)
  tree(b, -30.6, -13.2, 3.4, 183)
  tree(b, -31, -1.6, 3, 184)
}

/** Secondary houses, compound walls, the market and its people. */
export function BackgroundBuildings() {
  const parts = useBuilt((b) => {
    COMPOUNDS.forEach((c, i) => compoundWalls(b, c, 200 + i * 7))
    boundaryWall(b, PERIMETER.z, PERIMETER.x0, PERIMETER.x1, PERIMETER.height, PERIMETER.gaps, 290)
    blacksmithCompound(b)
    jewelryCompound(b)
    bathCompound(b)
    potteryCompound(b)
    centreHouses(b)
    eastHouses(b)
    residenceCompound(b)
    courtyardCompound(b)
    marketStall(b)
    street(b)
  })
  return <Built parts={parts} />
}
