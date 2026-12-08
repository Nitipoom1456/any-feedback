import { pickInitialQuestions, pickSwapQuestion } from './pickQuestions'
import type { Question } from '../content/types'

const make = (n: number): Question[] =>
  Array.from({ length: n }, (_, i) => ({ id: `q${String(i + 1).padStart(2, '0')}`, th: `ถาม ${i + 1}`, en: `Q ${i + 1}` }))

describe('pickInitialQuestions', () => {
  test('picks four distinct questions from a larger pool', () => {
    for (let run = 0; run < 200; run++) {
      const picked = pickInitialQuestions(make(15))
      expect(picked).toHaveLength(4)
      expect(new Set(picked.map((q) => q.id)).size).toBe(4)
    }
  })

  test('returns every question when fewer than four exist', () => {
    const pool = make(3)
    const picked = pickInitialQuestions(pool)
    expect(picked.map((q) => q.id).sort()).toEqual(['q01', 'q02', 'q03'])
  })

  test('returns an empty list for an empty pool', () => {
    expect(pickInitialQuestions([])).toEqual([])
  })

  test('varies which questions are picked', () => {
    const seen = new Set<string>()
    for (let run = 0; run < 200; run++) pickInitialQuestions(make(15)).forEach((q) => seen.add(q.id))
    expect(seen.size).toBe(15)
  })

  test('prefers questions not yet shown, topping up with shown ones', () => {
    const pool = make(6)
    for (let run = 0; run < 100; run++) {
      const picked = pickInitialQuestions(pool, ['q01', 'q02', 'q03']).map((q) => q.id)
      expect(picked).toHaveLength(4)
      expect(picked).toEqual(expect.arrayContaining(['q04', 'q05', 'q06']))
    }
  })

  test('does not mutate the input pool', () => {
    const pool = make(6)
    const copy = pool.map((q) => q.id)
    pickInitialQuestions(pool)
    expect(pool.map((q) => q.id)).toEqual(copy)
  })
})

describe('pickSwapQuestion', () => {
  test('never returns a question already in the current set', () => {
    const pool = make(6)
    for (let run = 0; run < 200; run++) {
      const swap = pickSwapQuestion(pool, ['q01', 'q02', 'q03', 'q04'], ['q01', 'q02', 'q03', 'q04'])
      expect(['q05', 'q06']).toContain(swap?.id)
    }
  })

  test('prefers questions not yet shown this session', () => {
    const pool = make(6)
    for (let run = 0; run < 200; run++) {
      const swap = pickSwapQuestion(pool, ['q01', 'q02', 'q03', 'q04'], ['q01', 'q02', 'q03', 'q04', 'q05'])
      expect(swap?.id).toBe('q06')
    }
  })

  test('falls back to an already shown question that is not in the current set', () => {
    const pool = make(5)
    const swap = pickSwapQuestion(pool, ['q01', 'q02', 'q03', 'q04'], ['q01', 'q02', 'q03', 'q04', 'q05'])
    expect(swap?.id).toBe('q05')
  })

  test('returns null when every question is already in the current set', () => {
    expect(pickSwapQuestion(make(4), ['q01', 'q02', 'q03', 'q04'], [])).toBeNull()
    expect(pickSwapQuestion(make(3), ['q01', 'q02', 'q03'], [])).toBeNull()
  })
})
