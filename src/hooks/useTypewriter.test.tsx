import { act, renderHook } from '@testing-library/react'
import { useTypewriter, TYPE_MS, DELETE_MS, HOLD_MS, FADE_INTERVAL_MS } from './useTypewriter'

beforeEach(() => vi.useFakeTimers())
afterEach(() => vi.useRealTimers())

const advance = (ms: number) => act(() => vi.advanceTimersByTime(ms))

test('timings follow the spec', () => {
  expect([TYPE_MS, DELETE_MS, HOLD_MS, FADE_INTERVAL_MS]).toEqual([40, 20, 2500, 4000])
})

test('types a prompt, holds it, deletes it, then types a different one', () => {
  const { result } = renderHook(() => useTypewriter(['ab', 'cd'], false))
  const first = result.current.full
  const second = first === 'ab' ? 'cd' : 'ab'
  expect(result.current.text).toBe('')
  advance(40)
  expect(result.current.text).toBe(first.slice(0, 1))
  advance(40)
  expect(result.current.text).toBe(first)
  advance(2499)
  expect(result.current.text).toBe(first)
  advance(1)
  advance(20)
  expect(result.current.text).toBe(first.slice(0, 1))
  advance(20)
  expect(result.current.text).toBe('')
  advance(40)
  advance(40)
  expect(result.current.full).toBe(second)
  expect(result.current.text).toBe(second)
})

test('types emoji as whole characters', () => {
  const { result } = renderHook(() => useTypewriter(['hi 👋'], false))
  for (let i = 0; i < 4; i++) advance(40)
  expect(result.current.text).toBe('hi 👋')
})

test('with reduced motion shows whole prompts and swaps every 4 seconds', () => {
  const { result } = renderHook(() => useTypewriter(['ab', 'cd'], true))
  const first = result.current.full
  expect(result.current.text).toBe(first)
  advance(3999)
  expect(result.current.text).toBe(first)
  advance(1)
  expect(result.current.text).not.toBe(first)
  expect(result.current.text).toBe(result.current.full)
})

test('restarts with the new list when prompts change', () => {
  const { result, rerender } = renderHook(({ prompts }) => useTypewriter(prompts, false), { initialProps: { prompts: ['ab'] } })
  advance(80)
  rerender({ prompts: ['xy'] })
  expect(result.current.full).toBe('xy')
  expect(result.current.text).toBe('')
})

test('returns nothing for an empty list', () => {
  const { result } = renderHook(() => useTypewriter([], false))
  expect(result.current).toEqual({ text: '', full: '' })
})
