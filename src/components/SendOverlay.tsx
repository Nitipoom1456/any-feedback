import { motion } from 'framer-motion'
import { useEffect, useRef } from 'react'
import { usePrefersReducedMotion } from '../hooks/usePrefersReducedMotion'
import { useI18n } from '../i18n/I18nContext'
import { ANIMATION_COMPONENTS, ANIMATION_DURATION_MS, type AnimationName } from '../send-animations'

export const REDUCED_DURATION_MS = 1500

interface SendOverlayProps {
  animation: AnimationName
  waiting: boolean
  onDone: () => void
}

export function SendOverlay({ animation, waiting, onDone }: SendOverlayProps) {
  const { t } = useI18n()
  const reduced = usePrefersReducedMotion()
  const finished = useRef(false)
  const onDoneRef = useRef(onDone)
  onDoneRef.current = onDone

  const finish = () => {
    if (finished.current) return
    finished.current = true
    onDoneRef.current()
  }

  useEffect(() => {
    const timer = setTimeout(finish, reduced ? REDUCED_DURATION_MS : ANIMATION_DURATION_MS[animation])
    return () => clearTimeout(timer)
  }, [animation, reduced])

  const Animation = ANIMATION_COMPONENTS[animation]

  return (
    <motion.button
      type="button"
      onClick={finish}
      aria-label={t('skipHint')}
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      transition={{ duration: 0.2 }}
      className="fixed inset-0 z-50 flex cursor-pointer flex-col items-center justify-center gap-6 overflow-hidden bg-white/95 backdrop-blur-sm"
    >
      {reduced ? (
        <motion.p
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ duration: 0.6 }}
          className="font-heading text-2xl font-semibold text-ink"
        >
          {t('sent')}
        </motion.p>
      ) : (
        <Animation />
      )}
      <span aria-hidden="true" className="absolute bottom-10 flex flex-col items-center gap-1 text-sm text-muted">
        {waiting && <span className="animate-pulse">{t('sending')}</span>}
        <span>{t('skipHint')}</span>
      </span>
    </motion.button>
  )
}
