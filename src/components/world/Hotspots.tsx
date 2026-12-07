import { Html } from '@react-three/drei'
import { LOCATION_CONTENT } from '../../data/locationContent'
import { detailWorldPosition, LOCATIONS, LOCATION_BY_ID } from '../../data/locations'
import { UI } from '../../data/translations'
import { useWorld } from '../../store/worldStore'
import { terrainHeight } from '../../utils/terrain'

/** Numbered, keyboard-focusable markers for the seven locations. */
export function Hotspots() {
  const lang = useWorld((s) => s.lang)
  const labels = useWorld((s) => s.labels)
  const entered = useWorld((s) => s.entered)
  const selectedId = useWorld((s) => s.selectedId)
  const hoveredId = useWorld((s) => s.hoveredId)
  const select = useWorld((s) => s.select)
  const setHovered = useWorld((s) => s.setHovered)
  if (!entered) return null
  return (
    <>
      {LOCATIONS.map((loc) => {
        const name = LOCATION_CONTENT[loc.id].name[lang]
        const [x, z] = loc.position
        const y = (loc.id === 'river' ? 0 : terrainHeight(x, z)) + loc.markerHeight
        const active = selectedId === loc.id
        // When a location is open, other markers recede so the focus stays clear.
        const dimmed = selectedId !== null && !active
        return (
          <Html key={loc.id} position={[x, y, z]} center zIndexRange={[30, 10]} wrapperClass="marker-wrap">
            <button
              type="button"
              className={`marker${active ? ' is-active' : ''}${hoveredId === loc.id ? ' is-hover' : ''}${dimmed ? ' is-dimmed' : ''}`}
              aria-label={`${UI[lang].markerLabel}: ${loc.number}. ${name}`}
              aria-pressed={active}
              onClick={() => select(loc.id)}
              onPointerEnter={() => setHovered(loc.id)}
              onPointerLeave={() => setHovered(null)}
            >
              <span className="marker-num">{loc.number}</span>
              {(labels || active) && <span className="marker-label">{name}</span>}
            </button>
            <span className="marker-stem" aria-hidden />
          </Html>
        )
      })}
    </>
  )
}

/** Small labelled callouts for the selected location's notable details. */
export function DetailCallouts() {
  const lang = useWorld((s) => s.lang)
  const selectedId = useWorld((s) => s.selectedId)
  const activeDetail = useWorld((s) => s.activeDetail)
  const focusDetail = useWorld((s) => s.focusDetail)
  if (!selectedId) return null
  const loc = LOCATION_BY_ID[selectedId]
  const content = LOCATION_CONTENT[selectedId]
  return (
    <>
      {loc.details.map((d) => {
        const p = detailWorldPosition(loc, d)
        const y = (selectedId === 'river' ? 0 : terrainHeight(loc.position[0], loc.position[1])) + p[1]
        return (
          <Html key={`${selectedId}-${d.id}`} position={[p[0], y, p[2]]} center zIndexRange={[29, 10]}>
            <button type="button" className={`callout${activeDetail === d.id ? ' is-active' : ''}`} onClick={() => focusDetail(selectedId, d.id)}>
              <span className="callout-dot" aria-hidden />
              <span className="callout-text">{content.details[d.id]?.[lang] ?? d.id}</span>
            </button>
          </Html>
        )
      })}
    </>
  )
}
