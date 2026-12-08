import type { ReactNode } from 'react'

export function Scene({ children }: { children: ReactNode }) {
  return (
    <svg viewBox="0 0 320 320" aria-hidden="true" className="h-72 w-72 overflow-visible sm:h-80 sm:w-80">
      {children}
    </svg>
  )
}

export const centered = { transformBox: 'fill-box', transformOrigin: 'center' } as const
