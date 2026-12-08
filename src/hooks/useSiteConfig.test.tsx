import { render, screen } from '@testing-library/react'
import { StrictMode } from 'react'
import { useSiteConfig } from './useSiteConfig'

const served = {
  ok: true,
  settings: { site_title: 'From Sheet', greeting_th: 'ก', greeting_en: 'g', thanks_th: 'ข', thanks_en: 't' },
  questions: [],
  prompts: [{ th: 'ใหม่', en: 'new' }],
  names: { adjective: [{ th: 'ใจดี', en: 'Kind' }], animal: [{ th: 'นาก', en: 'Otter', emoji: '🦦' }], dessert: [] },
}

function Probe({ url }: { url: string }) {
  const config = useSiteConfig(url)
  return <p>{config.settings.site_title}</p>
}

afterEach(() => vi.unstubAllGlobals())

test('shows the bundled defaults right away, then the Sheet content once it arrives', async () => {
  let respond!: (response: Response) => void
  vi.stubGlobal('fetch', vi.fn(() => new Promise<Response>((resolve) => (respond = resolve))))
  render(<Probe url="https://late.example/exec" />)
  expect(screen.getByText('Anytime Feedback')).toBeInTheDocument()
  respond(new Response(JSON.stringify(served)))
  expect(await screen.findByText('From Sheet')).toBeInTheDocument()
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
