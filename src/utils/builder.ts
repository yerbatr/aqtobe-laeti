import * as THREE from 'three'
import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js'
import { RoundedBoxGeometry } from 'three/examples/jsm/geometries/RoundedBoxGeometry.js'
import type { MaterialKey } from '../models/shared/materialKeys'

export type V3 = [number, number, number]
/** A number is a Y rotation; a tuple is an XYZ Euler; a quaternion is used as-is. */
export type Rot = number | V3 | THREE.Quaternion

export type UVMode = 'world' | 'grain'
export type Axis = 'x' | 'y' | 'z'

export interface BuiltPart {
  material: MaterialKey
  geometry: THREE.BufferGeometry
}

export interface BoxOptions {
  rot?: Rot
  /** Bevel radius in metres. Rounded boxes read far less "CG cube" than hard boxes. */
  bevel?: number
  uv?: UVMode
  /** For `grain` UVs: which local axis the texture's V direction (grain) follows. */
  grain?: Axis
}

const _q = new THREE.Quaternion()
const _e = new THREE.Euler()
const _p = new THREE.Vector3()
const _s = new THREE.Vector3()
const _m = new THREE.Matrix4()
const UP = new THREE.Vector3(0, 1, 0)

function toQuaternion(rot: Rot | undefined, out: THREE.Quaternion) {
  if (rot === undefined) return out.identity()
  if (typeof rot === 'number') return out.setFromEuler(_e.set(0, rot, 0))
  if (rot instanceof THREE.Quaternion) return out.copy(rot)
  return out.setFromEuler(_e.set(rot[0], rot[1], rot[2]))
}

/**
 * Box-projects UVs in metres so one texture repeat equals one metre everywhere,
 * keeping bricks and courses the same size on every wall.
 */
export function projectUV(geo: THREE.BufferGeometry, mode: UVMode = 'world', grain?: Axis) {
  const pos = geo.getAttribute('position')
  const nor = geo.getAttribute('normal')
  const uv = new Float32Array(pos.count * 2)
  geo.computeBoundingBox()
  const size = geo.boundingBox!.getSize(new THREE.Vector3())
  const g: Axis = grain ?? (size.x >= size.y && size.x >= size.z ? 'x' : size.y >= size.z ? 'y' : 'z')
  for (let i = 0; i < pos.count; i++) {
    const x = pos.getX(i)
    const y = pos.getY(i)
    const z = pos.getZ(i)
    const ax = Math.abs(nor.getX(i))
    const ay = Math.abs(nor.getY(i))
    const az = Math.abs(nor.getZ(i))
    const face: Axis = ay >= ax && ay >= az ? 'y' : ax >= az ? 'x' : 'z'
    let u: number
    let v: number
    if (mode === 'world') {
      if (face === 'y') [u, v] = [x, z]
      else if (face === 'x') [u, v] = [z, y]
      else [u, v] = [x, y]
    } else {
      const coords: Record<Axis, number> = { x, y, z }
      const inPlane = (['x', 'y', 'z'] as Axis[]).filter((a) => a !== face)
      if (inPlane.includes(g)) {
        const other = inPlane.find((a) => a !== g)!
        u = coords[other]
        v = coords[g]
      } else {
        u = coords[inPlane[0]]
        v = coords[inPlane[1]]
      }
    }
    uv[i * 2] = u
    uv[i * 2 + 1] = v
  }
  geo.setAttribute('uv', new THREE.BufferAttribute(uv, 2))
  return geo
}

/** Multiply existing UVs so parametric shapes (spheres, cylinders, lathes) tile in metres. */
export function scaleUV(geo: THREE.BufferGeometry, su: number, sv: number) {
  const uv = geo.getAttribute('uv') as THREE.BufferAttribute
  for (let i = 0; i < uv.count; i++) uv.setXY(i, uv.getX(i) * su, uv.getY(i) * sv)
  uv.needsUpdate = true
  return geo
}

function normalise(geo: THREE.BufferGeometry) {
  const g = geo.index ? geo.toNonIndexed() : geo.clone()
  for (const name of Object.keys(g.attributes)) {
    if (name !== 'position' && name !== 'normal' && name !== 'uv') g.deleteAttribute(name)
  }
  if (!g.getAttribute('normal')) g.computeVertexNormals()
  if (!g.getAttribute('uv')) g.setAttribute('uv', new THREE.BufferAttribute(new Float32Array(g.getAttribute('position').count * 2), 2))
  g.clearGroups()
  return g
}

/**
 * Collects procedural primitives and merges them into one geometry per material.
 * A whole building becomes a handful of draw calls instead of hundreds.
 */
