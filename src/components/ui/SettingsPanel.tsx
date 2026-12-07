import { useT } from '../../app/i18n'
import { useWorld, type Quality } from '../../store/worldStore'
import { prefersReducedMotion } from '../../utils/performance'

const QUALITIES: Quality[] = ['low', 'medium', 'high']

export function SettingsPanel() {
  const t = useT()
  const dialog = useWorld((s) => s.dialog)
  const quality = useWorld((s) => s.quality)
  const setQuality = useWorld((s) => s.setQuality)
  const labels = useWorld((s) => s.labels)
  const toggleLabels = useWorld((s) => s.toggleLabels)
  if (dialog !== 'settings') return null
  const names: Record<Quality, string> = { low: t.qualityLow, medium: t.qualityMedium, high: t.qualityHigh }
  return (
    <section className="settings panel" aria-label={t.settings}>
      <h2 className="panel-title">{t.settings}</h2>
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
