import type { Question } from '../content/types'
import { pickInitialQuestions, pickSwapQuestion } from '../lib/pickQuestions'
import type { Rng } from '../lib/random'

export interface DeepDraft {
  questions: Question[]
  answers: string[]
  swapped: boolean[]
  shownIds: string[]
  step: number
  message: string
  hp: string
}

export function createDeepDraft(pool: readonly Question[], shownIds: readonly string[] = [], rng?: Rng): DeepDraft {
  const questions = pickInitialQuestions(pool, shownIds, rng)
  return {
    questions,
    answers: questions.map(() => ''),
    swapped: questions.map(() => false),
    shownIds: [...shownIds, ...questions.map((q) => q.id).filter((id) => !shownIds.includes(id))],
    step: 0,
    message: '',
    hp: '',
  }
}

const currentIds = (draft: DeepDraft) => draft.questions.map((q) => q.id)

export function canSwap(draft: DeepDraft, step: number, pool: readonly Question[]): boolean {
  return !draft.swapped[step] && pool.some((q) => !currentIds(draft).includes(q.id))
}

export function swapQuestion(draft: DeepDraft, step: number, pool: readonly Question[], rng?: Rng): DeepDraft | null {
  if (draft.swapped[step]) return null
  const replacement = pickSwapQuestion(pool, currentIds(draft), draft.shownIds, rng)
  if (!replacement) return null
  const replaceAt = <T,>(items: T[], value: T) => items.map((item, i) => (i === step ? value : item))
  return {
    ...draft,
    questions: replaceAt(draft.questions, replacement),
    answers: replaceAt(draft.answers, ''),
    swapped: replaceAt(draft.swapped, true),
    shownIds: draft.shownIds.includes(replacement.id) ? draft.shownIds : [...draft.shownIds, replacement.id],
  }
}
