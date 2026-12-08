import { act, render, screen } from '@testing-library/react'
import { StrictMode } from 'react'
import { CONFIG_GRACE_MS, useSiteConfig } from './useSiteConfig'

const served = {
  ok: true,
  settings: { site_title: 'From Sheet', greeting_th: 'ก', greeting_en: 'g', thanks_th: 'ข', thanks_en: 't' },
  questions: [],
  prompts: [{ th: 'ใหม่', en: 'new' }],
  names: { adjective: [{ th: 'ใจดี', en: 'Kind' }], animal: [{ th: 'นาก', en: 'Otter', emoji: '🦦' }], dessert: [] },
}

function Probe({ url }: { url?: string }) {
  const { config, ready } = useSiteConfig(url)
  return <p>{ready ? config.settings.site_title : 'loading'}</p>
}

let respond: (response: Response) => void

function stubSlowFetch() {
  const spy = vi.fn(() => new Promise<Response>((resolve) => (respond = resolve)))
  vi.stubGlobal('fetch', spy)
  return spy
}

afterEach(() => {
  vi.useRealTimers()
  vi.unstubAllGlobals()
})

test('waits up to two seconds for the Sheet', () => {
  expect(CONFIG_GRACE_MS).toBe(2000)
})

test('is ready right away when there is no Apps Script URL', () => {
  render(<Probe />)
  expect(screen.getByText('Anytime Feedback')).toBeInTheDocument()
})

test('stays loading until the Sheet answers, then is ready with the Sheet content', async () => {
  stubSlowFetch()
  render(<Probe url="https://fast.example/exec" />)
  expect(screen.getByText('loading')).toBeInTheDocument()
  await act(async () => respond(new Response(JSON.stringify(served))))
  expect(screen.getByText('From Sheet')).toBeInTheDocument()
})

test('falls back to the bundled defaults after the grace period and still swaps in the Sheet content later', async () => {
  vi.useFakeTimers()
  stubSlowFetch()
  render(<Probe url="https://late.example/exec" />)
  act(() => vi.advanceTimersByTime(CONFIG_GRACE_MS - 1))
  expect(screen.getByText('loading')).toBeInTheDocument()
  act(() => vi.advanceTimersByTime(1))
  expect(screen.getByText('Anytime Feedback')).toBeInTheDocument()
  await act(async () => respond(new Response(JSON.stringify(served))))
  expect(screen.getByText('From Sheet')).toBeInTheDocument()
})

test('loads config with a single request even when StrictMode runs the effect twice', async () => {
  const fetchSpy = vi.fn(async () => new Response(JSON.stringify(served)))
  vi.stubGlobal('fetch', fetchSpy)
  render(
    <StrictMode>
      <Probe url="https://strict.example/exec" />
    </StrictMode>,
  )
  expect(await screen.findByText('From Sheet')).toBeInTheDocument()
  expect(fetchSpy).toHaveBeenCalledTimes(1)
})
