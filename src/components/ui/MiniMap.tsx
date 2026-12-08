import { useEffect, useMemo, useRef } from 'react'
import { useT } from '../../app/i18n'
import { COMPOUNDS, PATHS } from '../../data/layout'
import { LOCATION_CONTENT } from '../../data/locationContent'
import { LOCATION_BY_ID, LOCATIONS } from '../../data/locations'
import { useWorld } from '../../store/worldStore'
import { cameraTelemetry } from '../../utils/performance'
import { RIVER, riverCenterX, WORLD } from '../../utils/terrain'

/** Top-down town plan. The camera indicator is moved via refs, not React state. */
export function MiniMap() {
  const t = useT()
  const lang = useWorld((s) => s.lang)
  const selectedId = useWorld((s) => s.selectedId)
  const select = useWorld((s) => s.select)
  const cam = useRef<SVGGElement>(null)

  const river = useMemo(() => {
    const left: string[] = []
    const right: string[] = []
    for (let z = WORLD.minZ; z <= WORLD.maxZ; z += 2) {
      const cx = riverCenterX(z)
      left.push(`${(cx - RIVER.width / 2).toFixed(2)},${z}`)
      right.unshift(`${(cx + RIVER.width / 2).toFixed(2)},${z}`)
    }
    return [...left, ...right].join(' ')
  }, [])

  useEffect(() => {
    const mq = window.matchMedia?.('(max-width: 860px)')
    let hidden = mq?.matches ?? false
    let raf = 0
    let seen = -1
    const tick = () => {
      if (!hidden && cameraTelemetry.version !== seen && cam.current) {
        seen = cameraTelemetry.version
        const { x, z, tx, tz } = cameraTelemetry
        const angle = (Math.atan2(tz - z, tx - x) * 180) / Math.PI
        const cx = Math.max(WORLD.minX, Math.min(WORLD.maxX, x))
        const cz = Math.max(WORLD.minZ, Math.min(WORLD.maxZ, z))
        cam.current.setAttribute('transform', `translate(${cx.toFixed(2)} ${cz.toFixed(2)}) rotate(${angle.toFixed(1)})`)
      }
      if (!hidden) raf = requestAnimationFrame(tick)
    }
    const syncVisibility = () => {
      hidden = mq?.matches ?? false
      cancelAnimationFrame(raf)
      if (!hidden) raf = requestAnimationFrame(tick)
    }
    mq?.addEventListener('change', syncVisibility)
    if (!hidden) raf = requestAnimationFrame(tick)
    return () => {
      cancelAnimationFrame(raf)
      mq?.removeEventListener('change', syncVisibility)
    }
  }, [])

  const vb = `${WORLD.minX} ${WORLD.minZ} ${WORLD.maxX - WORLD.minX} ${WORLD.maxZ - WORLD.minZ}`
  return (
    <svg className="minimap" viewBox={vb} role="group" aria-label={t.map}>
      <rect x={WORLD.minX} y={WORLD.minZ} width={WORLD.maxX - WORLD.minX} height={WORLD.maxZ - WORLD.minZ} className="mm-ground" rx="1.5" />
      <polygon points={river} className="mm-river" />
      {PATHS.map((p, i) => (
        <polyline key={i} points={p.points.map((q) => q.join(',')).join(' ')} className="mm-path" style={{ strokeWidth: p.width * 0.8 }} />
      ))}
      {COMPOUNDS.filter((c) => !(c.id in LOCATION_BY_ID)).map((c) => (
        <rect key={c.id} x={c.center[0] - c.size[0] / 2} y={c.center[1] - c.size[1] / 2} width={c.size[0]} height={c.size[1]} className="mm-filler" />
      ))}
      {LOCATIONS.filter((l) => l.id !== 'river').map((l) => (
        <rect
          key={l.id}
          x={l.position[0] - l.footprint[0] / 2 + 0.5}
          y={l.position[1] - l.footprint[1] / 2 + 0.5}
          width={l.footprint[0] - 1}
          height={l.footprint[1] - 1}
          className={`mm-building${selectedId === l.id ? ' is-active' : ''}`}
        />
      ))}
      <g ref={cam} className="mm-camera" aria-hidden="true">
        <path d="M 0 0 L -4 -5.5 A 7 7 0 0 1 -4 5.5 Z" transform="rotate(180)" />
        <circle r="1.6" />
      </g>
      {LOCATIONS.map((l) => (
        <g
          key={l.id}
          className={`mm-pin${selectedId === l.id ? ' is-active' : ''}`}
          transform={`translate(${l.position[0]} ${l.position[1]})`}
          onClick={() => select(l.id)}
          onKeyDown={(e) => {
            if (e.key === 'Enter' || e.key === ' ') {
              e.preventDefault()
              select(l.id)
            }
          }}
          tabIndex={0}
          role="button"
          aria-pressed={selectedId === l.id}
          aria-label={`${l.number}. ${LOCATION_CONTENT[l.id].name[lang]}`}
        >
          <circle r="3.4" />
          <text dy="1.35" textAnchor="middle">
            {l.number}
          </text>
        </g>
      ))}
    </svg>
  )
}
