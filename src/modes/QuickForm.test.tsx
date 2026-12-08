import { act, fireEvent, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { useState } from 'react'
import type { QuickPayload } from '../api/submit'
import { defaults } from '../content/defaults'
import type { Lang, Prompt } from '../content/types'
import { useNameState } from '../hooks/useNameState'
import { mockReducedMotion, renderWithLang } from '../test/render'
import { emptyQuickDraft, QuickForm, type QuickDraft } from './QuickForm'

function Harness({ prompts, onSubmit, lang = 'th' }: { prompts: Prompt[]; onSubmit: (p: QuickPayload) => void; lang?: Lang }) {
  const [draft, setDraft] = useState<QuickDraft>(emptyQuickDraft)
  const name = useNameState(defaults.names, lang)
  return <QuickForm prompts={prompts} draft={draft} onDraftChange={setDraft} name={name} onSubmit={onSubmit} />
}

const message = () => screen.getByLabelText('ข้อความถึงภูมิ')
const send = () => screen.getByRole('button', { name: 'ส่ง' })

beforeEach(() => mockReducedMotion(true))

test('blocks sending an empty or blank message', async () => {
  const onSubmit = vi.fn()
  renderWithLang(<Harness prompts={defaults.prompts} onSubmit={onSubmit} />)
  expect(send()).toBeDisabled()
  await userEvent.type(message(), '   ')
  expect(send()).toBeDisabled()
  await userEvent.click(send())
  expect(onSubmit).not.toHaveBeenCalled()
})

test('counts characters and hard-stops at 500', () => {
  renderWithLang(<Harness prompts={defaults.prompts} onSubmit={() => {}} />)
  expect(screen.getByText('0/500')).toBeInTheDocument()
  fireEvent.change(message(), { target: { value: 'ก'.repeat(10) } })
  expect(screen.getByText('10/500')).toBeInTheDocument()
  fireEvent.change(message(), { target: { value: 'a'.repeat(520) } })
  expect(message()).toHaveValue('a'.repeat(500))
  expect(screen.getByText('500/500')).toBeInTheDocument()
})

test('the counter turns peach near the limit', () => {
  renderWithLang(<Harness prompts={defaults.prompts} onSubmit={() => {}} />)
  fireEvent.change(message(), { target: { value: 'a'.repeat(449) } })
  expect(screen.getByText('449/500')).not.toHaveAttribute('data-near-limit')
  fireEvent.change(message(), { target: { value: 'a'.repeat(450) } })
  expect(screen.getByText('450/500')).toHaveAttribute('data-near-limit')
})

test('an empty name submits the placeholder name', async () => {
  const onSubmit = vi.fn()
  renderWithLang(<Harness prompts={defaults.prompts} onSubmit={onSubmit} />)
  const placeholder = screen.getByLabelText('ชื่อที่จะให้ภูมิเห็น').getAttribute('placeholder')
  await userEvent.type(message(), ' ขอบคุณนะ ')
  await userEvent.click(send())
  expect(onSubmit).toHaveBeenCalledWith({ mode: 'quick', name: placeholder, message: ' ขอบคุณนะ ', lang: 'th', hp: '' })
})

test('a typed name is sent as typed', async () => {
  const onSubmit = vi.fn()
  renderWithLang(<Harness prompts={defaults.prompts} onSubmit={onSubmit} lang="en" />, 'en')
  await userEvent.type(screen.getByLabelText('Name Poom will see'), 'Mint')
  await userEvent.type(screen.getByLabelText('Your message to Poom'), 'hi')
  await userEvent.click(screen.getByRole('button', { name: 'Send' }))
  expect(onSubmit).toHaveBeenCalledWith(expect.objectContaining({ name: 'Mint', lang: 'en' }))
})

test('has a hidden honeypot that bots fill and people never see', () => {
  const { container } = renderWithLang(<Harness prompts={defaults.prompts} onSubmit={() => {}} />)
  const hp = container.querySelector('input[name="hp"]')!
  expect(hp).toHaveAttribute('tabindex', '-1')
  expect(hp).toHaveAttribute('autocomplete', 'off')
  expect(hp.closest('[aria-hidden="true"]')).not.toBeNull()
})

test('a filled honeypot is sent along', async () => {
  const onSubmit = vi.fn()
  const { container } = renderWithLang(<Harness prompts={defaults.prompts} onSubmit={onSubmit} />)
  fireEvent.change(container.querySelector('input[name="hp"]')!, { target: { value: 'bot' } })
  await userEvent.type(message(), 'hi')
  await userEvent.click(send())
  expect(onSubmit).toHaveBeenCalledWith(expect.objectContaining({ hp: 'bot' }))
})

test('tapping the bubble fills an empty box, then adds to a new line, and focuses it', async () => {
  const prompts = [{ th: 'จริงๆ อยากบอกว่า…', en: 'Honestly…' }]
  renderWithLang(<Harness prompts={prompts} onSubmit={() => {}} />)
  await userEvent.click(screen.getByRole('button', { name: /แตะเพื่อใช้ประโยคนี้/ }))
  expect(message()).toHaveValue('จริงๆ อยากบอกว่า…')
  expect(message()).toHaveFocus()
  await userEvent.click(screen.getByRole('button', { name: /แตะเพื่อใช้ประโยคนี้/ }))
  expect(message()).toHaveValue('จริงๆ อยากบอกว่า…\nจริงๆ อยากบอกว่า…')
})

test('shows the mascot and hides the bubble when there are no prompts', () => {
  renderWithLang(<Harness prompts={[]} onSubmit={() => {}} />)
  expect(screen.getByRole('img', { name: 'น้องบล็อบ มาสคอตของภูมิ' })).toBeInTheDocument()
  expect(screen.queryByRole('button', { name: /แตะเพื่อใช้ประโยคนี้/ })).toBeNull()
})

test('with motion allowed the bubble types the prompt out', () => {
  mockReducedMotion(false)
  vi.useFakeTimers()
  try {
    renderWithLang(<Harness prompts={[{ th: 'abc', en: 'abc' }]} onSubmit={() => {}} />)
    act(() => vi.advanceTimersByTime(40))
    expect(screen.getByRole('button', { name: /แตะเพื่อใช้ประโยคนี้/ })).toHaveTextContent(/^a$/)
    act(() => vi.advanceTimersByTime(40))
    act(() => vi.advanceTimersByTime(40))
    expect(screen.getByRole('button', { name: /แตะเพื่อใช้ประโยคนี้/ })).toHaveTextContent(/^abc$/)
  } finally {
    vi.useRealTimers()
  }
})

test('reports a submission that fails validation instead of silently doing nothing', async () => {
  const onSubmit = vi.fn()
  const onInvalid = vi.fn()
  const name = { value: '', placeholder: 'x', setValue: () => {}, reroll: () => {}, reset: () => {}, resolved: () => 'n'.repeat(41) }
  function BadName() {
    const [draft, setDraft] = useState<QuickDraft>(emptyQuickDraft)
    return <QuickForm prompts={[]} draft={draft} onDraftChange={setDraft} name={name} onSubmit={onSubmit} onInvalid={onInvalid} />
  }
  renderWithLang(<BadName />)
  await userEvent.type(message(), 'hi')
  await userEvent.click(send())
  expect(onSubmit).not.toHaveBeenCalled()
  expect(onInvalid).toHaveBeenCalledTimes(1)
})
