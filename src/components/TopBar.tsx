import type { Lang } from '../content/types'
import { LangToggle } from './LangToggle'

export function TopBar({ title, onLangChange }: { title: string; onLangChange: (lang: Lang) => void }) {
  return (
    <header className="flex items-center justify-between gap-3">
      <h1 className="font-heading text-xl font-semibold text-ink">{title}</h1>
      <LangToggle onChange={onLangChange} />
    </header>
  )
}
