import { useEffect, useMemo } from 'react'
import { Builder, type BuiltPart } from '../../utils/builder'
import { getMaterials } from './materials'

/** Build once (memoised) and dispose geometry on unmount. */
export function useBuilt(build: (b: Builder) => void, deps: unknown[] = []) {
  // eslint-disable-next-line react-hooks/exhaustive-deps
  const parts = useMemo(() => {
    const b = new Builder()
    build(b)
    return b.build()
  }, deps)
  useEffect(() => () => parts.forEach((p) => p.geometry.dispose()), [parts])
  return parts
}

const NO_SHADOW_CAST = new Set(['ember', 'void'])

/** Renders merged builder output: one mesh per shared material. */
export function Built({ parts }: { parts: BuiltPart[] }) {
  const mats = getMaterials()
  return (
    <>
      {parts.map((p) => (
        <mesh
          key={p.material}
          geometry={p.geometry}
          material={mats[p.material]}
          castShadow={!NO_SHADOW_CAST.has(p.material)}
          receiveShadow={p.material !== 'ember'}
        />
      ))}
    </>
  )
}
