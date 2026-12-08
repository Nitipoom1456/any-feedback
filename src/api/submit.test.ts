import { submitFeedback } from './submit'

const payload = { mode: 'quick' as const, name: 'นากใจดี 🦦', message: 'hi', lang: 'th' as const, hp: '' }

describe('submitFeedback', () => {
  test('posts the JSON as text/plain so the browser skips the CORS preflight', async () => {
    const fetchImpl = vi.fn(async () => new Response('{"ok":true}'))
    expect(await submitFeedback('https://x/exec', payload, { fetchImpl })).toEqual({ ok: true })
    const [url, init] = fetchImpl.mock.calls[0] as unknown as [string, RequestInit]
    expect(url).toBe('https://x/exec')
    expect(init.method).toBe('POST')
    expect(init.headers).toEqual({ 'Content-Type': 'text/plain;charset=utf-8' })
    expect(JSON.parse(init.body as string)).toEqual(payload)
  })

  test('passes through the server error code', async () => {
    const fetchImpl = vi.fn(async () => new Response('{"ok":false,"error":"rate_limited"}'))
    expect(await submitFeedback('https://x/exec', payload, { fetchImpl })).toEqual({ ok: false, error: 'rate_limited' })
  })

  test('reports server for network failures, bad JSON or a missing endpoint', async () => {
    const broken = vi.fn(async () => {
      throw new TypeError('offline')
    })
    expect(await submitFeedback('https://x/exec', payload, { fetchImpl: broken })).toEqual({ ok: false, error: 'server' })
    const html = vi.fn(async () => new Response('<html>'))
    expect(await submitFeedback('https://x/exec', payload, { fetchImpl: html })).toEqual({ ok: false, error: 'server' })
    const unknown = vi.fn(async () => new Response('{"ok":false,"error":"weird"}'))
    expect(await submitFeedback('https://x/exec', payload, { fetchImpl: unknown })).toEqual({ ok: false, error: 'server' })
    expect(await submitFeedback(undefined, payload, { fetchImpl: broken })).toEqual({ ok: false, error: 'server' })
  })
})
