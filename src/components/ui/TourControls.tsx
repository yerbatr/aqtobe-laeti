import { ChevronLeft, ChevronRight, Pause, Play, Route, Square } from 'lucide-react'
import { useEffect } from 'react'
import { useT } from '../../app/i18n'
import { LOCATION_CONTENT } from '../../data/locationContent'
import { format } from '../../data/translations'
import { TOUR_STOPS } from '../../data/tourStops'
import { useWorld } from '../../store/worldStore'

/** Auto-advances the tour while playing (one timer per stop — no per-frame state). */
function useTourTimer() {
  const tour = useWorld((s) => s.tour)
  const nextStop = useWorld((s) => s.nextStop)
  useEffect(() => {
    if (!tour.active || !tour.playing) return
    const id = window.setTimeout(nextStop, TOUR_STOPS[tour.index].duration * 1000)
    return () => window.clearTimeout(id)
  }, [tour.active, tour.playing, tour.index, nextStop])
}

export function TourControls() {
  const t = useT()
  const lang = useWorld((s) => s.lang)
  const tour = useWorld((s) => s.tour)
  const start = useWorld((s) => s.startTour)
  const stop = useWorld((s) => s.stopTour)
  const next = useWorld((s) => s.nextStop)
  const prev = useWorld((s) => s.prevStop)
  const goTo = useWorld((s) => s.goToStop)
  const setPlaying = useWorld((s) => s.setTourPlaying)
  useTourTimer()

  if (!tour.active) {
    return (
      <button type="button" className="btn btn-primary" onClick={start}>
        <Route size={16} /> <span>{t.startTour}</span>
      </button>
    )
  }
  const last = tour.index === TOUR_STOPS.length - 1
  const progress = (tour.index + 1) / TOUR_STOPS.length
  return (
    <div className="tour" role="group" aria-label={t.tour}>
      <div className="tour-top">
        <span className="tour-label" aria-live="polite">
          {format(t.stopOf, { n: tour.index + 1, total: TOUR_STOPS.length })}
          {last && !tour.playing ? ` · ${t.tourFinished}` : ''}
        </span>
        <span className="tour-name">{LOCATION_CONTENT[TOUR_STOPS[tour.index].locationId].name[lang]}</span>
      </div>
      <div className="tour-progress" aria-hidden>
        <span style={{ transform: `scaleX(${progress})` }} />
      </div>
      <div className="tour-dots">
        {TOUR_STOPS.map((s, i) => (
          <button
            key={s.locationId}
            type="button"
            className={`tour-dot${i === tour.index ? ' is-active' : ''}${i < tour.index ? ' is-done' : ''}`}
            aria-label={`${i + 1}. ${LOCATION_CONTENT[s.locationId].name[lang]}`}
            aria-current={i === tour.index ? 'step' : undefined}
            onClick={() => goTo(i)}
          />
        ))}
      </div>
      <div className="tour-buttons">
        <button type="button" className="icon-btn" onClick={prev} disabled={tour.index === 0} aria-label={t.previous} title={t.previous}>
          <ChevronLeft size={18} />
        </button>
        <button type="button" className="icon-btn" onClick={() => setPlaying(!tour.playing)} aria-label={tour.playing ? t.pause : t.play} title={tour.playing ? t.pause : t.play}>
          {tour.playing ? <Pause size={16} /> : <Play size={16} />}
        </button>
        <button type="button" className="icon-btn" onClick={next} disabled={last} aria-label={t.next} title={t.next}>
          <ChevronRight size={18} />
        </button>
        <button type="button" className="btn btn-ghost btn-small" onClick={stop}>
          <Square size={12} /> {t.stopTour}
        </button>
      </div>
    </div>
  )
}
