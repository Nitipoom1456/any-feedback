import { clampText, textLength } from './textLength'

describe('textLength', () => {
  test('counts code points so Thai combining marks and emoji are counted consistently', () => {
    expect(textLength('abc')).toBe(3)
    expect(textLength('นากใจดี')).toBe([...'นากใจดี'].length)
    expect(textLength('🦦')).toBe(1)
    expect(textLength('')).toBe(0)
  })
})

describe('clampText', () => {
  test('returns the text unchanged when within the limit', () => {
    expect(clampText('hello', 5)).toBe('hello')
  })

  test('cuts the text to the limit by code points', () => {
    expect(clampText('🦦🦦🦦', 2)).toBe('🦦🦦')
    expect(clampText('abcdef', 3)).toBe('abc')
  })
})
