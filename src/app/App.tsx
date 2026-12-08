import { useEffect, useRef, useState } from 'react'
import { AboutDialog } from '../components/ui/AboutDialog'
import { ControlDock } from '../components/ui/ControlDock'
import { ErrorBoundary } from '../components/ui/ErrorBoundary'
import { LoadingScreen } from '../components/ui/LoadingScreen'
import { LocationPanel } from '../components/ui/LocationPanel'
import { Navigator } from '../components/ui/Navigator'
import { SettingsPanel } from '../components/ui/SettingsPanel'
import { TopBar } from '../components/ui/TopBar'
import { WorldCanvas } from '../components/world/WorldCanvas'
import { LOCATIONS } from '../data/locations'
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

/** Global keyboard shortcuts: Esc/Home returns, 1-7 jump to locations, L toggles labels, arrows step tour. */
function useKeyboard() {
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.ctrlKey || e.metaKey || e.altKey) return
      const target = e.target as HTMLElement
      if (target.closest('input, textarea, select')) return
      const s = useWorld.getState()
      if (!s.entered) return
      if (e.key === 'Escape') {
        if (s.dialog) s.setDialog(null)
        else if (s.navigatorOpen) s.setNavigatorOpen(false)
        else if (s.selectedId || s.tour.active) s.goHome()
      } else if (s.dialog) {
        return
      } else if (s.tour.active && e.key === 'ArrowRight') {
        s.nextStop()
      } else if (s.tour.active && e.key === 'ArrowLeft') {
        s.prevStop()
      } else if (e.key >= '1' && e.key <= '7') {
        const loc = LOCATIONS[Number(e.key) - 1]
        if (loc) s.select(loc.id)
      } else if (e.key === '0' || e.key === 'Home') {
        s.goHome()
      } else if ((e.key === 'l' || e.key === 'L') && !target.closest('button, a, [role="button"]')) {
        s.toggleLabels()
      }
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
  const dialog = useWorld((s) => s.dialog)
  const [webgl] = useState(hasWebGL)
  const [contextLost, setContextLost] = useState(false)
  const viewportRef = useRef<HTMLElement>(null)
  const uiRef = useRef<HTMLDivElement>(null)
  // Mount the canvas one tick after the loading screen has painted.
  const [mountScene, setMountScene] = useState(false)
  useEffect(() => {
    const id = window.setTimeout(() => setMountScene(true), 30)
    return () => window.clearTimeout(id)
  }, [])

  useEffect(() => {
    const vp = viewportRef.current as (HTMLElement & { inert: boolean }) | null
    if (vp) vp.inert = !entered || dialog === 'about'
    const ui = uiRef.current as (HTMLDivElement & { inert: boolean }) | null
    if (ui) ui.inert = dialog === 'about'
  }, [entered, dialog])

  return (
    <div className={`app${entered ? ' is-entered' : ''}${selectedId ? ' has-selection' : ''}`}>
      <main ref={viewportRef} className="viewport" aria-label={t.appTitle} aria-hidden={!entered || dialog === 'about'}>
        {!webgl ? (
          <SceneError title={t.webglErrorTitle} body={t.webglErrorBody} />
        ) : (
          <ErrorBoundary fallback={() => <SceneError title={t.sceneErrorTitle} body={t.sceneErrorBody} retry={t.retry} />}>
            {mountScene && <WorldCanvas onContextLost={() => setContextLost(true)} onContextRestored={() => setContextLost(false)} />}
            {contextLost && <SceneError title={t.sceneErrorTitle} body={t.sceneErrorBody} retry={t.retry} />}
          </ErrorBoundary>
        )}
      </main>
      {entered && (
        <>
          <div ref={uiRef} className="ui-layer" aria-hidden={dialog === 'about'}>
            <TopBar />
            <Navigator />
            <LocationPanel />
            <ControlDock />
            <SettingsPanel />
          </div>
          <AboutDialog />
        </>
      )}
      <LoadingScreen />
    </div>
  )
}
