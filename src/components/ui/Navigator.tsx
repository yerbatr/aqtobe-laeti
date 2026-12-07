import { ChevronRight, List, X } from 'lucide-react'
import { useT } from '../../app/i18n'
import { LOCATION_CONTENT } from '../../data/locationContent'
import { LOCATIONS } from '../../data/locations'
import { useWorld } from '../../store/worldStore'
import { MiniMap } from './MiniMap'

/** Location list + town plan. A side panel on desktop, a toggleable drawer on mobile. */
export function Navigator() {
  const t = useT()
  const lang = useWorld((s) => s.lang)
  const selectedId = useWorld((s) => s.selectedId)
  const hoveredId = useWorld((s) => s.hoveredId)
  const open = useWorld((s) => s.navigatorOpen)
  const setOpen = useWorld((s) => s.setNavigatorOpen)
  const select = useWorld((s) => s.select)
  const setHovered = useWorld((s) => s.setHovered)

  return (
    <>
      <button type="button" className="nav-toggle btn btn-ghost" aria-expanded={open} aria-controls="navigator" onClick={() => setOpen(!open)}>
        {open ? <X size={16} /> : <List size={16} />}
        <span>{t.locations}</span>
      </button>
      <aside id="navigator" className={`navigator panel${open ? ' is-open' : ''}`} aria-label={t.locations}>
        <div className="panel-head">
          <h2 className="panel-title">
            {t.locations} <span className="count">07</span>
          </h2>
          <button type="button" className="icon-btn nav-close" aria-label={t.closeNavigator} onClick={() => setOpen(false)}>
            <X size={16} />
          </button>
        </div>
        <p className="panel-hint">{t.locationsHint}</p>
        <nav>
          <ol className="loc-list">
            {LOCATIONS.map((l) => (
              <li key={l.id}>
                <button
                  type="button"
                  className={`loc-link${selectedId === l.id ? ' is-active' : ''}${hoveredId === l.id ? ' is-hover' : ''}`}
                  aria-current={selectedId === l.id ? 'true' : undefined}
                  onClick={() => select(l.id)}
                  onMouseEnter={() => setHovered(l.id)}
                  onMouseLeave={() => setHovered(null)}
                  onFocus={() => setHovered(l.id)}
                  onBlur={() => setHovered(null)}
                >
                  <span className="loc-num">{l.number}</span>
                  <span className="loc-name">{LOCATION_CONTENT[l.id].name[lang]}</span>
                  <ChevronRight size={15} className="loc-chev" aria-hidden />
                </button>
              </li>
            ))}
          </ol>
        </nav>
        <div className="map-block">
          <p className="panel-label">{t.map}</p>
          <MiniMap />
        </div>
      </aside>
    </>
  )
}
