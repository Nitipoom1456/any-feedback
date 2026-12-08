export type Rng = () => number

export function pickOne<T>(items: readonly T[], rng: Rng = Math.random): T {
  return items[Math.floor(rng() * items.length)]
}

export function shuffle<T>(items: readonly T[], rng: Rng = Math.random): T[] {
  const result = [...items]
  for (let i = result.length - 1; i > 0; i--) {
    const j = Math.floor(rng() * (i + 1))
    ;[result[i], result[j]] = [result[j], result[i]]
  }
  return result
}

export function pickNextIndex(count: number, previous: number | null, rng: Rng = Math.random): number {
  if (count <= 1) return 0
  if (previous === null) return Math.floor(rng() * count)
  const candidate = Math.floor(rng() * (count - 1))
  return candidate >= previous ? candidate + 1 : candidate
}
