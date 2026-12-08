var LIMITS = {
  name: 40,
  message: 500,
  answers: 4,
  questionText: 300,
  answer: 500,
}

var QUESTION_SLOTS = 4

function charLength(value) {
  return Array.from(value).length
}

function isObject(value) {
  return value !== null && typeof value === 'object' && !Array.isArray(value)
}

function isTrimmedLengthBetween(value, min, max) {
  if (typeof value !== 'string') return false
  var length = charLength(value.trim())
  return length >= min && length <= max
}

function isValidAnswer(item, knownIds) {
  return (
    isObject(item) &&
    typeof item.id === 'string' &&
    /^q\d+$/.test(item.id) &&
    knownIds.indexOf(item.id) !== -1 &&
    isTrimmedLengthBetween(item.text, 1, LIMITS.questionText) &&
    isTrimmedLengthBetween(item.answer, 1, LIMITS.answer)
  )
}

function validateSubmission(body, knownIds) {
  if (!isObject(body)) return false
  if (body.lang !== 'th' && body.lang !== 'en') return false
  if (!isTrimmedLengthBetween(body.name, 1, LIMITS.name)) return false
  if (body.mode === 'quick') return isTrimmedLengthBetween(body.message, 1, LIMITS.message)
  if (body.mode !== 'deep') return false
  if (!Array.isArray(body.answers) || body.answers.length < 1 || body.answers.length > LIMITS.answers) return false
  for (var i = 0; i < body.answers.length; i++) {
    if (!isValidAnswer(body.answers[i], knownIds)) return false
  }
  return body.message === undefined || isTrimmedLengthBetween(body.message, 0, LIMITS.message)
}

function sanitizeCell(value) {
  if (typeof value !== 'string') return value
  var trimmed = value.trim()
  return /^[=+\-@\t\r]/.test(trimmed) ? "'" + trimmed : trimmed
}

function buildQuickRow(body, now) {
  return [now, sanitizeCell(body.name), sanitizeCell(body.message), sanitizeCell(body.lang)]
}

function buildDeepRow(body, now) {
  var row = [now, sanitizeCell(body.name)]
  for (var i = 0; i < QUESTION_SLOTS; i++) {
    var item = body.answers[i]
    if (item) row.push(sanitizeCell(item.id), sanitizeCell(item.text), sanitizeCell(item.answer))
    else row.push('', '', '')
  }
  row.push(sanitizeCell(body.message || ''), sanitizeCell(body.lang))
  return row
}
