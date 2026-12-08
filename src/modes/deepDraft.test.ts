import type { Question } from '../content/types'
import { canSwap, createDeepDraft, swapQuestion } from './deepDraft'

const make = (n: number): Question[] =>
  Array.from({ length: n }, (_, i) => ({ id: `q${String(i + 1).padStart(2, '0')}`, th: `ถาม ${i + 1}`, en: `Q ${i + 1}` }))

describe('createDeepDraft', () => {
  test('starts on step one with four distinct questions and empty answers', () => {
    const draft = createDeepDraft(make(15))
    expect(draft.step).toBe(0)
    expect(new Set(draft.questions.map((q) => q.id)).size).toBe(4)
    expect(draft.answers).toEqual(['', '', '', ''])
    expect(draft.swapped).toEqual([false, false, false, false])
    expect(draft.message).toBe('')
    expect(draft.hp).toBe('')
  })

  test('remembers the shown questions, adding to those shown earlier', () => {
    const draft = createDeepDraft(make(15), ['q99'])
    expect(draft.shownIds).toEqual(['q99', ...draft.questions.map((q) => q.id)])
  })

  test('uses every question when fewer than four exist', () => {
    const draft = createDeepDraft(make(2))
    expect(draft.questions).toHaveLength(2)
    expect(draft.answers).toEqual(['', ''])
  })
})

describe('swapQuestion', () => {
  test('replaces only that step with a question outside the set and clears its answer', () => {
    const pool = make(15)
    const draft = { ...createDeepDraft(pool), answers: ['a', 'b', 'c', 'd'] }
    const next = swapQuestion(draft, 1, pool)!
    expect(next.questions[0]).toBe(draft.questions[0])
    expect(next.questions[2]).toBe(draft.questions[2])
    expect(draft.questions.map((q) => q.id)).not.toContain(next.questions[1].id)
    expect(next.answers).toEqual(['a', '', 'c', 'd'])
    expect(next.swapped).toEqual([false, true, false, false])
    expect(next.shownIds).toContain(next.questions[1].id)
  })

  test('works only once per step', () => {
    const pool = make(15)
    const once = swapQuestion(createDeepDraft(pool), 0, pool)!
    expect(canSwap(once, 0, pool)).toBe(false)
    expect(swapQuestion(once, 0, pool)).toBeNull()
    expect(canSwap(once, 1, pool)).toBe(true)
  })

  test('prefers questions not yet shown this session', () => {
    const pool = make(6)
    for (let run = 0; run < 50; run++) {
      const draft = createDeepDraft(pool)
      const unseen = pool.filter((q) => !draft.questions.includes(q)).map((q) => q.id)
      const seenOne = { ...draft, shownIds: [...draft.shownIds, unseen[0]] }
      expect(swapQuestion(seenOne, 0, pool)!.questions[0].id).toBe(unseen[1])
    }
  })

  test('is unavailable when no unused question remains', () => {
    const pool = make(4)
    const draft = createDeepDraft(pool)
    expect(canSwap(draft, 0, pool)).toBe(false)
    expect(swapQuestion(draft, 0, pool)).toBeNull()
  })
})
