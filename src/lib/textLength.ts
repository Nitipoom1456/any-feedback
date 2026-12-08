export function textLength(text: string): number {
  return [...text].length
}

export function clampText(text: string, max: number): string {
  const chars = [...text]
  return chars.length <= max ? text : chars.slice(0, max).join('')
}
