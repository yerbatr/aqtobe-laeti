import { X } from 'lucide-react'
import { useEffect, useRef } from 'react'
import { useT } from '../../app/i18n'
import { useWorld, type Quality } from '../../store/worldStore'
import { prefersReducedMotion } from '../../utils/performance'

const QUALITIES: Quality[] = ['low', 'medium', 'high']

export function SettingsPanel() {
  const t = useT()
  const dialog = useWorld((s) => s.dialog)
  const setDialog = useWorld((s) => s.setDialog)
  const quality = useWorld((s) => s.quality)
  const setQuality = useWorld((s) => s.setQuality)
  const labels = useWorld((s) => s.labels)
  const toggleLabels = useWorld((s) => s.toggleLabels)
  const panelRef = useRef<HTMLElement>(null)
  const closeRef = useRef<HTMLButtonElement>(null)
  const open = dialog === 'settings'

  useEffect(() => {
    if (!open) return
    const previous = document.activeElement as HTMLElement | null
    closeRef.current?.focus()
    const onPointerDown = (e: PointerEvent) => {
      const target = e.target as HTMLElement
      if (panelRef.current?.contains(target) || target.closest('[data-settings-toggle]')) return
      setDialog(null)
    }
    document.addEventListener('pointerdown', onPointerDown)
    return () => {
      document.removeEventListener('pointerdown', onPointerDown)
      previous?.focus?.()
    }
  }, [open, setDialog])

  if (!open) return null
  const names: Record<Quality, string> = { low: t.qualityLow, medium: t.qualityMedium, high: t.qualityHigh }
  return (
    <section ref={panelRef} className="settings panel" role="dialog" aria-labelledby="settings-title">
      <div className="panel-head">
        <h2 id="settings-title" className="panel-title">
          {t.settings}
        </h2>
        <button ref={closeRef} type="button" className="icon-btn" aria-label={t.close} onClick={() => setDialog(null)}>
          <X size={17} />
        </button>
      </div>
      <fieldset className="field">
        <legend className="panel-label">{t.quality}</legend>
        <div className="segmented">
          {QUALITIES.map((q) => (
            <label key={q} className={quality === q ? 'is-active' : ''}>
              <input type="radio" name="quality" value={q} checked={quality === q} onChange={() => setQuality(q)} />
              {names[q]}
            </label>
          ))}
        </div>
        <p className="help">{t.qualityHelp}</p>
      </fieldset>
      <label className="switch-row">
        <input type="checkbox" checked={labels} onChange={toggleLabels} />
        <span className="switch" aria-hidden />
        <span>{t.labelsOn}</span>
      </label>
      {prefersReducedMotion() && <p className="help">{t.reducedMotionNote}</p>}
    </section>
  )
}
