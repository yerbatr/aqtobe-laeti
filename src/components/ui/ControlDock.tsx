import { Rotate3D, Tag } from 'lucide-react'
import { useEffect, useState } from 'react'
import { useT } from '../../app/i18n'
import { useWorld } from '../../store/worldStore'
import { isCoarsePointer } from '../../utils/performance'
import { TourControls } from './TourControls'

/** Bottom dock: overview, labels toggle and the guided tour. */
export function ControlDock() {
  const t = useT()
  const goHome = useWorld((s) => s.goHome)
  const labels = useWorld((s) => s.labels)
  const toggleLabels = useWorld((s) => s.toggleLabels)
  const tourActive = useWorld((s) => s.tour.active)
  const [coarse, setCoarse] = useState(isCoarsePointer)

  useEffect(() => {
    const mq = window.matchMedia?.('(pointer: coarse)')
    if (!mq) return
    const sync = () => setCoarse(mq.matches)
    mq.addEventListener('change', sync)
    return () => mq.removeEventListener('change', sync)
  }, [])

  return (
    <div className={`dock${tourActive ? ' is-touring' : ''}`}>
      <div className="dock-row">
        <button type="button" className="btn btn-ghost" onClick={goHome} title={t.resetView}>
          <Rotate3D size={16} /> <span className="dock-text">{t.resetView}</span>
        </button>
        <button type="button" className={`btn btn-ghost${labels ? ' is-active' : ''}`} aria-pressed={labels} onClick={toggleLabels} title={labels ? t.labelsOff : t.labelsOn}>
          <Tag size={15} /> <span className="dock-text">{t.labels}</span>
        </button>
        <TourControls />
      </div>
      <p className="hint">{coarse ? t.hintTouch : t.hintDesktop}</p>
    </div>
  )
}
