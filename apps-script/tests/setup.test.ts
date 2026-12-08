import { createEnvironment, FakeSpreadsheet } from './fakes'

const TABS = {
  Quick: ['timestamp', 'name', 'message', 'lang'],
  DeepTalk: [
    'timestamp', 'name',
    'q1_id', 'q1_text', 'a1', 'q2_id', 'q2_text', 'a2', 'q3_id', 'q3_text', 'a3', 'q4_id', 'q4_text', 'a4',
    'message', 'lang',
  ],
  Questions: ['id', 'question_th', 'question_en', 'active'],
  Prompts: ['th', 'en', 'active'],
  Names: ['type', 'th', 'en', 'emoji'],
  Settings: ['key', 'value'],
}

describe('setup()', () => {
  test('creates every tab with a bold, frozen header row in the documented column order', () => {
    const { script, spreadsheet } = createEnvironment()
    script.setup()
    for (const [name, headers] of Object.entries(TABS)) {
      const sheet = spreadsheet.getSheetByName(name)!
      expect(sheet.rows[0]).toEqual(headers)
      expect(sheet.frozenRows).toBe(1)
      expect(sheet.headerWeight).toBe('bold')
    }
  })

  test('sets the spreadsheet timezone to Asia/Bangkok', () => {
    const { script, spreadsheet } = createEnvironment()
    script.setup()
    expect(spreadsheet.timeZone).toBe('Asia/Bangkok')
  })

  test('seeds content tabs from the appendix and leaves response tabs empty', () => {
    const { script, spreadsheet } = createEnvironment()
    script.setup()
    expect(spreadsheet.getSheetByName('Questions')!.rows).toHaveLength(16)
    expect(spreadsheet.getSheetByName('Questions')!.rows[1]).toEqual([
      'q01', 'ตอนทำงานด้วยกัน มีอะไรที่ภูมิทำแล้วช่วยให้งานคุณง่ายขึ้นบ้าง', "What's something I do that makes your work easier?", true,
    ])
    expect(spreadsheet.getSheetByName('Prompts')!.rows).toHaveLength(16)
    expect(spreadsheet.getSheetByName('Prompts')!.rows[15]).toEqual(['แค่อยากทักทายเฉยๆ 👋', 'Just wanted to say hi 👋', true])
    const names = spreadsheet.getSheetByName('Names')!.rows.slice(1)
    expect(names.filter((r) => r[0] === 'adjective')).toHaveLength(12)
    expect(names.filter((r) => r[0] === 'animal')).toHaveLength(12)
    expect(names.filter((r) => r[0] === 'dessert')).toHaveLength(12)
    expect(names).toContainEqual(['animal', 'นาก', 'Otter', '🦦'])
    expect(names).toContainEqual(['adjective', 'ใจดี', 'Kind', ''])
    const settings = Object.fromEntries(spreadsheet.getSheetByName('Settings')!.rows.slice(1))
    expect(settings).toEqual({
      site_title: 'Anytime Feedback',
      greeting_th: 'สวัสดี~ ภูมิเองนะ อยากรู้ว่าทำงานด้วยกันแล้วรู้สึกยังไง ชม ติ หรือแค่อยากทักก็ได้ ไม่ต้องบอกชื่อก็ได้นะ 💌',
      greeting_en: "Hi~ it's Poom! I'd love to know how working together feels. Praise, critique, or just a hello — no name needed 💌",
      thanks_th: 'ได้รับจดหมายแล้ว ขอบคุณมากนะ 💛 ภูมิจะอ่านทุกฉบับเลย',
      thanks_en: 'Letter received — thank you so much 💛 I read every single one.',
      notify_email: '',
    })
    expect(spreadsheet.getSheetByName('Quick')!.rows).toHaveLength(1)
    expect(spreadsheet.getSheetByName('DeepTalk')!.rows).toHaveLength(1)
  })

  test('makes the active columns checkboxes that stay ticked', () => {
    const { script, spreadsheet } = createEnvironment()
    script.setup()
    const questions = spreadsheet.getSheetByName('Questions')!
    expect(questions.checkboxCells.has('2:4')).toBe(true)
    expect(questions.checkboxCells.has('16:4')).toBe(true)
    expect(spreadsheet.getSheetByName('Prompts')!.checkboxCells.has('2:3')).toBe(true)
    expect(questions.rows.slice(1).every((r) => r[3] === true)).toBe(true)
  })

  test('running twice changes nothing', () => {
    const { script, spreadsheet } = createEnvironment()
    script.setup()
    const snapshot = [...spreadsheet.sheets.entries()].map(([n, s]) => [n, JSON.stringify(s.rows)])
    script.setup()
    expect([...spreadsheet.sheets.entries()].map(([n, s]) => [n, JSON.stringify(s.rows)])).toEqual(snapshot)
    expect(spreadsheet.insertSheet).toHaveBeenCalledTimes(6)
  })

  test('creates only missing tabs and does not reseed a content tab that has rows', () => {
    const spreadsheet = new FakeSpreadsheet()
    spreadsheet.addSheet('Questions', [TABS.Questions, ['q01', 'ของฉัน', 'Mine', true]])
    spreadsheet.addSheet('Quick', [TABS.Quick, ['t', 'n', 'm', 'th']])
    const { script } = createEnvironment(spreadsheet)
    script.setup()
    expect(spreadsheet.getSheetByName('Questions')!.rows).toEqual([TABS.Questions, ['q01', 'ของฉัน', 'Mine', true]])
    expect(spreadsheet.getSheetByName('Quick')!.rows).toHaveLength(2)
    expect(spreadsheet.insertSheet).toHaveBeenCalledTimes(4)
  })

  test('seeds a content tab that only has its header', () => {
    const spreadsheet = new FakeSpreadsheet()
    spreadsheet.addSheet('Prompts', [TABS.Prompts])
    const { script } = createEnvironment(spreadsheet)
    script.setup()
    expect(spreadsheet.getSheetByName('Prompts')!.rows).toHaveLength(16)
  })
})
