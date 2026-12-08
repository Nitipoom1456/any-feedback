var MODE_LABELS = {
  quick: 'Quick',
  deep: 'Deep talk',
}

function notifySubmission(body, timestamp, settings) {
  var recipient = settings.notify_email || Session.getEffectiveUser().getEmail()
  if (!recipient) return
  var name = String(body.name).trim()
  var mode = MODE_LABELS[body.mode]
  var time = Utilities.formatDate(timestamp, TIME_ZONE, 'yyyy-MM-dd HH:mm')
  MailApp.sendEmail({
    to: recipient,
    subject: '💌 Anytime Feedback — ' + mode + ' from ' + name,
    body: [
      'Name: ' + name,
      'Mode: ' + mode,
      'Time: ' + time + ' (Bangkok)',
      '',
      'Open the Sheet to read it: ' + SpreadsheetApp.getActive().getUrl(),
    ].join('\n'),
  })
}
