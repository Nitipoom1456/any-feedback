import type { ComponentType } from 'react'
import { pickOne, type Rng } from '../lib/random'
import { Balloon, BALLOON_MS } from './Balloon'
import { Envelope, ENVELOPE_MS } from './Envelope'
import { Mailbox, MAILBOX_MS } from './Mailbox'
import { PaperPlane, PAPER_PLANE_MS } from './PaperPlane'
import { Pigeon, PIGEON_MS } from './Pigeon'

export const ANIMATION_NAMES = ['envelope', 'pigeon', 'paper-plane', 'mailbox', 'balloon'] as const

export type AnimationName = (typeof ANIMATION_NAMES)[number]

export const ANIMATION_COMPONENTS: Record<AnimationName, ComponentType> = {
  envelope: Envelope,
  pigeon: Pigeon,
  'paper-plane': PaperPlane,
  mailbox: Mailbox,
  balloon: Balloon,
}

export const ANIMATION_DURATION_MS: Record<AnimationName, number> = {
  envelope: ENVELOPE_MS,
  pigeon: PIGEON_MS,
  'paper-plane': PAPER_PLANE_MS,
  mailbox: MAILBOX_MS,
  balloon: BALLOON_MS,
}

const isAnimationName = (value: string | null): value is AnimationName =>
  value !== null && (ANIMATION_NAMES as readonly string[]).includes(value)

export function chooseAnimation(search: string, allowOverride: boolean, rng: Rng = Math.random): AnimationName {
  const forced = allowOverride ? new URLSearchParams(search).get('anim') : null
  return isAnimationName(forced) ? forced : pickOne(ANIMATION_NAMES, rng)
}
