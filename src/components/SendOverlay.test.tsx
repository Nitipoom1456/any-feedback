import { act, fireEvent, screen } from '@testing-library/react'
import { ANIMATION_DURATION_MS } from '../send-animations'
import { mockReducedMotion, renderWithLang } from '../test/render'
import { REDUCED_DURATION_MS, SendOverlay } from './SendOverlay'

beforeEach(() => vi.useFakeTimers())
afterEach(() => vi.useRealTimers())

test('finishes when the animation has played', () => {
  mockReducedMotion(false)
  const onDone = vi.fn()
  renderWithLang(<SendOverlay animation="pigeon" waiting={false} onDone={onDone} />)
  act(() => vi.advanceTimersByTime(ANIMATION_DURATION_MS.pigeon - 1))
  expect(onDone).not.toHaveBeenCalled()
  act(() => vi.advanceTimersByTime(1))
  expect(onDone).toHaveBeenCalledTimes(1)
})

test('tapping anywhere skips, once', () => {
  mockReducedMotion(false)
  const onDone = vi.fn()
  renderWithLang(<SendOverlay animation="balloon" waiting={false} onDone={onDone} />)
  fireEvent.click(screen.getByRole('button', { name: 'แตะตรงไหนก็ได้เพื่อข้าม' }))
  act(() => vi.advanceTimersByTime(5000))
  expect(onDone).toHaveBeenCalledTimes(1)
})

test('reduced motion replaces the animation with a simple Sent fade', () => {
  mockReducedMotion(true)
  const onDone = vi.fn()
  const { container } = renderWithLang(<SendOverlay animation="mailbox" waiting={false} onDone={onDone} />)
  expect(screen.getByText('ส่งแล้ว ✓')).toBeInTheDocument()
  expect(container.querySelector('svg')).toBeNull()
  act(() => vi.advanceTimersByTime(REDUCED_DURATION_MS))
  expect(onDone).toHaveBeenCalledTimes(1)
})

test('says it is still sending while waiting for the server', () => {
  mockReducedMotion(false)
  renderWithLang(<SendOverlay animation="envelope" waiting onDone={() => {}} />)
  expect(screen.getByText('กำลังส่ง…')).toBeInTheDocument()
})
