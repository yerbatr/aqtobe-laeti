import { X } from 'lucide-react'
import { useEffect, useRef } from 'react'
import { useT } from '../../app/i18n'
import { useWorld } from '../../store/worldStore'

export function AboutDialog() {
  const t = useT()
  const dialog = useWorld((s) => s.dialog)
  const setDialog = useWorld((s) => s.setDialog)
  const closeRef = useRef<HTMLButtonElement>(null)
  const open = dialog === 'about'

  useEffect(() => {
    if (!open) return
    const previous = document.activeElement as HTMLElement | null
    closeRef.current?.focus()
    return () => previous?.focus?.()
  }, [open])

  if (!open) return null
  return (
    <div className="modal-backdrop" onClick={() => setDialog(null)}>
      <div className="modal panel" role="dialog" aria-modal="true" aria-labelledby="about-title" onClick={(e) => e.stopPropagation()}>
        <div className="panel-head">
          <h2 id="about-title" className="modal-title">
            {t.aboutTitle}
          </h2>
          <button ref={closeRef} type="button" className="icon-btn" aria-label={t.close} onClick={() => setDialog(null)}>
            <X size={17} />
          </button>
        </div>
        <p className="badge">{t.illustrativeBadge}</p>
        {t.aboutBody.map((p) => (
          <p key={p} className="modal-text">
            {p}
          </p>
        ))}
        <button type="button" className="btn btn-primary" onClick={() => setDialog(null)}>
          {t.close}
        </button>
      </div>
    </div>
  )
}
