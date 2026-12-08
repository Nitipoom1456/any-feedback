import { MotionConfig } from 'framer-motion'
import { useEffect, useState } from 'react'
import { ModeToggle, type Mode } from './components/ModeToggle'
import { TopBar } from './components/TopBar'
import type { Lang, SiteConfig } from './content/types'
import { useNameState } from './hooks/useNameState'
import { useSiteConfig } from './hooks/useSiteConfig'
import { I18nProvider, useI18n } from './i18n/I18nContext'
import { createDeepDraft, type DeepDraft } from './modes/deepDraft'
import { DeepTalk } from './modes/DeepTalk'
import { emptyQuickDraft, QuickForm, type QuickDraft } from './modes/QuickForm'

export default function App() {
  const config = useSiteConfig()
  const [lang, setLang] = useState<Lang>('th')

  useEffect(() => {
    document.documentElement.lang = lang
  }, [lang])

  return (
    <I18nProvider lang={lang}>
      <MotionConfig reducedMotion="user">
        <div className="min-h-dvh bg-white px-4 py-6 sm:py-12">
          <div className="mx-auto flex w-full max-w-md flex-col gap-5">
            {config ? <Shell config={config} onLangChange={setLang} /> : <Loading />}
          </div>
        </div>
      </MotionConfig>
    </I18nProvider>
  )
}

function Loading() {
  const { t } = useI18n()
  return (
    <div role="status" className="flex min-h-[60dvh] items-center justify-center">
      <span className="h-10 w-10 animate-pulse rounded-full bg-gradient-to-br from-lavender to-peach" />
      <span className="sr-only">{t('loading')}</span>
    </div>
  )
}

function Shell({ config, onLangChange }: { config: SiteConfig; onLangChange: (lang: Lang) => void }) {
  const { lang, pick } = useI18n()
  const [mode, setMode] = useState<Mode>('quick')
  const [quickDraft, setQuickDraft] = useState<QuickDraft>(emptyQuickDraft)
  const [deepDraft, setDeepDraft] = useState<DeepDraft | null>(null)
  const name = useNameState(config.names, lang)

  const changeMode = (next: Mode) => {
    if (next === 'deep' && !deepDraft) setDeepDraft(createDeepDraft(config.questions))
    setMode(next)
  }
  const deepAvailable = config.questions.length > 0
  const greeting = pick({ th: config.settings.greeting_th, en: config.settings.greeting_en })

  return (
    <>
      <TopBar title={config.settings.site_title} onLangChange={onLangChange} />
      <p className="text-[15px] leading-relaxed text-ink" lang={lang}>
        {greeting}
      </p>
      <ModeToggle mode={mode} deepAvailable={deepAvailable} onChange={changeMode} />
      <section className="rounded-3xl border border-line bg-white p-5 shadow-soft sm:p-6">
        {mode === 'quick' && (
          <QuickForm prompts={config.prompts} draft={quickDraft} onDraftChange={setQuickDraft} name={name} onSubmit={() => {}} />
        )}
        {mode === 'deep' && deepDraft && (
          <DeepTalk pool={config.questions} draft={deepDraft} onDraftChange={setDeepDraft} name={name} onSubmit={() => {}} />
        )}
      </section>
    </>
  )
}
