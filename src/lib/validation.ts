import { textLength } from './textLength'

export const LIMITS = {
  name: 40,
  message: 500,
  answers: 4,
  questionText: 300,
  answer: 500,
} as const

const isObject = (value: unknown): value is Record<string, unknown> =>
  value !== null && typeof value === 'object' && !Array.isArray(value)

export function isTrimmedLengthBetween(value: unknown, min: number, max: number): boolean {
  if (typeof value !== 'string') return false
  const length = textLength(value.trim())
  return length >= min && length <= max
}

function isValidAnswer(item: unknown): boolean {
  return (
    isObject(item) &&
    typeof item.id === 'string' &&
    /^q\d+$/.test(item.id) &&
    isTrimmedLengthBetween(item.text, 1, LIMITS.questionText) &&
    isTrimmedLengthBetween(item.answer, 1, LIMITS.answer)
  )
}

export function validateSubmission(body: unknown): boolean {
  if (!isObject(body)) return false
  if (body.lang !== 'th' && body.lang !== 'en') return false
  if (!isTrimmedLengthBetween(body.name, 1, LIMITS.name)) return false
  if (body.mode === 'quick') return isTrimmedLengthBetween(body.message, 1, LIMITS.message)
  if (body.mode !== 'deep') return false
  const { answers } = body
  if (!Array.isArray(answers) || answers.length < 1 || answers.length > LIMITS.answers) return false
  if (!answers.every(isValidAnswer)) return false
  return body.message === undefined || isTrimmedLengthBetween(body.message, 0, LIMITS.message)
}
