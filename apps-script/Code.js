var PUBLIC_SETTING_KEYS = ['site_title', 'greeting_th', 'greeting_en', 'thanks_th', 'thanks_en']
var RATE_LIMIT_PER_MINUTE = 30
var LOCK_WAIT_MS = 10000
var RESPONSE_SHEET = {
  quick: 'Quick',
  deep: 'DeepTalk',
}

function doGet(e) {
  try {
    if (!e || !e.parameter || e.parameter.action !== 'config') return jsonResponse({ ok: false, error: 'invalid' })
    return jsonResponse(readConfig(SpreadsheetApp.getActive()))
  } catch (err) {
    return jsonResponse({ ok: false, error: 'server' })
  }
}

function doPost(e) {
  try {
    return jsonResponse(handleSubmission(e))
  } catch (err) {
    return jsonResponse({ ok: false, error: 'server' })
  }
}

function handleSubmission(e) {
  var body
  try {
    body = JSON.parse(e.postData.contents)
  } catch (err) {
    return { ok: false, error: 'invalid' }
  }
  if (isObject(body) && body.hp !== undefined && body.hp !== null && String(body.hp) !== '') return { ok: true }
  if (isRateLimited()) return { ok: false, error: 'rate_limited' }
  var spreadsheet = SpreadsheetApp.getActive()
  if (!validateSubmission(body, readQuestionIds(spreadsheet))) return { ok: false, error: 'invalid' }
  var now = new Date()
  var row = body.mode === 'quick' ? buildQuickRow(body, now) : buildDeepRow(body, now)
  appendWithLock(spreadsheet.getSheetByName(RESPONSE_SHEET[body.mode]), row)
  try {
    notifySubmission(body, now, readSettings(spreadsheet))
  } catch (err) {}
  return { ok: true }
}

function isRateLimited() {
  var cache = CacheService.getScriptCache()
  var key = 'submissions:' + Math.floor(Date.now() / 60000)
  var count = Number(cache.get(key) || 0)
  if (count >= RATE_LIMIT_PER_MINUTE) return true
  cache.put(key, String(count + 1), 120)
  return false
}

function appendWithLock(sheet, row) {
  var lock = LockService.getScriptLock()
  lock.waitLock(LOCK_WAIT_MS)
  try {
    sheet.appendRow(row)
  } finally {
    lock.releaseLock()
  }
}

function readRows(spreadsheet, name) {
  return spreadsheet.getSheetByName(name).getDataRange().getValues().slice(1)
}

function text(value) {
  return value === null || value === undefined ? '' : String(value).trim()
}

function readSettings(spreadsheet) {
  var settings = {}
  readRows(spreadsheet, 'Settings').forEach(function (row) {
    if (text(row[0])) settings[text(row[0])] = text(row[1])
  })
  return settings
}

function readQuestionIds(spreadsheet) {
  return readRows(spreadsheet, 'Questions')
    .map(function (row) {
      return text(row[0])
    })
    .filter(Boolean)
}

function readConfig(spreadsheet) {
  var allSettings = readSettings(spreadsheet)
  var settings = {}
  PUBLIC_SETTING_KEYS.forEach(function (key) {
    settings[key] = allSettings[key] || ''
  })
  var questions = readRows(spreadsheet, 'Questions')
    .filter(function (row) {
      return row[3] === true && isServableQuestion(text(row[0]), text(row[1]), text(row[2]))
    })
    .map(function (row) {
      return { id: text(row[0]), th: text(row[1]), en: text(row[2]) }
    })
  var prompts = readRows(spreadsheet, 'Prompts')
    .filter(function (row) {
      return row[2] === true && text(row[0])
    })
    .map(function (row) {
      return { th: text(row[0]), en: text(row[1]) }
    })
  var names = { adjective: [], animal: [], dessert: [] }
  readRows(spreadsheet, 'Names').forEach(function (row) {
    var type = text(row[0])
    if (!names[type] || !text(row[1])) return
    var word = { th: text(row[1]), en: text(row[2]) }
    if (type !== 'adjective') word.emoji = text(row[3])
    names[type].push(word)
  })
  return { ok: true, settings: settings, questions: questions, prompts: prompts, names: names }
}

function isServableQuestion(id, th, en) {
  return /^q\d+$/.test(id) && th !== '' && charLength(th) <= LIMITS.questionText && charLength(en) <= LIMITS.questionText
}

function jsonResponse(payload) {
  return ContentService.createTextOutput(JSON.stringify(payload)).setMimeType(ContentService.MimeType.JSON)
}
