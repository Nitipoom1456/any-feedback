import { motion } from 'framer-motion'
import { useI18n } from '../i18n/I18nContext'

export type Mode = 'quick' | 'deep'

interface ModeToggleProps {
  mode: Mode
  deepAvailable: boolean
  onChange: (mode: Mode) => void
}

export function ModeToggle({ mode, deepAvailable, onChange }: ModeToggleProps) {
  const { t } = useI18n()
  const options: { value: Mode; label: string; disabled: boolean }[] = [
    { value: 'quick', label: t('modeQuick'), disabled: false },
    { value: 'deep', label: t('modeDeep'), disabled: !deepAvailable },
  ]
  return (
    <div className="flex flex-col gap-2">
      <div role="radiogroup" aria-label={t('modeLabel')} className="relative grid grid-cols-2 rounded-full bg-line/70 p-1">
        {options.map((option) => {
          const selected = mode === option.value
          return (
            <button
              key={option.value}
              type="button"
              role="radio"
              aria-checked={selected}
              disabled={option.disabled}
              onClick={() => onChange(option.value)}
              className="relative min-h-11 rounded-full px-4 text-sm font-medium text-ink disabled:cursor-not-allowed disabled:text-muted"
            >
              {selected && (
                <motion.span
                  layoutId="mode-pill"
                  className="absolute inset-0 rounded-full bg-white shadow-soft"
                  transition={{ type: 'spring', stiffness: 400, damping: 32 }}
                />
              )}
              <span className="relative">{option.label}</span>
            </button>
          )
        })}
      </div>
      {!deepAvailable && <p className="text-center text-xs text-muted">{t('deepUnavailable')}</p>}
    </div>
  )
}
