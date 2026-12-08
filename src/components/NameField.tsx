import { useId } from 'react'
import { useI18n } from '../i18n/I18nContext'
import { clampText } from '../lib/textLength'
import { LIMITS } from '../lib/validation'

interface NameFieldProps {
  value: string
  placeholder: string
  onChange: (value: string) => void
  onReroll: () => void
}

export function NameField({ value, placeholder, onChange, onReroll }: NameFieldProps) {
  const { t } = useI18n()
  const id = useId()
  return (
    <div className="flex flex-col gap-1.5">
      <label htmlFor={id} className="text-sm font-medium text-ink">
        {t('nameLabel')}
      </label>
      <div className="flex items-center gap-2">
        <input
          id={id}
          type="text"
          value={value}
          placeholder={placeholder}
          autoComplete="off"
          aria-describedby={`${id}-hint`}
          onChange={(event) => onChange(clampText(event.target.value, LIMITS.name))}
          className="min-h-12 w-full min-w-0 flex-1 rounded-full border border-line bg-white px-5 text-base text-ink outline-none transition placeholder:text-muted/80 focus:border-lavender-strong focus:ring-4 focus:ring-lavender/60"
        />
        <button
          type="button"
          onClick={onReroll}
          aria-label={t('rerollName')}
          title={t('rerollName')}
          className="grid h-12 w-12 shrink-0 place-items-center rounded-full bg-mint text-xl transition hover:scale-105 hover:bg-mint-strong/40 active:scale-95"
        >
          <span aria-hidden="true">🎲</span>
        </button>
      </div>
      <p id={`${id}-hint`} className="px-2 text-xs text-muted">
        {t('nameHint')}
      </p>
    </div>
  )
}
