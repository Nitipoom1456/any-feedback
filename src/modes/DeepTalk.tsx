import { motion } from 'framer-motion'
import { useState, type FormEvent, type ReactNode } from 'react'
import type { DeepPayload } from '../api/submit'
import { CountedTextarea } from '../components/CountedTextarea'
import { Honeypot } from '../components/Honeypot'
import { NameField } from '../components/NameField'
import { SendButton } from '../components/SendButton'
import type { Question } from '../content/types'
import type { NameState } from '../hooks/useNameState'
import { useI18n } from '../i18n/I18nContext'
import { isTrimmedLengthBetween, LIMITS, validateSubmission } from '../lib/validation'
import { canSwap, swapQuestion, type DeepDraft } from './deepDraft'

interface DeepTalkProps {
  pool: Question[]
  draft: DeepDraft
  onDraftChange: (draft: DeepDraft) => void
  name: NameState
  onSubmit: (payload: DeepPayload) => void
  onInvalid?: () => void
  blocked?: boolean
  sendLabel?: string
}

export function DeepTalk({ pool, draft, onDraftChange, name, onSubmit, onInvalid, blocked = false, sendLabel }: DeepTalkProps) {
  const { lang, t, pick } = useI18n()
  const total = draft.questions.length
  const onFinalStep = draft.step >= total

  const goTo = (step: number) => onDraftChange({ ...draft, step })

  const handleSubmit = (event: FormEvent) => {
    event.preventDefault()
    if (!onFinalStep || blocked) return
    const payload: DeepPayload = {
      mode: 'deep',
      name: name.resolved(),
      lang,
      hp: draft.hp,
      answers: draft.questions.map((question, i) => ({ id: question.id, text: pick(question), answer: draft.answers[i] })),
      message: draft.message,
    }
    if (validateSubmission(payload)) onSubmit(payload)
    else onInvalid?.()
  }

  return (
    <form onSubmit={handleSubmit} className="relative flex flex-col gap-5" noValidate>
      <Progress step={draft.step} total={total} />
      <motion.div
        key={draft.step}
        initial={{ opacity: 0, x: 16 }}
        animate={{ opacity: 1, x: 0 }}
        transition={{ duration: 0.25, ease: 'easeOut' }}
        className="flex flex-col gap-5"
      >
        {onFinalStep ? (
          <>
            <h2 className="font-heading text-lg font-semibold text-ink">{t('finalTitle')}</h2>
            <NameField value={name.value} placeholder={name.placeholder} onChange={name.setValue} onReroll={name.reroll} />
            <CountedTextarea
              label={t('extraMessageLabel')}
              hint={t('optional')}
              placeholder={t('messagePlaceholder')}
              value={draft.message}
              max={LIMITS.message}
              rows={4}
              onChange={(message) => onDraftChange({ ...draft, message })}
            />
            <Honeypot value={draft.hp} onChange={(hp) => onDraftChange({ ...draft, hp })} />
            <Actions onBack={() => goTo(total - 1)}>
              <SendButton disabled={blocked || !isTrimmedLengthBetween(draft.message, 0, LIMITS.message)}>{sendLabel ?? t('send')}</SendButton>
            </Actions>
          </>
        ) : (
          <QuestionStep pool={pool} draft={draft} onDraftChange={onDraftChange} onNext={() => goTo(draft.step + 1)} onBack={draft.step > 0 ? () => goTo(draft.step - 1) : undefined} />
        )}
      </motion.div>
    </form>
  )
}

interface QuestionStepProps {
  pool: Question[]
  draft: DeepDraft
  onDraftChange: (draft: DeepDraft) => void
  onNext: () => void
  onBack?: () => void
}

function QuestionStep({ pool, draft, onDraftChange, onNext, onBack }: QuestionStepProps) {
  const { t, pick } = useI18n()
  const [confirming, setConfirming] = useState(false)
  const { step } = draft
  const answer = draft.answers[step]
  const answerValid = isTrimmedLengthBetween(answer, 1, LIMITS.answer)

  const swap = () => {
    setConfirming(false)
    const next = swapQuestion(draft, step, pool)
    if (next) onDraftChange(next)
  }

  const requestSwap = () => (answer.trim() ? setConfirming(true) : swap())

  return (
    <>
      <h2 className="min-h-14 font-heading text-lg leading-snug font-semibold text-ink">{pick(draft.questions[step])}</h2>
      {canSwap(draft, step, pool) &&
        (confirming ? (
          <div role="alertdialog" aria-labelledby="swap-confirm" className="flex flex-col gap-3 rounded-3xl bg-peach/50 p-4">
            <p id="swap-confirm" className="text-sm text-ink">
              {t('swapConfirm')}
            </p>
            <div className="flex gap-2">
              <button type="button" onClick={swap} className="min-h-11 flex-1 rounded-full bg-peach-strong px-4 text-sm font-medium text-white">
                {t('swapYes')}
              </button>
              <button type="button" onClick={() => setConfirming(false)} className="min-h-11 flex-1 rounded-full bg-white px-4 text-sm font-medium text-ink">
                {t('swapNo')}
              </button>
            </div>
          </div>
        ) : (
          <button
            type="button"
            onClick={requestSwap}
            className="flex min-h-11 items-center gap-2 self-start rounded-full bg-mint px-4 text-sm font-medium text-ink transition hover:bg-mint-strong/40 active:scale-95"
          >
            <span aria-hidden="true">🎲</span>
            {t('swapQuestion')}
          </button>
        ))}
      <CountedTextarea
        label={t('answerLabel')}
        placeholder={t('answerPlaceholder')}
        value={answer}
        max={LIMITS.answer}
        onChange={(value) => onDraftChange({ ...draft, answers: draft.answers.map((a, i) => (i === step ? value : a)) })}
      />
      <Actions onBack={onBack}>
        <button
          type="button"
          onClick={onNext}
          disabled={!answerValid}
          className="min-h-12 w-full rounded-full bg-lavender-strong px-6 font-heading text-lg font-semibold text-white shadow-soft transition hover:brightness-105 active:scale-[0.98] disabled:cursor-not-allowed disabled:bg-line disabled:text-muted disabled:shadow-none"
        >
          {t('next')}
        </button>
      </Actions>
    </>
  )
}

function Actions({ onBack, children }: { onBack?: () => void; children: ReactNode }) {
  const { t } = useI18n()
  return (
    <div className="flex items-center gap-3">
      {onBack && (
        <button type="button" onClick={onBack} className="min-h-12 shrink-0 rounded-full px-5 text-sm font-medium text-muted transition hover:bg-line hover:text-ink">
          {t('back')}
        </button>
      )}
      <div className="flex-1">{children}</div>
    </div>
  )
}

function Progress({ step, total }: { step: number; total: number }) {
  const { t } = useI18n()
  const onFinal = step >= total
  return (
    <div className="flex items-center justify-between gap-3">
      <ol className="flex items-center gap-1.5" aria-hidden="true">
        {Array.from({ length: total + 1 }, (_, i) => (
          <li
            key={i}
            className={`h-2 rounded-full transition-all duration-300 ${i === step ? 'w-6 bg-lavender-strong' : i < step ? 'w-2 bg-mint-strong' : 'w-2 bg-line'}`}
          />
        ))}
      </ol>
      {!onFinal && (
        <span className="text-sm text-muted tabular-nums" aria-label={t('questionProgress', { current: step + 1, total })}>
          {step + 1}/{total}
        </span>
      )}
    </div>
  )
}
