import { useEffect, useState } from 'react'
import { AboutDialog } from '../components/ui/AboutDialog'
import { ControlDock } from '../components/ui/ControlDock'
import { ErrorBoundary } from '../components/ui/ErrorBoundary'
import { LoadingScreen } from '../components/ui/LoadingScreen'
import { LocationPanel } from '../components/ui/LocationPanel'
import { Navigator } from '../components/ui/Navigator'
import { SettingsPanel } from '../components/ui/SettingsPanel'
import { TopBar } from '../components/ui/TopBar'
import { WorldCanvas } from '../components/world/WorldCanvas'
import { useWorld } from '../store/worldStore'
import { hasWebGL } from '../utils/performance'
import { useDocumentLanguage, useT } from './i18n'

function SceneError({ title, body, retry }: { title: string; body: string; retry?: string }) {
  return (
    <div className="scene-error" role="alert">
      <h2>{title}</h2>
      <p>{body}</p>
      {retry && (
        <button type="button" className="btn btn-primary" onClick={() => window.location.reload()}>
          {retry}
        </button>
      )}
    </div>
  )
}

/** Global keyboard shortcuts: Esc closes / returns, arrows step through the tour. */
function useKeyboard() {
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      const target = e.target as HTMLElement
      if (target.closest('input, textarea, select')) return
      const s = useWorld.getState()
      if (!s.entered) return
      if (e.key === 'Escape') {
        if (s.dialog) s.setDialog(null)
        else if (s.navigatorOpen) s.setNavigatorOpen(false)
        else if (s.selectedId || s.tour.active) s.goHome()
      } else if (s.tour.active && e.key === 'ArrowRight') s.nextStop()
      else if (s.tour.active && e.key === 'ArrowLeft') s.prevStop()
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [])
}

export default function App() {
  const t = useT()
  useDocumentLanguage()
  useKeyboard()
  const entered = useWorld((s) => s.entered)
  const selectedId = useWorld((s) => s.selectedId)
  const [webgl] = useState(hasWebGL)
  // Mount the canvas one tick after the loading screen has painted.
  const [mountScene, setMountScene] = useState(false)
  useEffect(() => {
    const id = window.setTimeout(() => setMountScene(true), 30)
    return () => window.clearTimeout(id)
  }, [])

  return (
    <div className={`app${entered ? ' is-entered' : ''}${selectedId ? ' has-selection' : ''}`}>
      <main className="viewport" aria-label={t.appTitle}>
        {!webgl ? (
          <SceneError title={t.webglErrorTitle} body={t.webglErrorBody} />
        ) : (
          <ErrorBoundary fallback={() => <SceneError title={t.sceneErrorTitle} body={t.sceneErrorBody} retry={t.retry} />}>
            {mountScene && <WorldCanvas />}
          </ErrorBoundary>
        )}
      </main>
      {entered && (
        <div className="ui-layer">
          <TopBar />
          <Navigator />
          <LocationPanel />
          <ControlDock />
          <SettingsPanel />
          <AboutDialog />
        </div>
      )}
      <LoadingScreen />
    </div>
  )
}
