import { act, render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import App from './App'
import { defaults } from './content/defaults'
import { CONFIG_GRACE_MS } from './hooks/useSiteConfig'

const sheet = {
  ok: true,
  settings: { ...defaults.settings, greeting_th: 'ทักทายจาก Sheet', greeting_en: 'Hello from the Sheet' },
  questions: defaults.questions,
  prompts: [{ th: 'ประโยคใหม่จาก Sheet', en: 'A new line from the Sheet' }],
  names: defaults.names,
}

let respond: (body: unknown) => void

beforeEach(() => {
  vi.stubGlobal(
    'fetch',
    vi.fn(() => new Promise<Response>((resolve) => (respond = (body) => resolve(new Response(JSON.stringify(body)))))),
  )
})

afterEach(() => {
  vi.useRealTimers()
  vi.unstubAllGlobals()
})

function renderPastLoading(url: string) {
  vi.useFakeTimers()
  render(<App configUrl={url} />)
  act(() => vi.advanceTimersByTime(CONFIG_GRACE_MS))
  vi.useRealTimers()
}

test('shows a loading screen while the Sheet is answering, then the Sheet content when it answers in time', async () => {
  render(<App configUrl="https://fast-1.example/exec" />)
  expect(screen.getByRole('status')).toHaveTextContent('ให้เวลาคิด 2 วิ')
  expect(screen.getByTestId('mascot-glasses')).toBeInTheDocument()
  expect(screen.queryByRole('heading', { name: 'Anytime Feedback' })).toBeNull()
  await act(async () => respond(sheet))
  expect(screen.getByText('ทักทายจาก Sheet')).toBeInTheDocument()
  expect(screen.queryByRole('status')).toBeNull()
  expect(screen.getByTestId('mascot-glasses')).toBeInTheDocument()
})

test('shows the bundled defaults when the Sheet has not answered within the grace period', () => {
  renderPastLoading('https://slow-1.example/exec')
  expect(screen.getByRole('heading', { name: 'Anytime Feedback' })).toBeInTheDocument()
  expect(screen.getByText(defaults.settings.greeting_th)).toBeInTheDocument()
  expect(screen.queryByRole('status')).toBeNull()
})

test('swaps in the Sheet content when it arrives without losing a draft', async () => {
  const user = userEvent.setup()
  renderPastLoading('https://slow-2.example/exec')
  await user.type(screen.getByLabelText('ชื่อที่จะให้ภูมิเห็น'), 'Mint')
  await user.type(screen.getByLabelText('ข้อความถึงภูมิ'), 'กำลังพิมพ์อยู่')
  await act(async () => respond(sheet))
  expect(await screen.findByText('ทักทายจาก Sheet')).toBeInTheDocument()
  expect(screen.getByRole('button', { name: /ประโยคใหม่จาก Sheet/ })).toBeInTheDocument()
  expect(screen.getByLabelText('ข้อความถึงภูมิ')).toHaveValue('กำลังพิมพ์อยู่')
  expect(screen.getByLabelText('ชื่อที่จะให้ภูมิเห็น')).toHaveValue('Mint')
})

test('keeps Deep talk questions and answers already in progress when the Sheet arrives', async () => {
  const user = userEvent.setup()
  renderPastLoading('https://slow-3.example/exec')
  await user.click(screen.getByRole('radio', { name: 'Deep talk 💭' }))
  const question = screen.getByRole('heading', { level: 2 }).textContent
  await user.type(screen.getByLabelText('คำตอบของคุณ'), 'ตอบไปแล้ว')
  await act(async () => respond(sheet))
  expect(await screen.findByText('ทักทายจาก Sheet')).toBeInTheDocument()
  expect(screen.getByRole('heading', { level: 2 })).toHaveTextContent(question!)
  expect(screen.getByLabelText('คำตอบของคุณ')).toHaveValue('ตอบไปแล้ว')
})
