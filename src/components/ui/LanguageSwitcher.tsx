import { LANGS, LANG_LABELS } from '../../data/translations'
import { useWorld } from '../../store/worldStore'
import { useT } from '../../app/i18n'

export function LanguageSwitcher({ className = '' }: { className?: string }) {
  const lang = useWorld((s) => s.lang)
  const setLang = useWorld((s) => s.setLang)
  const t = useT()
  return (
    <div className={`lang-switch ${className}`} role="group" aria-label={t.language}>
      {LANGS.map((l) => (
        <button key={l} type="button" lang={l} className={l === lang ? 'is-active' : ''} aria-pressed={l === lang} title={LANG_LABELS[l].name} onClick={() => setLang(l)}>
          {LANG_LABELS[l].short}
        </button>
      ))}
    </div>
  )
}
