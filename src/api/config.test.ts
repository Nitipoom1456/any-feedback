import { fetchConfig } from './config'
import { defaults } from '../content/defaults'

const served = {
  ok: true,
  settings: { site_title: 'My Title', greeting_th: 'หวัดดี', greeting_en: 'Hey', thanks_th: 'ขอบใจ', thanks_en: 'Thanks' },
  questions: [{ id: 'q01', th: 'ถาม', en: 'Ask' }],
  prompts: [{ th: 'พูด', en: 'Say' }],
  names: {
    adjective: [{ th: 'ใจดี', en: 'Kind' }],
    animal: [{ th: 'นาก', en: 'Otter', emoji: '🦦' }],
    dessert: [{ th: 'โดนัท', en: 'Donut', emoji: '🍩' }],
  },
}

const respond = (body: unknown, status = 200) =>
  vi.fn(async () => new Response(typeof body === 'string' ? body : JSON.stringify(body), { status }))

afterEach(() => {
  vi.useRealTimers()
})

describe('fetchConfig', () => {
  test('requests ?action=config and returns the served content', async () => {
    const fetchImpl = respond(served)
    const config = await fetchConfig('https://script.example/exec', { fetchImpl })
    expect(fetchImpl).toHaveBeenCalledWith('https://script.example/exec?action=config', expect.objectContaining({ signal: expect.any(AbortSignal) }))
    const { ok, ...rest } = served
    expect(ok).toBe(true)
    expect(config).toEqual(rest)
  })

  test('uses defaults when no endpoint is configured', async () => {
    const fetchImpl = vi.fn()
    expect(await fetchConfig(undefined, { fetchImpl })).toBe(defaults)
    expect(fetchImpl).not.toHaveBeenCalled()
  })

  test('uses defaults when the request fails', async () => {
    const fetchImpl = vi.fn(async () => {
      throw new TypeError('network')
    })
    expect(await fetchConfig('https://x/exec', { fetchImpl })).toBe(defaults)
  })

  test('uses defaults on an HTTP error, bad JSON or ok:false', async () => {
    expect(await fetchConfig('https://x/exec', { fetchImpl: respond(served, 500) })).toBe(defaults)
    expect(await fetchConfig('https://x/exec', { fetchImpl: respond('<html>') })).toBe(defaults)
    expect(await fetchConfig('https://x/exec', { fetchImpl: respond({ ok: false, error: 'server' }) })).toBe(defaults)
    expect(await fetchConfig('https://x/exec', { fetchImpl: respond({ ok: true, questions: 'nope' }) })).toBe(defaults)
  })

  test('waits up to 15 seconds for a slow Sheet before giving up', async () => {
    vi.useFakeTimers()
    const fetchImpl = vi.fn(
      (_url: string | URL | Request, init?: RequestInit) =>
        new Promise<Response>((_, reject) => init!.signal!.addEventListener('abort', () => reject(new DOMException('aborted', 'AbortError')))),
    )
    const pending = fetchConfig('https://x/exec', { fetchImpl })
    await vi.advanceTimersByTimeAsync(14999)
    let settled = false
    pending.then(() => (settled = true))
    await Promise.resolve()
    expect(settled).toBe(false)
    await vi.advanceTimersByTimeAsync(1)
    expect(await pending).toBe(defaults)
  })

  test('fills blank settings from defaults', async () => {
    const config = await fetchConfig('https://x/exec', { fetchImpl: respond({ ...served, settings: { ...served.settings, greeting_en: '' } }) })
    expect(config.settings.greeting_en).toBe(defaults.settings.greeting_en)
    expect(config.settings.site_title).toBe('My Title')
  })

  test('falls back to default names when the served pools cannot make a name', async () => {
    const config = await fetchConfig('https://x/exec', {
      fetchImpl: respond({ ...served, names: { adjective: [], animal: [], dessert: [] } }),
    })
    expect(config.names).toBe(defaults.names)
  })

  test('drops questions that could never pass validation', async () => {
    const questions = [
      { id: 'q01', th: 'ถาม', en: 'Ask' },
      { id: 'Q02', th: 'ถาม', en: 'Ask' },
      { id: 'q03', th: 'ก'.repeat(301), en: 'Ask' },
      { id: 'q04', th: 'ถาม', en: 'e'.repeat(301) },
    ]
    const config = await fetchConfig('https://x/exec', { fetchImpl: respond({ ...served, questions }) })
    expect(config.questions.map((q) => q.id)).toEqual(['q01'])
  })

  test('keeps an empty question list so Deep talk can be disabled', async () => {
    const config = await fetchConfig('https://x/exec', { fetchImpl: respond({ ...served, questions: [] }) })
    expect(config.questions).toEqual([])
  })
})
