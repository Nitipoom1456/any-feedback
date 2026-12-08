import { act, screen } from '@testing-library/react'
import { render } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import type { Payload, SubmitResult } from './api/submit'
import App from './App'
import { defaults } from './content/defaults'
import { mockReducedMotion } from './test/render'

function deferred() {
  let resolve!: (value: SubmitResult) => void
  const promise = new Promise<SubmitResult>((r) => (resolve = r))
  return { promise, resolve }
}

const skip = () => screen.getByRole('button', { name: 'แตะตรงไหนก็ได้เพื่อข้าม' })
const thanks = () => screen.queryByText(defaults.settings.thanks_th)

async function setup(submit: (p: Payload) => Promise<SubmitResult>) {
  const user = userEvent.setup()
  render(<App submit={submit} />)
  await screen.findByRole('heading', { name: 'Anytime Feedback' })
  return user
}

async function sendQuick(user: ReturnType<typeof userEvent.setup>, text = 'ขอบคุณนะ') {
  await user.type(screen.getByLabelText('ข้อความถึงภูมิ'), text)
  await user.click(screen.getByRole('button', { name: 'ส่ง' }))
}

beforeEach(() => mockReducedMotion(false))

test('starts the POST and the animation together, and thanks only after both finish', async () => {
  const pending = deferred()
  const submit = vi.fn(() => pending.promise)
  const user = await setup(submit)
  await sendQuick(user)
  expect(submit).toHaveBeenCalledWith(expect.objectContaining({ mode: 'quick', message: 'ขอบคุณนะ', lang: 'th' }))
  expect(skip()).toBeInTheDocument()
  await act(async () => pending.resolve({ ok: true }))
  expect(thanks()).toBeNull()
  await user.click(skip())
  expect(thanks()).toBeInTheDocument()
})

test('waits for the server when the animation ends first', async () => {
  const pending = deferred()
  const user = await setup(() => pending.promise)
  await sendQuick(user)
  await user.click(skip())
  expect(thanks()).toBeNull()
  expect(screen.getByText('กำลังส่ง…')).toBeInTheDocument()
  await act(async () => pending.resolve({ ok: true }))
  expect(thanks()).toBeInTheDocument()
})

test('a rate-limited send returns to the form with input intact and a gentle toast', async () => {
  const pending = deferred()
  const user = await setup(() => pending.promise)
  await user.type(screen.getByLabelText('ชื่อที่จะให้ภูมิเห็น'), 'Mint')
  await sendQuick(user, 'ข้อความสำคัญ')
  await act(async () => pending.resolve({ ok: false, error: 'rate_limited' }))
  expect(screen.queryByRole('button', { name: 'แตะตรงไหนก็ได้เพื่อข้าม' })).toBeNull()
  expect(screen.getByRole('alert')).toHaveTextContent('ส่งถี่ไปนิด ลองใหม่อีกสักครู่นะ')
  expect(screen.getByLabelText('ข้อความถึงภูมิ')).toHaveValue('ข้อความสำคัญ')
  expect(screen.getByLabelText('ชื่อที่จะให้ภูมิเห็น')).toHaveValue('Mint')
  expect(screen.getByRole('button', { name: 'ส่ง' })).toBeEnabled()
})

test('any other failure shows the generic toast', async () => {
  const user = await setup(async () => ({ ok: false, error: 'server' }))
  await sendQuick(user)
  expect(await screen.findByRole('alert')).toHaveTextContent('ส่งไม่สำเร็จ ลองใหม่อีกครั้งนะ')
  expect(screen.getByLabelText('ข้อความถึงภูมิ')).toHaveValue('ขอบคุณนะ')
})

test('after success Send is disabled with a 30 second countdown', async () => {
  const user = await setup(async () => ({ ok: true }))
  await sendQuick(user)
  await user.click(skip())
  await user.click(screen.getByRole('button', { name: 'ส่งอีกฉบับ' }))
  expect(screen.getByLabelText('ข้อความถึงภูมิ')).toHaveValue('')
  await user.type(screen.getByLabelText('ข้อความถึงภูมิ'), 'อีกรอบ')
  expect(screen.getByRole('button', { name: /ส่งได้อีกใน \d+ วิ/ })).toBeDisabled()
})

test('thank-you from Quick offers Deep talk and a fresh name for another send', async () => {
  const user = await setup(async () => ({ ok: true }))
  const placeholder = screen.getByLabelText('ชื่อที่จะให้ภูมิเห็น').getAttribute('placeholder')
  await sendQuick(user)
  await user.click(skip())
  expect(screen.getByRole('img', { name: 'น้องบล็อบ มาสคอตของภูมิ' })).toBeInTheDocument()
  await user.click(screen.getByRole('button', { name: 'ลอง Deep talk ไหม?' }))
  expect(screen.getByRole('radio', { name: 'Deep talk 💭' })).toBeChecked()
  expect(screen.getByText('1/4')).toBeInTheDocument()
  await user.click(screen.getByRole('radio', { name: 'Quick ⚡' }))
  expect(screen.getByLabelText('ชื่อที่จะให้ภูมิเห็น').getAttribute('placeholder')).not.toBe(placeholder)
})

test('thank-you from Deep talk has no Deep talk offer and Send another brings new questions', async () => {
  const user = await setup(async () => ({ ok: true }))
  await user.click(screen.getByRole('radio', { name: 'Deep talk 💭' }))
  const asked: string[] = []
  for (let i = 0; i < 4; i++) {
    asked.push(screen.getByRole('heading', { level: 2 }).textContent!)
    await user.type(screen.getByLabelText('คำตอบของคุณ'), 'ตอบ')
    await user.click(screen.getByRole('button', { name: 'ถัดไป' }))
  }
  await user.click(screen.getByRole('button', { name: 'ส่ง' }))
  await user.click(skip())
  expect(thanks()).toBeInTheDocument()
  expect(screen.queryByRole('button', { name: 'ลอง Deep talk ไหม?' })).toBeNull()
  await user.click(screen.getByRole('button', { name: 'ส่งอีกฉบับ' }))
  expect(screen.getByText('1/4')).toBeInTheDocument()
  expect(screen.getByLabelText('คำตอบของคุณ')).toHaveValue('')
  expect(asked).not.toContain(screen.getByRole('heading', { level: 2 }).textContent)
})

test('the thank-you screen follows the language', async () => {
  const user = await setup(async () => ({ ok: true }))
  await sendQuick(user)
  await user.click(skip())
  await user.click(screen.getByRole('button', { name: /EN/ }))
  expect(screen.getByText(defaults.settings.thanks_en)).toBeInTheDocument()
  expect(screen.getByRole('button', { name: 'Send another' })).toBeInTheDocument()
})
