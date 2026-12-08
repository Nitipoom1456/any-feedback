import { motion } from 'framer-motion'
import { Mascot } from '../components/Mascot'
import { useI18n } from '../i18n/I18nContext'

interface ThankYouProps {
  message: string
  offerDeep: boolean
  onSendAnother: () => void
  onTryDeep: () => void
}

export function ThankYou({ message, offerDeep, onSendAnother, onTryDeep }: ThankYouProps) {
  const { t } = useI18n()
  return (
    <motion.div
      initial={{ opacity: 0, scale: 0.96 }}
      animate={{ opacity: 1, scale: 1 }}
      transition={{ duration: 0.35, ease: 'easeOut' }}
      className="flex flex-col items-center gap-5 py-4 text-center"
    >
      <Mascot mood="happy" size={112} />
      <p className="font-heading text-lg leading-relaxed text-ink">{message}</p>
      <div className="flex w-full flex-col gap-3">
        <button
          type="button"
          onClick={onSendAnother}
          className="min-h-12 w-full rounded-full bg-peach-strong px-6 font-heading text-lg font-semibold text-white shadow-soft transition hover:brightness-105 active:scale-[0.98]"
        >
          {t('sendAnother')}
        </button>
        {offerDeep && (
          <button
            type="button"
            onClick={onTryDeep}
            className="min-h-12 w-full rounded-full bg-lavender px-6 font-heading text-lg font-semibold text-ink transition hover:bg-lavender-strong/50 active:scale-[0.98]"
          >
            {t('tryDeep')}
          </button>
        )}
      </div>
    </motion.div>
  )
}