export class Builder {
  private parts = new Map<MaterialKey, THREE.BufferGeometry[]>()
  private stack: THREE.Matrix4[] = [new THREE.Matrix4()]

  private get top() {
    return this.stack[this.stack.length - 1]
  }

  /** Run `fn` with a local transform applied to everything it adds. */
  with(pos: V3, rot: Rot, fn: () => void, scale = 1) {
    const local = new THREE.Matrix4().compose(_p.set(...pos), toQuaternion(rot, _q), _s.set(scale, scale, scale))
    this.stack.push(this.top.clone().multiply(local))
    fn()
    this.stack.pop()
  }

  add(material: MaterialKey, geometry: THREE.BufferGeometry, pos: V3 = [0, 0, 0], rot?: Rot, scale: number | V3 = 1) {
    const g = normalise(geometry)
    const s = typeof scale === 'number' ? _s.set(scale, scale, scale) : _s.set(...scale)
    _m.compose(_p.set(...pos), toQuaternion(rot, _q), s)
    g.applyMatrix4(this.top.clone().multiply(_m))
    const list = this.parts.get(material)
    if (list) list.push(g)
    else this.parts.set(material, [g])
  }

  box(material: MaterialKey, pos: V3, size: V3, opts: BoxOptions = {}) {
    const [w, h, d] = size
    const r = Math.min(opts.bevel ?? 0, Math.min(w, h, d) / 2 - 0.001)
    const geo = r > 0.004 ? new RoundedBoxGeometry(w, h, d, 2, r) : new THREE.BoxGeometry(w, h, d)
    const isTimber = material.startsWith('timber')
    projectUV(geo, opts.uv ?? (isTimber ? 'grain' : 'world'), opts.grain)
    this.add(material, geo, pos, opts.rot)
  }

  cylinder(
    material: MaterialKey,
    pos: V3,
    radiusTop: number,
    radiusBottom: number,
    height: number,
    opts: { rot?: Rot; segments?: number; open?: boolean; thetaStart?: number; thetaLength?: number } = {},
  ) {
    const geo = new THREE.CylinderGeometry(
      radiusTop,
      radiusBottom,
      height,
      opts.segments ?? 10,
      1,
      opts.open ?? false,
      opts.thetaStart ?? 0,
      opts.thetaLength ?? Math.PI * 2,
    )
    scaleUV(geo, Math.PI * (radiusTop + radiusBottom), height)
    this.add(material, geo, pos, opts.rot)
  }

  /** Cylinder spanning two points — beams, poles, rails. */
  beam(material: MaterialKey, from: V3, to: V3, radius: number, segments = 7) {
    const a = new THREE.Vector3(...from)
    const b = new THREE.Vector3(...to)
    const dir = b.clone().sub(a)
    const len = dir.length()
    const q = new THREE.Quaternion().setFromUnitVectors(UP, dir.normalize())
    const mid = a.add(b).multiplyScalar(0.5)
    this.cylinder(material, [mid.x, mid.y, mid.z], radius, radius * 1.05, len, { rot: q, segments })
  }

  /** Partial sphere; default is a hemisphere dome. UVs tile in metres. */
  sphere(
    material: MaterialKey,
    pos: V3,
    radius: number,
    opts: { scale?: V3; rot?: Rot; widthSegments?: number; heightSegments?: number; thetaLength?: number; phiStart?: number; phiLength?: number } = {},
  ) {
    const thetaLength = opts.thetaLength ?? Math.PI / 2
    const geo = new THREE.SphereGeometry(
      radius,
      opts.widthSegments ?? 28,
      opts.heightSegments ?? 12,
      opts.phiStart ?? 0,
      opts.phiLength ?? Math.PI * 2,
      0,
      thetaLength,
    )
    scaleUV(geo, Math.PI * 2 * radius, Math.PI * radius)
    this.add(material, geo, pos, opts.rot, opts.scale ?? 1)
  }

  /** Arbitrary geometry with UVs box-projected in metres. */
  shape(material: MaterialKey, geometry: THREE.BufferGeometry, pos: V3, rot?: Rot, scale: number | V3 = 1, uv: UVMode = 'world') {
    projectUV(geometry, uv)
    this.add(material, geometry, pos, rot, scale)
  }

  build(): BuiltPart[] {
    const out: BuiltPart[] = []
    for (const [material, list] of this.parts) {
      const geometry = list.length === 1 ? list[0] : mergeGeometries(list, false)
      if (!geometry) continue
      list.forEach((g) => g !== geometry && g.dispose())
      geometry.computeBoundingSphere()
      out.push({ material, geometry })
    }
    this.parts.clear()
    return out
  }
}
