import { motion } from 'framer-motion'
import { CONFIG_GRACE_MS } from '../hooks/useSiteConfig'
import { useI18n } from '../i18n/I18nContext'
import { Mascot } from './Mascot'

export function LoadingScreen() {
  const { t } = useI18n()
  return (
    <motion.div
      role="status"
      className="flex min-h-[60dvh] flex-col items-center justify-center gap-4 text-center"
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      transition={{ duration: 0.3, ease: 'easeOut' }}
    >
      <Mascot size={112} glasses />
      <p className="font-heading text-lg text-ink">{t('loadingContent', { seconds: CONFIG_GRACE_MS / 1000 })}</p>
    </motion.div>
  )
}
