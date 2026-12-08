import { fireEvent, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { useState } from 'react'
import type { DeepPayload } from '../api/submit'
import { defaults } from '../content/defaults'
import type { Lang, Question } from '../content/types'
import { useNameState } from '../hooks/useNameState'
import { mockReducedMotion, renderWithLang } from '../test/render'
import { createDeepDraft, type DeepDraft } from './deepDraft'
import { DeepTalk } from './DeepTalk'

function Harness({ pool, onSubmit, lang = 'th' }: { pool: Question[]; onSubmit: (p: DeepPayload) => void; lang?: Lang }) {
  const [draft, setDraft] = useState<DeepDraft>(() => createDeepDraft(pool))
  const name = useNameState(defaults.names, lang)
  return <DeepTalk pool={pool} draft={draft} onDraftChange={setDraft} name={name} onSubmit={onSubmit} />
}

const make = (n: number): Question[] =>
  Array.from({ length: n }, (_, i) => ({ id: `q${String(i + 1).padStart(2, '0')}`, th: `คำถามที่ ${i + 1}`, en: `Question number ${i + 1}` }))

const questionText = () => screen.getByRole('heading', { level: 2 }).textContent!
const answerBox = () => screen.getByLabelText('คำตอบของคุณ')
const next = () => screen.getByRole('button', { name: 'ถัดไป' })

async function answerAll(count: number) {
  for (let i = 0; i < count; i++) {
    await userEvent.type(answerBox(), `ตอบ ${i + 1}`)
    await userEvent.click(next())
  }
}

beforeEach(() => mockReducedMotion(true))

test('shows the first question in Thai with progress', () => {
  renderWithLang(<Harness pool={make(15)} onSubmit={() => {}} />)
  expect(questionText()).toMatch(/^คำถามที่ \d+$/)
  expect(screen.getByText('1/4')).toBeInTheDocument()
})

test('Next stays disabled until the answer has text', async () => {
  renderWithLang(<Harness pool={make(15)} onSubmit={() => {}} />)
  expect(next()).toBeDisabled()
  await userEvent.type(answerBox(), '   ')
  expect(next()).toBeDisabled()
  await userEvent.type(answerBox(), 'ok')
  expect(next()).toBeEnabled()
})

test('answers are capped at 500 characters with a counter', () => {
  renderWithLang(<Harness pool={make(15)} onSubmit={() => {}} />)
  fireEvent.change(answerBox(), { target: { value: 'a'.repeat(510) } })
  expect(answerBox()).toHaveValue('a'.repeat(500))
  expect(screen.getByText('500/500')).toBeInTheDocument()
})

test('Back returns to the previous question with its answer kept', async () => {
  renderWithLang(<Harness pool={make(15)} onSubmit={() => {}} />)
  const first = questionText()
  await userEvent.type(answerBox(), 'แรก')
  await userEvent.click(next())
  expect(screen.getByText('2/4')).toBeInTheDocument()
  expect(questionText()).not.toBe(first)
  await userEvent.click(screen.getByRole('button', { name: 'ย้อนกลับ' }))
  expect(questionText()).toBe(first)
  expect(answerBox()).toHaveValue('แรก')
})

test('asks four distinct questions, then a final step with an optional message', async () => {
  const onSubmit = vi.fn()
  renderWithLang(<Harness pool={make(15)} onSubmit={onSubmit} />)
  const seen: string[] = []
  for (let i = 0; i < 4; i++) {
    seen.push(questionText())
    await userEvent.type(answerBox(), `ตอบ ${i + 1}`)
    await userEvent.click(next())
  }
  expect(new Set(seen).size).toBe(4)
  expect(screen.getByText('อยากบอกอะไรเพิ่มไหม')).toBeInTheDocument()
  const placeholder = screen.getByLabelText('ชื่อที่จะให้ภูมิเห็น').getAttribute('placeholder')
  const send = screen.getByRole('button', { name: 'ส่ง' })
  expect(send).toBeEnabled()
  await userEvent.click(send)
  const payload = onSubmit.mock.calls[0][0] as DeepPayload
  expect(payload).toMatchObject({ mode: 'deep', name: placeholder, lang: 'th', hp: '', message: '' })
  expect(payload.answers.map((a) => a.text)).toEqual(seen)
  expect(payload.answers.map((a) => a.answer)).toEqual(['ตอบ 1', 'ตอบ 2', 'ตอบ 3', 'ตอบ 4'])
  expect(payload.answers.every((a) => /^q\d+$/.test(a.id))).toBe(true)
})

test('the final step can go back to the last question', async () => {
  renderWithLang(<Harness pool={make(15)} onSubmit={() => {}} />)
  await answerAll(4)
  await userEvent.click(screen.getByRole('button', { name: 'ย้อนกลับ' }))
  expect(screen.getByText('4/4')).toBeInTheDocument()
  expect(answerBox()).toHaveValue('ตอบ 4')
})

test('swap replaces the question once per step', async () => {
  renderWithLang(<Harness pool={make(15)} onSubmit={() => {}} />)
  const before = questionText()
  await userEvent.click(screen.getByRole('button', { name: /เปลี่ยนคำถาม/ }))
  expect(questionText()).not.toBe(before)
  expect(screen.queryByRole('button', { name: /เปลี่ยนคำถาม/ })).toBeNull()
  await userEvent.type(answerBox(), 'x')
  await userEvent.click(next())
  expect(screen.getByRole('button', { name: /เปลี่ยนคำถาม/ })).toBeInTheDocument()
})

test('swapping with an answer asks first; keeping it changes nothing', async () => {
  renderWithLang(<Harness pool={make(15)} onSubmit={() => {}} />)
  const before = questionText()
  await userEvent.type(answerBox(), 'คำตอบเดิม')
  await userEvent.click(screen.getByRole('button', { name: /เปลี่ยนคำถาม/ }))
  expect(screen.getByText('เปลี่ยนคำถามแล้วคำตอบข้อนี้จะหายไปนะ โอเคไหม?')).toBeInTheDocument()
  await userEvent.click(screen.getByRole('button', { name: 'ไม่ล่ะ' }))
  expect(questionText()).toBe(before)
  expect(answerBox()).toHaveValue('คำตอบเดิม')
  await userEvent.click(screen.getByRole('button', { name: /เปลี่ยนคำถาม/ }))
  await userEvent.click(screen.getByRole('button', { name: 'เปลี่ยนเลย' }))
  expect(questionText()).not.toBe(before)
  expect(answerBox()).toHaveValue('')
})

test('hides swap when no unused question remains', () => {
  renderWithLang(<Harness pool={make(4)} onSubmit={() => {}} />)
  expect(screen.queryByRole('button', { name: /เปลี่ยนคำถาม/ })).toBeNull()
})

test('with fewer than four questions it asks all of them', async () => {
  renderWithLang(<Harness pool={make(2)} onSubmit={() => {}} />)
  expect(screen.getByText('1/2')).toBeInTheDocument()
  await answerAll(2)
  expect(screen.getByText('อยากบอกอะไรเพิ่มไหม')).toBeInTheDocument()
})

test('in English it shows and submits the English question text', async () => {
  const onSubmit = vi.fn()
  renderWithLang(<Harness pool={make(15)} onSubmit={onSubmit} lang="en" />, 'en')
  expect(questionText()).toMatch(/^Question number \d+$/)
  for (let i = 0; i < 4; i++) {
    await userEvent.type(screen.getByLabelText('Your answer'), 'yes')
    await userEvent.click(screen.getByRole('button', { name: 'Next' }))
  }
  await userEvent.click(screen.getByRole('button', { name: 'Send' }))
  const payload = onSubmit.mock.calls[0][0] as DeepPayload
  expect(payload.lang).toBe('en')
  expect(payload.answers.every((a) => a.text.startsWith('Question number'))).toBe(true)
})

test('reports a submission that fails validation instead of silently doing nothing', async () => {
  const onSubmit = vi.fn()
  const onInvalid = vi.fn()
  const pool = [{ id: 'q01', th: 'ก'.repeat(301), en: 'x' }]
  function LongQuestion() {
    const [draft, setDraft] = useState<DeepDraft>(() => createDeepDraft(pool))
    const name = useNameState(defaults.names, 'th')
    return <DeepTalk pool={pool} draft={draft} onDraftChange={setDraft} name={name} onSubmit={onSubmit} onInvalid={onInvalid} />
  }
  renderWithLang(<LongQuestion />)
  await answerAll(1)
  await userEvent.click(screen.getByRole('button', { name: 'ส่ง' }))
  expect(onSubmit).not.toHaveBeenCalled()
  expect(onInvalid).toHaveBeenCalledTimes(1)
})
