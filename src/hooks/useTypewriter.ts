import { useEffect, useState } from 'react'
import { pickNextIndex } from '../lib/random'

export const TYPE_MS = 40
export const DELETE_MS = 20
export const HOLD_MS = 2500
export const FADE_INTERVAL_MS = 4000

type Phase = 'typing' | 'deleting'

interface TypewriterState {
  index: number
  length: number
  phase: Phase
}

const start = (count: number, previous: number | null = null): TypewriterState => ({
  index: pickNextIndex(count, previous),
  length: 0,
  phase: 'typing',
})

export function useTypewriter(prompts: readonly string[], reduced: boolean) {
  const key = prompts.join('\u0000')
  const [state, setState] = useState(() => start(prompts.length))
  const [currentKey, setCurrentKey] = useState(key)

  if (key !== currentKey) {
    setCurrentKey(key)
    setState(start(prompts.length))
  }

  const full = prompts[state.index] ?? ''
  const chars = [...full]

  useEffect(() => {
    if (prompts.length === 0) return
    const count = prompts.length
    const total = [...(prompts[state.index] ?? '')].length
    const schedule = (delay: number, update: (current: TypewriterState) => TypewriterState) => {
      const id = setTimeout(() => setState(update), delay)
      return () => clearTimeout(id)
    }
    if (reduced) return schedule(FADE_INTERVAL_MS, (current) => ({ ...current, index: pickNextIndex(count, current.index) }))
    if (state.phase === 'typing') {
      if (state.length < total) return schedule(TYPE_MS, (current) => ({ ...current, length: current.length + 1 }))
      return schedule(HOLD_MS, (current) => ({ ...current, phase: 'deleting' }))
    }
    return schedule(DELETE_MS, (current) =>
      current.length <= 1 ? start(count, current.index) : { ...current, length: current.length - 1 },
    )
  }, [prompts, state, reduced])

  if (prompts.length === 0) return { text: '', full: '' }
  return { text: reduced ? full : chars.slice(0, state.length).join(''), full }
}
