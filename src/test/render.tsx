import { render } from '@testing-library/react'
import type { ReactElement } from 'react'
import type { Lang } from '../content/types'
import { I18nProvider } from '../i18n/I18nContext'

export function renderWithLang(ui: ReactElement, lang: Lang = 'th') {
  const result = render(<I18nProvider lang={lang}>{ui}</I18nProvider>)
  return {
    ...result,
    rerenderWithLang: (next: ReactElement, nextLang: Lang = lang) => result.rerender(<I18nProvider lang={nextLang}>{next}</I18nProvider>),
  }
}

export function mockReducedMotion(reduce: boolean) {
  window.matchMedia = ((query: string) => ({
    matches: reduce && query.includes('prefers-reduced-motion'),
    media: query,
    onchange: null,
    addEventListener: () => {},
    removeEventListener: () => {},
    addListener: () => {},
    removeListener: () => {},
    dispatchEvent: () => false,
  })) as typeof window.matchMedia
}
