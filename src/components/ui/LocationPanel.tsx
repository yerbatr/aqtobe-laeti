import { ArrowLeft, Focus, X } from 'lucide-react'
import { useEffect, useRef, useState } from 'react'
import { useT } from '../../app/i18n'
import { LOCATION_CONTENT } from '../../data/locationContent'
import { LOCATION_BY_ID } from '../../data/locations'
import { format } from '../../data/translations'
import { TOUR_STOPS } from '../../data/tourStops'
import { useWorld } from '../../store/worldStore'

/** Museum-label style information panel for the selected location. */
export function LocationPanel() {
  const t = useT()
  const lang = useWorld((s) => s.lang)
  const id = useWorld((s) => s.selectedId)
  const activeDetail = useWorld((s) => s.activeDetail)
  const tour = useWorld((s) => s.tour)
  const select = useWorld((s) => s.select)
  const focusDetail = useWorld((s) => s.focusDetail)
  const goHome = useWorld((s) => s.goHome)
  const body = useRef<HTMLDivElement>(null)
  const [collapsed, setCollapsed] = useState(false)

  useEffect(() => {
    setCollapsed(false)
    body.current?.scrollTo({ top: 0 })
  }, [id])

  if (!id) return null
  const loc = LOCATION_BY_ID[id]
  const c = LOCATION_CONTENT[id]
  const onTour = tour.active && TOUR_STOPS[tour.index]?.locationId === id

  return (
    <article className={`loc-panel panel${collapsed ? ' is-collapsed' : ''}`} aria-labelledby="loc-panel-title">
      <button type="button" className="panel-grip" aria-expanded={!collapsed} aria-label={c.name[lang]} onClick={() => setCollapsed((v) => !v)} />
      <header className="loc-panel-head">
        <div className="kicker">
          <span className="kicker-num">{String(loc.number).padStart(2, '0')}</span>
          <span className="kicker-sep">/ 07</span>
          <span className="kicker-cat">{c.category[lang]}</span>
        </div>
        <button type="button" className="icon-btn" aria-label={t.close} title={t.close} onClick={goHome}>
          <X size={17} />
        </button>
      </header>
      {/* Keyed by location so the text cross-fades when moving between places, while the panel stays put. */}
      <div className="loc-panel-body" ref={body} key={id}>
        <h2 id="loc-panel-title" className="loc-title">
          {c.name[lang]}
        </h2>
        <dl className="names">
          <div>
            <dt>{t.nameKk}</dt>
            <dd lang="kk">{c.name.kk}</dd>
          </div>
          <div>
            <dt>{t.nameRu}</dt>
            <dd lang="ru">{c.name.ru}</dd>
          </div>
        </dl>
        {onTour && (
          <p className="tour-caption">
            <span className="tour-caption-label">{format(t.stopOf, { n: tour.index + 1, total: TOUR_STOPS.length })}</span>
            {c.tourCaption[lang]}
          </p>
        )}
        <p className="loc-desc">{c.description[lang]}</p>
        <h3 className="section-label">{t.keyFeatures}</h3>
        <ul className="features">
          {c.features[lang].map((f) => (
            <li key={f}>{f}</li>
          ))}
        </ul>
        <h3 className="section-label">{t.materials}</h3>
        <ul className="chips">
          {c.materials[lang].map((m) => (
            <li key={m}>{m}</li>
          ))}
        </ul>
        {loc.details.length > 0 && (
          <>
            <h3 className="section-label">{t.pointsOfInterest}</h3>
            <div className="detail-buttons">
              {loc.details.map((d) => (
                <button key={d.id} type="button" className={`chip-btn${activeDetail === d.id ? ' is-active' : ''}`} aria-pressed={activeDetail === d.id} onClick={() => focusDetail(id, d.id)}>
                  {c.details[d.id]?.[lang] ?? d.id}
                </button>
              ))}
            </div>
          </>
        )}
      </div>
      <footer className="loc-panel-foot">
        <button type="button" className="btn btn-primary" onClick={() => select(id)}>
          <Focus size={15} /> {t.focusCamera}
        </button>
        <button type="button" className="btn btn-ghost" onClick={goHome}>
          <ArrowLeft size={15} /> {t.backToSettlement}
        </button>
      </footer>
    </article>
  )
}
