import { createEnvironment } from './fakes'

function seeded() {
  const env = createEnvironment()
  env.script.setup()
  const settings = env.spreadsheet.getSheetByName('Settings')!
  settings.rows.find((r) => r[0] === 'notify_email')![1] = 'secret@example.com'
  return env
}

const parse = (output: { getContent: () => string; mimeType: string }) => {
  expect(output.mimeType).toBe('application/json')
  return JSON.parse(output.getContent())
}

const post = (env: ReturnType<typeof seeded>, body: unknown) =>
  parse(env.script.doPost({ postData: { contents: typeof body === 'string' ? body : JSON.stringify(body) } }))

const quickBody = { mode: 'quick', name: 'นากใจดี 🦦', message: 'ขอบคุณนะ', lang: 'th', hp: '' }
const deepBody = {
  mode: 'deep',
  name: 'Kind Otter 🦦',
  lang: 'en',
  hp: '',
  answers: [
    { id: 'q03', text: "What's something you'd like me to start doing?", answer: 'More demos' },
    { id: 'q07', text: 'When did working with me feel stuck or frustrating?', answer: 'Sprint 3' },
  ],
  message: 'Thanks!',
}

const dataRows = (env: ReturnType<typeof seeded>, tab: string) => env.spreadsheet.getSheetByName(tab)!.rows.slice(1)

afterEach(() => {
  vi.useRealTimers()
})

describe('doGet ?action=config', () => {
  test('returns the public settings, active content and grouped names', () => {
    const env = seeded()
    const questions = env.spreadsheet.getSheetByName('Questions')!
    questions.rows[2][3] = false
    const prompts = env.spreadsheet.getSheetByName('Prompts')!
    prompts.rows[1][3 - 1] = false
    const config = parse(env.script.doGet({ parameter: { action: 'config' } }))
    expect(config.ok).toBe(true)
    expect(Object.keys(config.settings).sort()).toEqual(['greeting_en', 'greeting_th', 'site_title', 'thanks_en', 'thanks_th'])
    expect(config.settings.site_title).toBe('Anytime Feedback')
    expect(config.questions).toHaveLength(14)
    expect(config.questions.map((q: { id: string }) => q.id)).not.toContain('q02')
    expect(config.questions[0]).toEqual({
      id: 'q01',
      th: 'ตอนทำงานด้วยกัน มีอะไรที่ภูมิทำแล้วช่วยให้งานคุณง่ายขึ้นบ้าง',
      en: "What's something I do that makes your work easier?",
    })
    expect(config.prompts).toHaveLength(14)
    expect(config.prompts[0]).toEqual({ th: 'ขอบคุณที่ตอนนั้น…', en: 'Thank you for that time when…' })
    expect(config.names.adjective[0]).toEqual({ th: 'ใจดี', en: 'Kind' })
    expect(config.names.animal[0]).toEqual({ th: 'นาก', en: 'Otter', emoji: '🦦' })
    expect(config.names.dessert[1]).toEqual({ th: 'โดนัท', en: 'Donut', emoji: '🍩' })
  })

  test('serves only questions that a submission could pass validation with', () => {
    const env = seeded()
    const questions = env.spreadsheet.getSheetByName('Questions')!
    questions.rows.push(['Q16', 'ผิดรูปแบบ', 'Bad id', true])
    questions.rows.push(['q17', 'ก'.repeat(301), 'Too long', true])
    questions.rows.push(['q18', 'ถาม', 'e'.repeat(301), true])
    const config = parse(env.script.doGet({ parameter: { action: 'config' } }))
    const ids = config.questions.map((q: { id: string }) => q.id)
    expect(ids).not.toContain('Q16')
    expect(ids).not.toContain('q17')
    expect(ids).not.toContain('q18')
    expect(ids).toHaveLength(15)
  })

  test('never exposes notify_email or other private settings', () => {
    const env = seeded()
    env.spreadsheet.getSheetByName('Settings')!.rows.push(['api_secret', 'shh'])
    const raw = env.script.doGet({ parameter: { action: 'config' } }).getContent()
    expect(raw).not.toContain('notify_email')
    expect(raw).not.toContain('secret@example.com')
    expect(raw).not.toContain('shh')
  })

  test('rejects an unknown action', () => {
    expect(parse(seeded().script.doGet({ parameter: {} }))).toEqual({ ok: false, error: 'invalid' })
  })

  test('returns server when reading the sheet throws', () => {
    const env = seeded()
    env.spreadsheet.sheets.delete('Questions')
    expect(parse(env.script.doGet({ parameter: { action: 'config' } }))).toEqual({ ok: false, error: 'server' })
  })
})

