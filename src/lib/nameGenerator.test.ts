import { generateName } from './nameGenerator'
import type { NamePools } from '../content/types'

const pools: NamePools = {
  adjective: [{ th: 'ใจดี', en: 'Kind' }, { th: 'ขี้เซา', en: 'Sleepy' }],
  animal: [{ th: 'นาก', en: 'Otter', emoji: '🦦' }],
  dessert: [{ th: 'โดนัท', en: 'Donut', emoji: '🍩' }],
}

function sequence(...values: number[]) {
  let i = 0
  return () => values[i++ % values.length]
}

describe('generateName', () => {
  test('Thai format is noun + adjective, a space, then the emoji', () => {
    expect(generateName(pools, 'th', sequence(0, 0.1, 0))).toBe('นากใจดี 🦦')
  })

  test('English format is adjective, noun and emoji separated by spaces', () => {
    expect(generateName(pools, 'en', sequence(0, 0.1, 0))).toBe('Kind Otter 🦦')
  })

  test('picks a dessert noun when the coin flip lands on the upper half', () => {
    expect(generateName(pools, 'th', sequence(0.9, 0.9, 0))).toBe('โดนัทขี้เซา 🍩')
    expect(generateName(pools, 'en', sequence(0.9, 0.9, 0))).toBe('Sleepy Donut 🍩')
  })

  test('chooses animal and dessert nouns roughly half the time each', () => {
    let desserts = 0
    for (let i = 0; i < 2000; i++) if (generateName(pools, 'en').includes('Donut')) desserts++
    expect(desserts).toBeGreaterThan(850)
    expect(desserts).toBeLessThan(1150)
  })

  test('falls back to Thai words when the English word is missing', () => {
    const partial: NamePools = {
      adjective: [{ th: 'ใจดี', en: '' }],
      animal: [{ th: 'นาก', en: '', emoji: '🦦' }],
      dessert: [{ th: 'นาก', en: '', emoji: '🦦' }],
    }
    expect(generateName(partial, 'en', sequence(0))).toBe('ใจดี นาก 🦦')
  })

  test('omits the trailing space when a noun has no emoji', () => {
    const plain: NamePools = { ...pools, animal: [{ th: 'นาก', en: 'Otter' }] }
    expect(generateName(plain, 'en', sequence(0, 0, 0))).toBe('Kind Otter')
  })

  test('never produces a name longer than 40 characters', () => {
    const long: NamePools = {
      adjective: [{ th: 'ก'.repeat(30), en: 'A'.repeat(30) }],
      animal: [{ th: 'ข'.repeat(30), en: 'B'.repeat(30), emoji: '🦦' }],
      dessert: [],
    }
    expect([...generateName(long, 'th')].length).toBe(40)
    expect([...generateName(long, 'en')].length).toBe(40)
  })

  test('uses the other noun pool when one is empty', () => {
    const onlyDessert: NamePools = { ...pools, animal: [] }
    expect(generateName(onlyDessert, 'en', sequence(0, 0, 0))).toBe('Kind Donut 🍩')
  })
})
