import { AnimatePresence, MotionConfig } from 'framer-motion'
import { useCallback, useEffect, useState } from 'react'
import { APPS_SCRIPT_URL } from './api/endpoint'
import { submitFeedback, type Payload, type SubmitResult } from './api/submit'
import { ModeToggle, type Mode } from './components/ModeToggle'
import { SendOverlay } from './components/SendOverlay'
import { Toast } from './components/Toast'
import { TopBar } from './components/TopBar'
import type { Lang, SiteConfig } from './content/types'
import { useCooldown } from './hooks/useCooldown'
import { useNameState } from './hooks/useNameState'
import { useSiteConfig } from './hooks/useSiteConfig'
import { I18nProvider, useI18n } from './i18n/I18nContext'
import type { MessageKey } from './i18n/th'
import { createDeepDraft, type DeepDraft } from './modes/deepDraft'
import { DeepTalk } from './modes/DeepTalk'
import { emptyQuickDraft, QuickForm, type QuickDraft } from './modes/QuickForm'
import { ThankYou } from './screens/ThankYou'
import { chooseAnimation, type AnimationName } from './send-animations'

export const COOLDOWN_SECONDS = 30

type Submit = (payload: Payload) => Promise<SubmitResult>

const defaultSubmit: Submit = (payload) => submitFeedback(APPS_SCRIPT_URL, payload)

export default function App({ submit = defaultSubmit }: { submit?: Submit }) {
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
            {config ? <Shell config={config} submit={submit} onLangChange={setLang} /> : <Loading />}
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
      <span className="h-10 w-10 animate-pulse rounded-full bg-linear-to-br from-lavender to-peach" />
      <span className="sr-only">{t('loading')}</span>
    </div>
  )
}

interface Flight {
  id: number
  mode: Mode
  animation: AnimationName
  animationDone: boolean
  result: SubmitResult | null
}

interface ShellProps {
  config: SiteConfig
  submit: Submit
  onLangChange: (lang: Lang) => void
}

let flightCounter = 0

function Shell({ config, submit, onLangChange }: ShellProps) {
  const { lang, t, pick } = useI18n()
  const [mode, setMode] = useState<Mode>('quick')
  const [screen, setScreen] = useState<'form' | 'thanks'>('form')
  const [sentFrom, setSentFrom] = useState<Mode>('quick')
  const [quickDraft, setQuickDraft] = useState<QuickDraft>(emptyQuickDraft)
  const [deepDraft, setDeepDraft] = useState<DeepDraft | null>(null)
  const [flight, setFlight] = useState<Flight | null>(null)
  const [toast, setToast] = useState<MessageKey | null>(null)
  const name = useNameState(config.names, lang)
  const cooldown = useCooldown(COOLDOWN_SECONDS)
  const deepAvailable = config.questions.length > 0

  const openMode = (next: Mode) => {
    if (next === 'deep' && !deepDraft) setDeepDraft(createDeepDraft(config.questions))
    setMode(next)
    setScreen('form')
  }

  const send = async (payload: Payload) => {
    const id = ++flightCounter
    setToast(null)
    setFlight({ id, mode: payload.mode, animation: chooseAnimation(window.location.search, import.meta.env.DEV), animationDone: false, result: null })
    const result = await submit(payload)
    setFlight((current) => (current && current.id === id ? { ...current, result } : current))
  }

  const finishAnimation = useCallback(() => {
    setFlight((current) => (current ? { ...current, animationDone: true } : current))
  }, [])

  useEffect(() => {
    if (!flight?.result) return
    if (!flight.result.ok) {
      setToast(flight.result.error === 'rate_limited' ? 'errorRateLimited' : 'errorGeneric')
      setFlight(null)
      return
    }
    if (!flight.animationDone) return
    if (flight.mode === 'quick') setQuickDraft(emptyQuickDraft)
    else setDeepDraft((current) => createDeepDraft(config.questions, current?.shownIds))
    name.reset()
    cooldown.start()
    setSentFrom(flight.mode)
    setScreen('thanks')
    setFlight(null)
  }, [flight, config.questions, name, cooldown])

  const blocked = flight !== null || cooldown.remaining > 0
  const sendLabel = cooldown.remaining > 0 ? t('cooldown', { seconds: cooldown.remaining }) : undefined
  const dismissToast = useCallback(() => setToast(null), [])
  const reportInvalid = useCallback(() => setToast('errorGeneric'), [])

  return (
    <>
      <TopBar title={config.settings.site_title} onLangChange={onLangChange} />
      <p className="text-[15px] leading-relaxed text-ink">{pick({ th: config.settings.greeting_th, en: config.settings.greeting_en })}</p>
      <ModeToggle mode={mode} deepAvailable={deepAvailable} onChange={openMode} />
      <section className="rounded-3xl border border-line bg-white p-5 shadow-soft sm:p-6">
        {screen === 'thanks' ? (
          <ThankYou
            message={pick({ th: config.settings.thanks_th, en: config.settings.thanks_en })}
            offerDeep={sentFrom === 'quick' && deepAvailable}
            onSendAnother={() => setScreen('form')}
            onTryDeep={() => openMode('deep')}
          />
        ) : mode === 'quick' ? (
          <QuickForm
            prompts={config.prompts}
            draft={quickDraft}
            onDraftChange={setQuickDraft}
            name={name}
            onSubmit={send}
            onInvalid={reportInvalid}
            blocked={blocked}
            sendLabel={sendLabel}
          />
        ) : (
          deepDraft && (
            <DeepTalk
              pool={config.questions}
              draft={deepDraft}
              onDraftChange={setDeepDraft}
              name={name}
              onSubmit={send}
              onInvalid={reportInvalid}
              blocked={blocked}
              sendLabel={sendLabel}
            />
          )
        )}
      </section>
      {flight && <SendOverlay key={flight.id} animation={flight.animation} waiting={flight.result === null} onDone={finishAnimation} />}
      <AnimatePresence>{toast && <Toast key={toast} message={t(toast)} onDismiss={dismissToast} />}</AnimatePresence>
    </>
  )
}