describe('doPost', () => {
  test('rejects a body that is not JSON', () => {
    const env = seeded()
    expect(post(env, '{oops')).toEqual({ ok: false, error: 'invalid' })
    expect(dataRows(env, 'Quick')).toHaveLength(0)
  })

  test('silently drops a filled honeypot without writing or mailing', () => {
    const env = seeded()
    expect(post(env, { ...quickBody, hp: 'http://spam' })).toEqual({ ok: true })
    expect(dataRows(env, 'Quick')).toHaveLength(0)
    expect(env.sendEmail).not.toHaveBeenCalled()
  })

  test('rejects an invalid submission without writing', () => {
    const env = seeded()
    expect(post(env, { ...quickBody, message: '   ' })).toEqual({ ok: false, error: 'invalid' })
    expect(dataRows(env, 'Quick')).toHaveLength(0)
  })

  test('rejects an answer whose id is not in Questions', () => {
    const env = seeded()
    expect(post(env, { ...deepBody, answers: [{ id: 'q99', text: 't', answer: 'a' }] })).toEqual({ ok: false, error: 'invalid' })
  })

  test('accepts an answer to an inactive question', () => {
    const env = seeded()
    env.spreadsheet.getSheetByName('Questions')!.rows[3][3] = false
    expect(post(env, { ...deepBody, answers: [{ id: 'q03', text: 't', answer: 'a' }] })).toEqual({ ok: true })
  })

  test('appends a quick row with a server timestamp under the script lock', () => {
    vi.useFakeTimers({ toFake: ['Date'] })
    vi.setSystemTime(new Date('2026-12-08T09:30:00Z'))
    const env = seeded()
    expect(post(env, { ...quickBody, timestamp: '1999-01-01' })).toEqual({ ok: true })
    const rows = dataRows(env, 'Quick')
    expect(rows).toHaveLength(1)
    expect(rows[0][0]).toBeInstanceOf(Date)
    expect((rows[0][0] as Date).toISOString()).toBe('2026-12-08T09:30:00.000Z')
    expect(rows[0].slice(1)).toEqual(["'นากใจดี 🦦", "'ขอบคุณนะ", "'th"])
    expect(env.lock.waitLock).toHaveBeenCalledWith(10000)
    expect(env.lock.releaseLock).toHaveBeenCalledTimes(1)
    expect(env.lock.waitLock.mock.invocationCallOrder[0]).toBeLessThan(
      env.spreadsheet.getSheetByName('Quick')!.appendRow.mock.invocationCallOrder[0],
    )
  })

  test('appends a deep row with the question text as shown and empty unused slots', () => {
    const env = seeded()
    expect(post(env, deepBody)).toEqual({ ok: true })
    const [row] = dataRows(env, 'DeepTalk')
    expect(row.slice(1)).toEqual([
      "'Kind Otter 🦦",
      "'q03", "'What's something you'd like me to start doing?", "'More demos",
      "'q07", "'When did working with me feel stuck or frustrating?", "'Sprint 3",
      '', '', '', '', '', '',
      "'Thanks!", "'en",
    ])
  })

  test('stores formula-like input as text', () => {
    const env = seeded()
    post(env, { ...quickBody, message: '=HYPERLINK("http://evil","click")' })
    expect(dataRows(env, 'Quick')[0][2]).toBe(`'=HYPERLINK("http://evil","click")`)
  })

  test('rate limits above 30 submissions in the same minute and resets the next minute', () => {
    vi.useFakeTimers({ toFake: ['Date'] })
    vi.setSystemTime(new Date('2026-12-08T09:30:05Z'))
    const env = seeded()
    for (let i = 0; i < 30; i++) expect(post(env, quickBody)).toEqual({ ok: true })
    expect(post(env, quickBody)).toEqual({ ok: false, error: 'rate_limited' })
    expect(dataRows(env, 'Quick')).toHaveLength(30)
    vi.setSystemTime(new Date('2026-12-08T09:31:01Z'))
    expect(post(env, quickBody)).toEqual({ ok: true })
  })

  test('still succeeds when sending the email fails', () => {
    const env = seeded()
    env.sendEmail.mockImplementation(() => {
      throw new Error('quota')
    })
    expect(post(env, quickBody)).toEqual({ ok: true })
    expect(dataRows(env, 'Quick')).toHaveLength(1)
  })

  test('returns server and releases the lock when writing fails', () => {
    const env = seeded()
    env.spreadsheet.getSheetByName('Quick')!.appendRow.mockImplementation(() => {
      throw new Error('boom')
    })
    expect(post(env, quickBody)).toEqual({ ok: false, error: 'server' })
    expect(env.lock.releaseLock).toHaveBeenCalledTimes(1)
  })

  test('returns server when the lock cannot be taken', () => {
    const env = seeded()
    env.lock.waitLock.mockImplementation(() => {
      throw new Error('timeout')
    })
    expect(post(env, quickBody)).toEqual({ ok: false, error: 'server' })
    expect(dataRows(env, 'Quick')).toHaveLength(0)
  })
})

describe('notification', () => {
  test('mails notify_email with name, mode, Bangkok time and the sheet link only', () => {
    const env = seeded()
    post(env, deepBody)
    expect(env.sendEmail).toHaveBeenCalledTimes(1)
    const mail = env.sendEmail.mock.calls[0][0]
    expect(mail.to).toBe('secret@example.com')
    expect(mail.subject).toBe('💌 Anytime Feedback — Deep talk from Kind Otter 🦦')
    expect(mail.body).toContain('Kind Otter 🦦')
    expect(mail.body).toContain('Deep talk')
    expect(mail.body).toContain('[Asia/Bangkok]')
    expect(mail.body).toContain('https://docs.google.com/spreadsheets/d/fake/edit')
    for (const secret of ['More demos', 'Sprint 3', 'Thanks!', 'start doing']) expect(mail.body).not.toContain(secret)
  })

  test('falls back to the script owner and labels quick mode', () => {
    const env = seeded()
    env.spreadsheet.getSheetByName('Settings')!.rows.find((r) => r[0] === 'notify_email')![1] = ''
    post(env, quickBody)
    const mail = env.sendEmail.mock.calls[0][0]
    expect(mail.to).toBe('owner@example.com')
    expect(mail.subject).toBe('💌 Anytime Feedback — Quick from นากใจดี 🦦')
    expect(mail.body).not.toContain('ขอบคุณนะ')
  })
})
