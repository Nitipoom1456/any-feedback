import { forwardRef, useId } from 'react'
import { clampText } from '../lib/textLength'
import { CharCounter } from './CharCounter'

interface CountedTextareaProps {
  label: string
  value: string
  max: number
  placeholder?: string
  hint?: string
  rows?: number
  onChange: (value: string) => void
}

export const CountedTextarea = forwardRef<HTMLTextAreaElement, CountedTextareaProps>(function CountedTextarea(
  { label, value, max, placeholder, hint, rows = 5, onChange },
  ref,
) {
  const id = useId()
  return (
    <div className="flex flex-col gap-1.5">
      <div className="flex items-baseline justify-between gap-2 px-1">
        <label htmlFor={id} className="text-sm font-medium text-ink">
          {label}
          {hint && <span className="ml-1.5 text-xs font-normal text-muted">({hint})</span>}
        </label>
        <CharCounter value={value} max={max} />
      </div>
      <textarea
        ref={ref}
        id={id}
        rows={rows}
        value={value}
        placeholder={placeholder}
        onChange={(event) => onChange(clampText(event.target.value, max))}
        className="w-full resize-none rounded-3xl border border-line bg-white px-5 py-4 text-base leading-relaxed text-ink outline-none transition placeholder:text-muted/80 focus:border-lavender-strong focus:ring-4 focus:ring-lavender/60"
      />
    </div>
  )
})
