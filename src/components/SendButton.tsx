import type { ReactNode } from 'react'

export function SendButton({ disabled, children }: { disabled: boolean; children: ReactNode }) {
  return (
    <button
      type="submit"
      disabled={disabled}
      className="min-h-12 w-full rounded-full bg-peach-strong px-6 font-heading text-lg font-semibold text-white shadow-soft transition hover:brightness-105 active:scale-[0.98] disabled:cursor-not-allowed disabled:bg-line disabled:text-muted disabled:shadow-none"
    >
      {children}
    </button>
  )
}
