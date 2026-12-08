import type { Question } from '../content/types'
import { pickOne, shuffle, type Rng } from './random'

export const DEEP_QUESTION_COUNT = 4

export function pickInitialQuestions(questions: readonly Question[], shownIds: readonly string[] = [], rng: Rng = Math.random): Question[] {
  const fresh = questions.filter((q) => !shownIds.includes(q.id))
  const shown = questions.filter((q) => shownIds.includes(q.id))
  return [...shuffle(fresh, rng), ...shuffle(shown, rng)].slice(0, DEEP_QUESTION_COUNT)
}

export function pickSwapQuestion(
  questions: readonly Question[],
  currentIds: readonly string[],
  shownIds: readonly string[],
  rng: Rng = Math.random,
): Question | null {
  const available = questions.filter((q) => !currentIds.includes(q.id))
  if (available.length === 0) return null
  const fresh = available.filter((q) => !shownIds.includes(q.id))
  return pickOne(fresh.length > 0 ? fresh : available, rng)
}
