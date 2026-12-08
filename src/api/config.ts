import { defaults } from '../content/defaults'
import type { NamePools, NameWord, Prompt, Question, Settings, SiteConfig } from '../content/types'
import { textLength } from '../lib/textLength'
import { LIMITS } from '../lib/validation'

export const CONFIG_TIMEOUT_MS = 15000

interface FetchOptions {
  fetchImpl?: typeof fetch
  timeoutMs?: number
}

const isRecord = (value: unknown): value is Record<string, unknown> =>
  value !== null && typeof value === 'object' && !Array.isArray(value)

const str = (value: unknown) => (typeof value === 'string' ? value.trim() : '')

function readSettings(raw: unknown): Settings {
  const source = isRecord(raw) ? raw : {}
  const settings = { ...defaults.settings }
  for (const key of Object.keys(settings) as (keyof Settings)[]) {
    const value = str(source[key])
    if (value) settings[key] = value
  }
  return settings
}

const isServableQuestion = (q: Question) =>
  /^q\d+$/.test(q.id) && q.th !== '' && textLength(q.th) <= LIMITS.questionText && textLength(q.en) <= LIMITS.questionText

function readQuestions(raw: unknown): Question[] | null {
  if (!Array.isArray(raw)) return null
  return raw.filter(isRecord).map((q) => ({ id: str(q.id), th: str(q.th), en: str(q.en) })).filter(isServableQuestion)
}

function readPrompts(raw: unknown): Prompt[] | null {
  if (!Array.isArray(raw)) return null
  return raw.filter(isRecord).map((p) => ({ th: str(p.th), en: str(p.en) })).filter((p) => p.th)
}

function readWords(raw: unknown, withEmoji: boolean): NameWord[] {
  if (!Array.isArray(raw)) return []
  return raw
    .filter(isRecord)
    .map((w) => (withEmoji ? { th: str(w.th), en: str(w.en), emoji: str(w.emoji) } : { th: str(w.th), en: str(w.en) }))
    .filter((w) => w.th)
}

function readNames(raw: unknown): NamePools {
  if (!isRecord(raw)) return defaults.names
  const names = {
    adjective: readWords(raw.adjective, false),
    animal: readWords(raw.animal, true),
    dessert: readWords(raw.dessert, true),
  }
  const usable = names.adjective.length > 0 && names.animal.length + names.dessert.length > 0
  return usable ? names : defaults.names
}

export function normalizeConfig(raw: unknown): SiteConfig | null {
  if (!isRecord(raw) || raw.ok !== true) return null
  const questions = readQuestions(raw.questions)
  const prompts = readPrompts(raw.prompts)
  if (!questions || !prompts) return null
  return { settings: readSettings(raw.settings), questions, prompts, names: readNames(raw.names) }
}

export async function fetchConfig(url: string | undefined, { fetchImpl = fetch, timeoutMs = CONFIG_TIMEOUT_MS }: FetchOptions = {}): Promise<SiteConfig> {
  if (!url) return defaults
  const controller = new AbortController()
  const timer = setTimeout(() => controller.abort(), timeoutMs)
  try {
    const response = await fetchImpl(`${url}${url.includes('?') ? '&' : '?'}action=config`, { signal: controller.signal })
    if (!response.ok) return defaults
    return normalizeConfig(await response.json()) ?? defaults
  } catch {
    return defaults
  } finally {
    clearTimeout(timer)
  }
}
