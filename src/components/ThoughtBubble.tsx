import { AnimatePresence, motion } from 'framer-motion'
import { usePrefersReducedMotion } from '../hooks/usePrefersReducedMotion'
import { useTypewriter } from '../hooks/useTypewriter'
import { useI18n } from '../i18n/I18nContext'

interface ThoughtBubbleProps {
  prompts: readonly string[]
  onUse: (prompt: string) => void
}

export function ThoughtBubble({ prompts, onUse }: ThoughtBubbleProps) {
  const { t } = useI18n()
  const reduced = usePrefersReducedMotion()
  const { text, full } = useTypewriter(prompts, reduced)

  return (
    <div className="relative min-w-0 flex-1">
      <span aria-hidden="true" className="absolute -left-2 bottom-4 h-3 w-3 rounded-full bg-lavender" />
      <span aria-hidden="true" className="absolute -left-4.5 bottom-1 h-2 w-2 rounded-full bg-lavender" />
      <button
        type="button"
        onClick={() => full && onUse(full)}
        aria-label={`${t('bubbleHint')}: ${full}`}
        title={t('bubbleHint')}
        className="flex min-h-16 w-full items-center rounded-3xl bg-lavender px-4 py-3 text-left text-[15px] leading-snug text-ink shadow-soft transition hover:bg-lavender/80 active:scale-[0.98]"
      >
        {reduced ? (
          <AnimatePresence mode="wait" initial={false}>
            <motion.span key={full} initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} transition={{ duration: 0.4 }}>
              {text}
            </motion.span>
          </AnimatePresence>
        ) : (
          <span>
            {text}
            <span aria-hidden="true" className="ml-0.5 inline-block h-4 w-0.5 translate-y-0.5 animate-pulse rounded-full bg-lavender-strong" />
          </span>
        )}
      </button>
    </div>
  )
}
