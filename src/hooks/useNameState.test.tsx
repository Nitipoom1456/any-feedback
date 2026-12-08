import { act, renderHook } from '@testing-library/react'
import { defaults } from '../content/defaults'
import type { Lang } from '../content/types'
import { useNameState } from './useNameState'

const thaiFormat = /^\S+ \p{Extended_Pictographic}$/u
const englishFormat = /^[A-Z][a-z]+ [A-Z][A-Za-z ]+ \p{Extended_Pictographic}$/u

test('starts empty with a random placeholder in the current language', () => {
  const { result } = renderHook(() => useNameState(defaults.names, 'th'))
  expect(result.current.value).toBe('')
  expect(result.current.placeholder).toMatch(thaiFormat)
})

test('re-rolls to a different placeholder', () => {
  const { result } = renderHook(() => useNameState(defaults.names, 'en'))
  for (let i = 0; i < 20; i++) {
    const before = result.current.placeholder
    act(() => result.current.reroll())
    expect(result.current.placeholder).not.toBe(before)
    expect(result.current.placeholder).toMatch(englishFormat)
  }
})

test('changing language re-rolls the placeholder and keeps a typed name', () => {
  const { result, rerender } = renderHook(({ lang }: { lang: Lang }) => useNameState(defaults.names, lang), {
    initialProps: { lang: 'th' as Lang },
  })
  act(() => result.current.setValue('Mint'))
  rerender({ lang: 'en' })
  expect(result.current.placeholder).toMatch(englishFormat)
  expect(result.current.value).toBe('Mint')
})

test('resolves to the typed name, or the placeholder when blank', () => {
  const { result } = renderHook(() => useNameState(defaults.names, 'th'))
  expect(result.current.resolved()).toBe(result.current.placeholder)
  act(() => result.current.setValue('   '))
  expect(result.current.resolved()).toBe(result.current.placeholder)
  act(() => result.current.setValue('  Mint '))
  expect(result.current.resolved()).toBe('Mint')
})

test('reset clears the typed name and rolls a fresh placeholder', () => {
  const { result } = renderHook(() => useNameState(defaults.names, 'th'))
  const before = result.current.placeholder
  act(() => result.current.setValue('Mint'))
  act(() => result.current.reset())
  expect(result.current.value).toBe('')
  expect(result.current.placeholder).not.toBe(before)
})
