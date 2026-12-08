import { KNOWN_QUESTION_IDS, validationCases } from '../../src/lib/validationCases'
import { loadScripts } from './loadScripts'

const { validateSubmission, sanitizeCell, buildQuickRow, buildDeepRow } = loadScripts(['validate.js'])

describe('validateSubmission (server)', () => {
  test.each(validationCases)('$label → valid: $valid', ({ body, valid }) => {
    expect(validateSubmission(body, KNOWN_QUESTION_IDS)).toBe(valid)
  })

  test('accepts an id that exists in Questions even if inactive', () => {
    const body = { mode: 'deep', name: 'a', lang: 'th', hp: '', answers: [{ id: 'q16', text: 't', answer: 'a' }] }
    expect(validateSubmission(body, [...KNOWN_QUESTION_IDS, 'q16'])).toBe(true)
  })
})

describe('sanitizeCell', () => {
  test.each([
    ['=HYPERLINK("http://x","y")', `'=HYPERLINK("http://x","y")`],
    ['+1+1', "'+1+1"],
    ['-2', "'-2"],
    ['@SUM(A1)', "'@SUM(A1)"],
    ['  =1+1  ', "'=1+1"],
  ])('escapes formula-like %j', (input, expected) => {
    expect(sanitizeCell(input)).toBe(expected)
  })

  test.each(['\t=1', '\r=1'])('escapes a value still starting with tab or CR after trimming %j', (input) => {
    expect(sanitizeCell(input)).toBe("'=1")
  })

  test.each(['8/10', '10/10', '007', '50%', '2026-12-08', 'TRUE'])('stores %j as text so Sheets cannot turn it into a date or number', (input) => {
    expect(sanitizeCell(input)).toBe(`'${input}`)
  })

  test('trims plain text and marks it as text', () => {
    expect(sanitizeCell('  สวัสดี 1+1=2  ')).toBe("'สวัสดี 1+1=2")
  })

  test('leaves an empty string empty', () => {
    expect(sanitizeCell('   ')).toBe('')
  })

  test('leaves non-string values untouched', () => {
    const date = new Date()
    expect(sanitizeCell(date)).toBe(date)
  })
})

describe('row builders', () => {
  const now = new Date('2026-12-08T09:00:00Z')

  test('quick row is timestamp, name, message, lang with every string sanitised', () => {
    const row = buildQuickRow({ mode: 'quick', name: ' =Otter ', message: ' hi ', lang: 'th' }, now)
    expect(row).toEqual([now, "'=Otter", "'hi", "'th"])
  })

  test('deep row fills four question slots, leaving unused cells empty', () => {
    const row = buildDeepRow(
      {
        mode: 'deep',
        name: 'Kind Otter 🦦',
        lang: 'en',
        answers: [
          { id: 'q03', text: 'Start doing?', answer: ' demos ' },
          { id: 'q07', text: 'Stuck?', answer: '@me' },
        ],
        message: ' thanks ',
      },
      now,
    )
    expect(row).toEqual([
      now, "'Kind Otter 🦦",
      "'q03", "'Start doing?", "'demos",
      "'q07", "'Stuck?", "'@me",
      '', '', '',
      '', '', '',
      "'thanks", "'en",
    ])
  })

  test('deep row treats a missing message as empty', () => {
    const row = buildDeepRow({ mode: 'deep', name: 'n', lang: 'th', answers: [{ id: 'q01', text: 't', answer: 'a' }] }, now)
    expect(row).toHaveLength(16)
    expect(row[14]).toBe('')
  })
})
