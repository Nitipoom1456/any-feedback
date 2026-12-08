import { useMemo, useRef, type FormEvent } from 'react'
import type { QuickPayload } from '../api/submit'
import { CountedTextarea } from '../components/CountedTextarea'
import { Honeypot } from '../components/Honeypot'
import { Mascot } from '../components/Mascot'
import { NameField } from '../components/NameField'
import { SendButton } from '../components/SendButton'
import { ThoughtBubble } from '../components/ThoughtBubble'
import type { Prompt } from '../content/types'
import type { NameState } from '../hooks/useNameState'
import { useI18n } from '../i18n/I18nContext'
import { clampText } from '../lib/textLength'
import { isTrimmedLengthBetween, LIMITS, validateSubmission } from '../lib/validation'

export interface QuickDraft {
  message: string
  hp: string
}

export const emptyQuickDraft: QuickDraft = { message: '', hp: '' }

interface QuickFormProps {
  prompts: Prompt[]
  draft: QuickDraft
  onDraftChange: (draft: QuickDraft) => void
  name: NameState
  onSubmit: (payload: QuickPayload) => void
  onInvalid?: () => void
  blocked?: boolean
  sendLabel?: string
}

export function QuickForm({ prompts, draft, onDraftChange, name, onSubmit, onInvalid, blocked = false, sendLabel }: QuickFormProps) {
  const { lang, t, pick } = useI18n()
  const messageRef = useRef<HTMLTextAreaElement>(null)
  const localizedPrompts = useMemo(() => prompts.map(pick), [prompts, pick])
  const messageValid = isTrimmedLengthBetween(draft.message, 1, LIMITS.message)

  const usePrompt = (prompt: string) => {
    const next = draft.message ? `${draft.message}\n${prompt}` : prompt
    onDraftChange({ ...draft, message: clampText(next, LIMITS.message) })
    messageRef.current?.focus()
  }

  const handleSubmit = (event: FormEvent) => {
    event.preventDefault()
    if (blocked) return
    const payload: QuickPayload = { mode: 'quick', name: name.resolved(), message: draft.message, lang, hp: draft.hp }
    if (validateSubmission(payload)) onSubmit(payload)
    else onInvalid?.()
  }

  return (
    <form onSubmit={handleSubmit} className="relative flex flex-col gap-5" noValidate>
      <NameField value={name.value} placeholder={name.placeholder} onChange={name.setValue} onReroll={name.reroll} />
      <div className="flex items-center gap-4">
        <Mascot />
        {localizedPrompts.length > 0 && <ThoughtBubble prompts={localizedPrompts} onUse={usePrompt} />}
      </div>
      <CountedTextarea
        ref={messageRef}
        label={t('messageLabel')}
        placeholder={t('messagePlaceholder')}
        value={draft.message}
        max={LIMITS.message}
        onChange={(message) => onDraftChange({ ...draft, message })}
      />
      <Honeypot value={draft.hp} onChange={(hp) => onDraftChange({ ...draft, hp })} />
      <SendButton disabled={!messageValid || blocked}>{sendLabel ?? t('send')}</SendButton>
    </form>
  )
}
