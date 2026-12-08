import { Info, Landmark, Settings2 } from 'lucide-react'
import { useT } from '../../app/i18n'
import { useWorld } from '../../store/worldStore'
import { LanguageSwitcher } from './LanguageSwitcher'

export function TopBar() {
  const t = useT()
  const goHome = useWorld((s) => s.goHome)
  const dialog = useWorld((s) => s.dialog)
  const setDialog = useWorld((s) => s.setDialog)
  return (
    <header className="topbar">
      <button type="button" className="brand" onClick={goHome} title={t.resetView}>
        <span className="brand-mark" aria-hidden>
          <Landmark size={18} />
        </span>
        <span className="brand-text">
          <span className="brand-title">{t.appTitle}</span>
          <span className="brand-sub">{t.illustrativeBadge}</span>
        </span>
      </button>
      <div className="topbar-actions">
        <LanguageSwitcher />
        <button
          type="button"
          data-settings-toggle
          className={`icon-btn${dialog === 'settings' ? ' is-active' : ''}`}
          aria-label={t.settings}
          title={t.settings}
          aria-expanded={dialog === 'settings'}
          onClick={() => setDialog(dialog === 'settings' ? null : 'settings')}
        >
          <Settings2 size={18} />
        </button>
        <button type="button" className={`icon-btn${dialog === 'about' ? ' is-active' : ''}`} aria-label={t.about} title={t.about} onClick={() => setDialog('about')}>
          <Info size={18} />
        </button>
      </div>
    </header>
  )
}
