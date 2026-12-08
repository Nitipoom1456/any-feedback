import type { Lang } from '../content/types'
import { useI18n } from '../i18n/I18nContext'

const OPTIONS: Lang[] = ['th', 'en']

export function LangToggle({ onChange }: { onChange: (lang: Lang) => void }) {
  const { lang, t } = useI18n()
  return (
    <div role="group" aria-label={t('langToggleLabel')} className="flex items-center rounded-full border border-line bg-white p-1 shadow-soft">
      {OPTIONS.map((option) => (
        <button
          key={option}
          type="button"
          aria-pressed={lang === option}
          onClick={() => onChange(option)}
          className={`min-h-11 min-w-11 rounded-full px-3 text-sm font-medium transition-colors ${
            lang === option ? 'bg-lavender text-ink' : 'text-muted hover:text-ink'
          }`}
        >
          {option.toUpperCase()}
        </button>
      ))}
    </div>
  )
}
