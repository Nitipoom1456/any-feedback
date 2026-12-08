import { render } from '@testing-library/react'
import { ANIMATION_COMPONENTS, ANIMATION_DURATION_MS, ANIMATION_NAMES, chooseAnimation } from './index'

test('there are exactly five send animations', () => {
  expect(ANIMATION_NAMES).toEqual(['envelope', 'pigeon', 'paper-plane', 'mailbox', 'balloon'])
})

test('each animation lasts at most 3 seconds', () => {
  for (const name of ANIMATION_NAMES) {
    expect(ANIMATION_DURATION_MS[name]).toBeGreaterThan(0)
    expect(ANIMATION_DURATION_MS[name]).toBeLessThanOrEqual(3000)
  }
})

test('each animation renders a decorative SVG', () => {
  for (const name of ANIMATION_NAMES) {
    const Animation = ANIMATION_COMPONENTS[name]
    const { container, unmount } = render(<Animation />)
    const svg = container.querySelector('svg')
    expect(svg).not.toBeNull()
    expect(svg).toHaveAttribute('aria-hidden', 'true')
    unmount()
  }
})

test('picks uniformly at random', () => {
  const counts = Object.fromEntries(ANIMATION_NAMES.map((n) => [n, 0]))
  for (let i = 0; i < 5000; i++) counts[chooseAnimation('', false)]++
  for (const name of ANIMATION_NAMES) {
    expect(counts[name]).toBeGreaterThan(850)
    expect(counts[name]).toBeLessThan(1150)
  }
})

test('?anim=<name> forces an animation only when overrides are allowed', () => {
  for (const name of ANIMATION_NAMES) expect(chooseAnimation(`?anim=${name}`, true)).toBe(name)
  expect(chooseAnimation('?anim=pigeon', false, () => 0)).toBe('envelope')
  expect(chooseAnimation('?anim=dragon', true, () => 0)).toBe('envelope')
})
