import { act, renderHook } from '@testing-library/react'
import { useCooldown } from './useCooldown'

beforeEach(() => vi.useFakeTimers())
afterEach(() => vi.useRealTimers())

test('counts down whole seconds after start', () => {
  const { result } = renderHook(() => useCooldown(30))
  expect(result.current.remaining).toBe(0)
  act(() => result.current.start())
  expect(result.current.remaining).toBe(30)
  act(() => vi.advanceTimersByTime(1000))
  expect(result.current.remaining).toBe(29)
  act(() => vi.advanceTimersByTime(29000))
  expect(result.current.remaining).toBe(0)
})
