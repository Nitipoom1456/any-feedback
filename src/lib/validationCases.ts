export const KNOWN_QUESTION_IDS = Array.from({ length: 15 }, (_, i) => `q${String(i + 1).padStart(2, '0')}`)

const chars = (n: number, ch = 'a') => ch.repeat(n)

const quick = (overrides: Record<string, unknown> = {}) => ({
  mode: 'quick',
  name: 'นากใจดี 🦦',
  message: 'ขอบคุณนะ',
  lang: 'th',
  hp: '',
  ...overrides,
})

const answer = (overrides: Record<string, unknown> = {}) => ({
  id: 'q03',
  text: "What's something you'd like me to start doing?",
  answer: 'More demos',
  ...overrides,
})

const deep = (overrides: Record<string, unknown> = {}) => ({
  mode: 'deep',
  name: 'Kind Otter 🦦',
  lang: 'en',
  hp: '',
  answers: [answer()],
  message: '',
  ...overrides,
})

export interface ValidationCase {
  label: string
  body: unknown
  valid: boolean
  serverOnly?: boolean
}

export const validationCases: ValidationCase[] = [
  { label: 'quick submission', body: quick(), valid: true },
  { label: 'deep submission', body: deep(), valid: true },
  { label: 'body that is not an object', body: null, valid: false },
  { label: 'body that is an array', body: [], valid: false },

  { label: 'mode quick', body: quick({ mode: 'quick' }), valid: true },
  { label: 'mode deep', body: deep({ mode: 'deep' }), valid: true },
  { label: 'unknown mode', body: quick({ mode: 'long' }), valid: false },
  { label: 'missing mode', body: quick({ mode: undefined }), valid: false },

  { label: 'lang th', body: quick({ lang: 'th' }), valid: true },
  { label: 'lang en', body: quick({ lang: 'en' }), valid: true },
  { label: 'unknown lang', body: quick({ lang: 'jp' }), valid: false },
  { label: 'missing lang', body: quick({ lang: undefined }), valid: false },

  { label: 'name of 1 char', body: quick({ name: 'a' }), valid: true },
  { label: 'name of 40 chars', body: quick({ name: chars(40) }), valid: true },
  { label: 'name of 40 emoji counts by code point', body: quick({ name: chars(40, '🦦') }), valid: true },
  { label: 'name of 41 chars', body: quick({ name: chars(41) }), valid: false },
  { label: 'empty name', body: quick({ name: '' }), valid: false },
  { label: 'whitespace-only name', body: quick({ name: '   ' }), valid: false },
  { label: 'name padded to over 40 but 40 after trim', body: quick({ name: `  ${chars(40)}  ` }), valid: true },
  { label: 'non-string name', body: quick({ name: 42 }), valid: false },
  { label: 'missing name', body: quick({ name: undefined }), valid: false },

  { label: 'quick message of 1 char', body: quick({ message: 'a' }), valid: true },
  { label: 'quick message of 500 chars', body: quick({ message: chars(500) }), valid: true },
  { label: 'quick message of 500 Thai chars', body: quick({ message: chars(500, 'ก') }), valid: true },
  { label: 'quick message of 501 chars', body: quick({ message: chars(501) }), valid: false },
  { label: 'empty quick message', body: quick({ message: '' }), valid: false },
  { label: 'whitespace-only quick message', body: quick({ message: ' \n ' }), valid: false },
  { label: 'quick message 500 after trim', body: quick({ message: ` ${chars(500)} ` }), valid: true },
  { label: 'missing quick message', body: quick({ message: undefined }), valid: false },

  { label: 'deep with 4 answers', body: deep({ answers: ['q01', 'q02', 'q03', 'q04'].map((id) => answer({ id })) }), valid: true },
  { label: 'deep with 0 answers', body: deep({ answers: [] }), valid: false },
  { label: 'deep with 5 answers', body: deep({ answers: ['q01', 'q02', 'q03', 'q04', 'q05'].map((id) => answer({ id })) }), valid: false },
  { label: 'deep answers not an array', body: deep({ answers: 'nope' }), valid: false },
  { label: 'deep answers missing', body: deep({ answers: undefined }), valid: false },
  { label: 'deep answer that is not an object', body: deep({ answers: [null] }), valid: false },
  { label: 'answer id with wrong shape', body: deep({ answers: [answer({ id: 'x03' })] }), valid: false },
  { label: 'answer id with trailing letters', body: deep({ answers: [answer({ id: 'q03a' })] }), valid: false },
  { label: 'answer id that is not a string', body: deep({ answers: [answer({ id: 3 })] }), valid: false },
  { label: 'answer id not in Questions', body: deep({ answers: [answer({ id: 'q99' })] }), valid: false, serverOnly: true },
  { label: 'answer text of 300 chars', body: deep({ answers: [answer({ text: chars(300) })] }), valid: true },
  { label: 'answer text of 301 chars', body: deep({ answers: [answer({ text: chars(301) })] }), valid: false },
  { label: 'empty answer text', body: deep({ answers: [answer({ text: '' })] }), valid: false },
  { label: 'answer of 500 chars', body: deep({ answers: [answer({ answer: chars(500) })] }), valid: true },
  { label: 'answer of 501 chars', body: deep({ answers: [answer({ answer: chars(501) })] }), valid: false },
  { label: 'empty answer', body: deep({ answers: [answer({ answer: '' })] }), valid: false },
  { label: 'whitespace-only answer', body: deep({ answers: [answer({ answer: '   ' })] }), valid: false },

  { label: 'deep message empty', body: deep({ message: '' }), valid: true },
  { label: 'deep message missing', body: deep({ message: undefined }), valid: true },
  { label: 'deep message of 500 chars', body: deep({ message: chars(500) }), valid: true },
  { label: 'deep message of 501 chars', body: deep({ message: chars(501) }), valid: false },
  { label: 'deep message that is not a string', body: deep({ message: 7 }), valid: false },
]
