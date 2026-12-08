import type { Lang } from '../content/types'

export const SUBMIT_TIMEOUT_MS = 30000

export interface QuickPayload {
  mode: 'quick'
  name: string
  message: string
  lang: Lang
  hp: string
}

export interface DeepAnswer {
  id: string
  text: string
  answer: string
}

export interface DeepPayload {
  mode: 'deep'
  name: string
  lang: Lang
  hp: string
  answers: DeepAnswer[]
  message: string
}

export type Payload = QuickPayload | DeepPayload

export type SubmitError = 'invalid' | 'rate_limited' | 'server'

export type SubmitResult = { ok: true } | { ok: false; error: SubmitError }

const KNOWN_ERRORS: SubmitError[] = ['invalid', 'rate_limited']

interface SubmitOptions {
  fetchImpl?: typeof fetch
  timeoutMs?: number
}

export async function submitFeedback(
  url: string | undefined,
  payload: Payload,
  { fetchImpl = fetch, timeoutMs = SUBMIT_TIMEOUT_MS }: SubmitOptions = {},
): Promise<SubmitResult> {
  if (!url) return { ok: false, error: 'server' }
  const controller = new AbortController()
  const timer = setTimeout(() => controller.abort(), timeoutMs)
  try {
    const response = await fetchImpl(url, {
      method: 'POST',
      headers: { 'Content-Type': 'text/plain;charset=utf-8' },
      body: JSON.stringify(payload),
      signal: controller.signal,
    })
    const result = await response.json()
    if (result?.ok === true) return { ok: true }
    return { ok: false, error: KNOWN_ERRORS.includes(result?.error) ? result.error : 'server' }
  } catch {
    return { ok: false, error: 'server' }
  } finally {
    clearTimeout(timer)
  }
}
