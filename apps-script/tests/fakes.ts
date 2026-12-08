import { vi } from 'vitest'
import { loadScripts } from './loadScripts'

export class FakeRange {
  constructor(
    private sheet: FakeSheet,
    private row: number,
    private col: number,
    private rows: number,
    private cols: number,
  ) {}

  setValues(values: unknown[][]) {
    values.forEach((line, r) =>
      line.forEach((value, c) => {
        const target = (this.sheet.rows[this.row - 1 + r] ??= [])
        target[this.col - 1 + c] = value
      }),
    )
    return this
  }

  setFontWeight(weight: string) {
    if (this.row === 1) this.sheet.headerWeight = weight
    return this
  }

  insertCheckboxes() {
    for (let r = 0; r < this.rows; r++) {
      for (let c = 0; c < this.cols; c++) {
        this.sheet.checkboxCells.add(`${this.row + r}:${this.col + c}`)
        const target = (this.sheet.rows[this.row - 1 + r] ??= [])
        target[this.col - 1 + c] = false
      }
    }
    return this
  }
}

export class FakeSheet {
  rows: unknown[][] = []
  frozenRows = 0
  headerWeight = 'normal'
  checkboxCells = new Set<string>()
  appendRow = vi.fn((row: unknown[]) => {
    this.rows.push(row)
    return this
  })

  constructor(public name: string) {}

  getLastRow() {
    return this.rows.length
  }

  getRange(row: number, col: number, rows = 1, cols = 1) {
    return new FakeRange(this, row, col, rows, cols)
  }

  getDataRange() {
    return { getValues: () => this.rows.map((r) => [...r]) }
  }

  setFrozenRows(n: number) {
    this.frozenRows = n
    return this
  }
}

export class FakeSpreadsheet {
  sheets = new Map<string, FakeSheet>()
  timeZone = 'Etc/GMT'
  insertSheet = vi.fn((name: string) => {
    const sheet = new FakeSheet(name)
    this.sheets.set(name, sheet)
    return sheet
  })

  getSheetByName(name: string) {
    return this.sheets.get(name) ?? null
  }

  setSpreadsheetTimeZone(tz: string) {
    this.timeZone = tz
  }

  getUrl() {
    return 'https://docs.google.com/spreadsheets/d/fake/edit'
  }

  addSheet(name: string, rows: unknown[][]) {
    const sheet = new FakeSheet(name)
    sheet.rows = rows.map((r) => [...r])
    this.sheets.set(name, sheet)
    return sheet
  }
}

export function createEnvironment(spreadsheet = new FakeSpreadsheet()) {
  const cache = new Map<string, string>()
  const lock = { waitLock: vi.fn(), releaseLock: vi.fn() }
  const sendEmail = vi.fn()
  const globals = {
    Date,
    SpreadsheetApp: { getActive: () => spreadsheet },
    CacheService: {
      getScriptCache: () => ({
        get: (key: string) => cache.get(key) ?? null,
        put: (key: string, value: string) => void cache.set(key, value),
      }),
    },
    LockService: { getScriptLock: () => lock },
    ContentService: {
      MimeType: { JSON: 'application/json' },
      createTextOutput: (content: string) => {
        const output = {
          content,
          mimeType: 'text/plain',
          setMimeType(type: string) {
            output.mimeType = type
            return output
          },
          getContent: () => content,
        }
        return output
      },
    },
    MailApp: { sendEmail },
    Session: { getEffectiveUser: () => ({ getEmail: () => 'owner@example.com' }) },
    Utilities: { formatDate: (date: Date, tz: string, format: string) => `${date.toISOString()} [${tz}] (${format})` },
  }
  const script = loadScripts(['validate.js', 'notify.js', 'setup.js', 'Code.js'], globals)
  return { script, spreadsheet, cache, lock, sendEmail }
}
