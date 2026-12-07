import { useEffect } from 'react'
import { UI } from '../data/translations'
import { useWorld } from '../store/worldStore'

/** Current language's UI dictionary. */
export function useT() {
  const lang = useWorld((s) => s.lang)
  return UI[lang]
}

/** Keeps <html lang> and the document title in step with the chosen language. */
export function useDocumentLanguage() {
  const lang = useWorld((s) => s.lang)
  useEffect(() => {
    document.documentElement.lang = lang
    document.title = `${UI[lang].appTitle} — ${UI[lang].appTagline}`
  }, [lang])
}
