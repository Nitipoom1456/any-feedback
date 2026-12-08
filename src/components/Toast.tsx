import { motion } from 'framer-motion'
import { useEffect } from 'react'
import { useI18n } from '../i18n/I18nContext'

export const TOAST_MS = 6000

export function Toast({ message, onDismiss }: { message: string; onDismiss: () => void }) {
  const { t } = useI18n()
  useEffect(() => {
    const timer = setTimeout(onDismiss, TOAST_MS)
    return () => clearTimeout(timer)
  }, [message, onDismiss])
  return (
    <motion.div
      role="alert"
      initial={{ opacity: 0, y: 16 }}
      animate={{ opacity: 1, y: 0 }}
      className="fixed inset-x-4 bottom-6 z-40 mx-auto flex max-w-md items-center gap-3 rounded-full bg-peach px-5 py-2 text-sm text-ink shadow-soft"
    >
      <span aria-hidden="true">🙈</span>
      <span className="flex-1">{message}</span>
      <button type="button" onClick={onDismiss} aria-label={t('dismiss')} className="grid h-11 w-11 place-items-center rounded-full text-lg text-ink/70 hover:bg-white/50">
        <span aria-hidden="true">×</span>
      </button>
    </motion.div>
  )
}
