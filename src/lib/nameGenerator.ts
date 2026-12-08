import type { Lang, NamePools } from '../content/types'
import { localize } from '../i18n/localize'
import { pickOne, type Rng } from './random'
import { clampText } from './textLength'
import { LIMITS } from './validation'

export function generateName(pools: NamePools, lang: Lang, rng: Rng = Math.random): string {
  const coin = rng()
  const nounPool =
    pools.animal.length === 0 ? pools.dessert : pools.dessert.length === 0 ? pools.animal : coin < 0.5 ? pools.animal : pools.dessert
  const adjective = localize(pickOne(pools.adjective, rng), lang)
  const nounWord = pickOne(nounPool, rng)
  const noun = localize(nounWord, lang)
  const base = lang === 'th' ? `${noun}${adjective}` : `${adjective} ${noun}`
  return clampText(nounWord.emoji ? `${base} ${nounWord.emoji}` : base, LIMITS.name)
}
