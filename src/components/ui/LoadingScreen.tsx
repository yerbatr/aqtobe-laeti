import { useEffect, useRef, useState } from 'react'
import { useT } from '../../app/i18n'
import { useWorld } from '../../store/worldStore'
import { LanguageSwitcher } from './LanguageSwitcher'

/** Opening screen: title, interpretive note and the "Explore" action once the scene is ready. */
export function LoadingScreen() {
  const t = useT()
  const ready = useWorld((s) => s.sceneReady)
  const entered = useWorld((s) => s.entered)
  const enter = useWorld((s) => s.enter)
  const [gone, setGone] = useState(false)
  const button = useRef<HTMLButtonElement>(null)

  useEffect(() => {
    if (ready) button.current?.focus()
  }, [ready])

  useEffect(() => {
    if (!entered) return
    const id = window.setTimeout(() => setGone(true), 900)
    return () => window.clearTimeout(id)
  }, [entered])

  if (gone) return null
  return (
    <div className={`loading${entered ? ' is-leaving' : ''}`} role="dialog" aria-modal="true" aria-labelledby="loading-title">
      <div className="loading-lang">
        <LanguageSwitcher />
      </div>
      <div className="loading-inner">
        <p className="eyebrow">{t.appTagline}</p>
        <h1 id="loading-title" className="loading-title">
          {t.appTitle}
          <span className="title-dot">.</span>
        </h1>
        <p className="loading-period">{t.period}</p>
        <div className="ornament" aria-hidden>
          <span />◆<span />
        </div>
        <p className="loading-note">{t.loadingNote}</p>
        <div className="loading-action">
          <button ref={button} type="button" className="btn btn-primary btn-large" disabled={!ready} onClick={enter}>
            {ready ? t.explore : t.loadingPreparing}
          </button>
          <div className={`loading-bar${ready ? ' is-done' : ''}`} role="progressbar" aria-valuetext={ready ? t.loadingReady : t.loadingPreparing} aria-busy={!ready}>
            <span />
          </div>
        </div>
        <p className="badge">{t.illustrativeBadge}</p>
      </div>
    </div>
  )
}
