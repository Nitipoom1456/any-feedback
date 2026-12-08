import { useCallback, useState } from 'react'
import type { Lang, NamePools } from '../content/types'
import { generateName } from '../lib/nameGenerator'

export interface NameState {
  value: string
  placeholder: string
  setValue: (value: string) => void
  reroll: () => void
  reset: () => void
  resolved: () => string
}

function freshName(pools: NamePools, lang: Lang, previous: string): string {
  let name = generateName(pools, lang)
  for (let attempt = 0; attempt < 20 && name === previous; attempt++) name = generateName(pools, lang)
  return name
}

export function useNameState(pools: NamePools, lang: Lang): NameState {
  const [value, setValue] = useState('')
  const [placeholder, setPlaceholder] = useState(() => generateName(pools, lang))
  const [currentLang, setCurrentLang] = useState(lang)

  if (lang !== currentLang) {
    setCurrentLang(lang)
    setPlaceholder(generateName(pools, lang))
  }

  const reroll = useCallback(() => setPlaceholder((previous) => freshName(pools, lang, previous)), [pools, lang])
  const reset = useCallback(() => {
    setValue('')
    setPlaceholder((previous) => freshName(pools, lang, previous))
  }, [pools, lang])
  const resolved = useCallback(() => value.trim() || placeholder, [value, placeholder])

  return { value, placeholder, setValue, reroll, reset, resolved }
}
