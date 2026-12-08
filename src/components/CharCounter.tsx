import { textLength } from '../lib/textLength'

export const NEAR_LIMIT_RATIO = 0.9

export function CharCounter({ value, max }: { value: string; max: number }) {
  const count = textLength(value)
  const near = count >= max * NEAR_LIMIT_RATIO
  return (
    <span
      aria-live="polite"
      data-near-limit={near || undefined}
      className={`text-xs tabular-nums transition-colors ${near ? 'font-semibold text-peach-strong' : 'text-muted'}`}
    >
      {count}/{max}
    </span>
  )
}
