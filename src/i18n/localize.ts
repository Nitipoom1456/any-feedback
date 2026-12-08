import type { Lang } from '../content/types'

export function localize(entry: { th: string; en: string }, lang: Lang): string {
  return lang === 'en' && entry.en.trim() ? entry.en : entry.th
}
