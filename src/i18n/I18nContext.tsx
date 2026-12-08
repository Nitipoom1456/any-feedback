import { createContext, useContext, useMemo, type ReactNode } from 'react'
import type { Lang } from '../content/types'
import { en } from './en'
import { localize } from './localize'
import { th, type MessageKey } from './th'

const dictionaries = { th, en }

export interface I18n {
  lang: Lang
  t: (key: MessageKey, vars?: Record<string, string | number>) => string
  pick: (entry: { th: string; en: string }) => string
}

function createI18n(lang: Lang): I18n {
  const dictionary = dictionaries[lang]
  return {
    lang,
    t: (key, vars) => dictionary[key].replace(/\{(\w+)\}/g, (match, name: string) => (vars && name in vars ? String(vars[name]) : match)),
    pick: (entry) => localize(entry, lang),
  }
}

const I18nContext = createContext<I18n>(createI18n('th'))

export function I18nProvider({ lang, children }: { lang: Lang; children: ReactNode }) {
  const value = useMemo(() => createI18n(lang), [lang])
  return <I18nContext.Provider value={value}>{children}</I18nContext.Provider>
}

export function useI18n() {
  return useContext(I18nContext)
}
