import { pickNextIndex } from './random'

describe('pickNextIndex', () => {
  test('never returns the previous index when there is a choice', () => {
    let previous = 0
    for (let i = 0; i < 1000; i++) {
      const next = pickNextIndex(3, previous)
      expect(next).not.toBe(previous)
      expect(next).toBeGreaterThanOrEqual(0)
      expect(next).toBeLessThan(3)
      previous = next
    }
  })

  test('reaches every other index', () => {
    const seen = new Set<number>()
    for (let i = 0; i < 300; i++) seen.add(pickNextIndex(4, 1))
    expect([...seen].sort()).toEqual([0, 2, 3])
  })

  test('returns 0 for a single item and any index when there is no previous', () => {
    expect(pickNextIndex(1, 0)).toBe(0)
    expect(pickNextIndex(5, null, () => 0.99)).toBe(4)
  })
})
