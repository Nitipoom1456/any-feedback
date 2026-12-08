var TIME_ZONE = 'Asia/Bangkok'

var SHEET_HEADERS = {
  Quick: ['timestamp', 'name', 'message', 'lang'],
  DeepTalk: [
    'timestamp', 'name',
    'q1_id', 'q1_text', 'a1',
    'q2_id', 'q2_text', 'a2',
    'q3_id', 'q3_text', 'a3',
    'q4_id', 'q4_text', 'a4',
    'message', 'lang',
  ],
  Questions: ['id', 'question_th', 'question_en', 'active'],
  Prompts: ['th', 'en', 'active'],
  Names: ['type', 'th', 'en', 'emoji'],
  Settings: ['key', 'value'],
}

var CHECKBOX_COLUMN = {
  Questions: 4,
  Prompts: 3,
}

var SEED_ROWS = {
  Questions: [
    ['q01', 'ตอนทำงานด้วยกัน มีอะไรที่ภูมิทำแล้วช่วยให้งานคุณง่ายขึ้นบ้าง', "What's something I do that makes your work easier?", true],
    ['q02', 'มีอะไรที่อยากให้ภูมิหยุดทำ หรือทำให้น้อยลง', 'What would you like me to stop doing, or do less?', true],
    ['q03', 'มีอะไรที่อยากให้ภูมิเริ่มทำ', "What's something you'd like me to start doing?", true],
    ['q04', 'การสื่อสารของภูมิเป็นยังไงบ้าง ชัดเจนพอไหม', 'How clear is my communication?', true],
    ['q05', 'ถ้าต้องอธิบายสไตล์การทำงานของภูมิให้เพื่อนใหม่ในทีมฟัง จะบอกว่ายังไง', 'How would you describe my working style to a new teammate?', true],
    ['q06', 'ช่วงไหนที่ทำงานกับภูมิแล้วรู้สึกดีที่สุด', 'When did working with me feel best?', true],
    ['q07', 'ช่วงไหนที่ทำงานกับภูมิแล้วรู้สึกติดขัดหรืออึดอัด', 'When did working with me feel stuck or frustrating?', true],
    ['q08', 'code review หรือ feedback ทางเทคนิคของภูมิช่วยคุณได้แค่ไหน', 'How helpful are my code reviews or technical feedback?', true],
    ['q09', 'ภูมิรับฟังความเห็นที่ต่างออกไปได้ดีแค่ไหน', 'How well do I listen to opinions that differ from mine?', true],
    ['q10', 'ถ้าปีนี้ภูมิพัฒนาได้แค่เรื่องเดียว ควรเป็นเรื่องอะไร', 'If I could improve just one thing this year, what should it be?', true],
    ['q11', 'จุดแข็งอะไรของภูมิที่คิดว่าควรใช้ให้มากขึ้น', 'Which of my strengths should I use more?', true],
    ['q12', 'ภูมิแบ่งปันความรู้หรือช่วยเหลือทีมมากพอไหม', 'Do I share knowledge and help the team enough?', true],
    ['q13', 'เวลามีปัญหาหรือ incident ภูมิรับมือเป็นยังไงในสายตาคุณ', 'How do I handle problems or incidents, from your view?', true],
    ['q14', 'การวางแผนและการประเมินเวลางานของภูมิเป็นยังไงบ้าง', 'How are my planning and time estimates?', true],
    ['q15', 'มีอะไรที่อยากบอกภูมิมานานแต่ยังไม่มีโอกาส', "Anything you've wanted to tell me but haven't had the chance?", true],
  ],
  Prompts: [
    ['จริงๆ อยากบอกว่า…', 'Honestly, I wanted to say…', true],
    ['ขอบคุณที่ตอนนั้น…', 'Thank you for that time when…', true],
    ['อยากให้ลองเปลี่ยน…', 'Maybe try changing…', true],
    ['ชอบตอนที่ภูมิ…', 'I liked it when you…', true],
    ['บางทีก็งงตอนที่…', 'Sometimes I get confused when…', true],
    ['ถ้าเป็นเรา เราจะ…', "If I were you, I'd…", true],
    ['ทำงานด้วยแล้วรู้สึก…', 'Working with you feels…', true],
    ['เรื่องเล็กๆ ที่อยากบอกคือ…', 'A small thing I want to say is…', true],
    ['ประชุมรอบหน้าอยากให้…', 'Next meeting, I hope…', true],
    ['อยากชมเรื่อง…', 'I want to give a shout-out for…', true],
    ['ขอโทษนะ แต่ว่า…', 'Sorry, but…', true],
    ['ไม่รู้จะเริ่มยังไง แต่…', 'Not sure how to start, but…', true],
    ['อยากเห็นภูมิ…มากขึ้น', "I'd love to see you… more", true],
    ['code ส่วนนั้นน่ะ…', 'About that code…', true],
    ['แค่อยากทักทายเฉยๆ 👋', 'Just wanted to say hi 👋', true],
  ],
  Names: [
    ['adjective', 'ใจดี', 'Kind', ''],
    ['adjective', 'ขี้เซา', 'Sleepy', ''],
    ['adjective', 'อารมณ์ดี', 'Cheerful', ''],
    ['adjective', 'ขี้อาย', 'Shy', ''],
    ['adjective', 'ตัวกลม', 'Round', ''],
    ['adjective', 'แอบซน', 'Cheeky', ''],
    ['adjective', 'ใจเย็น', 'Chill', ''],
    ['adjective', 'ขยัน', 'Busy', ''],
    ['adjective', 'ช่างฝัน', 'Dreamy', ''],
    ['adjective', 'ขี้หิว', 'Hungry', ''],
    ['adjective', 'ร่าเริง', 'Bubbly', ''],
    ['adjective', 'ขี้เล่น', 'Playful', ''],
    ['animal', 'นาก', 'Otter', '🦦'],
    ['animal', 'แมวน้ำ', 'Seal', '🦭'],
    ['animal', 'แมว', 'Kitty', '🐱'],
    ['animal', 'เพนกวิน', 'Penguin', '🐧'],
    ['animal', 'กระต่าย', 'Bunny', '🐰'],
    ['animal', 'แฮมสเตอร์', 'Hamster', '🐹'],
    ['animal', 'แพนด้า', 'Panda', '🐼'],
    ['animal', 'จิ้งจอก', 'Fox', '🦊'],
    ['animal', 'ลูกเจี๊ยบ', 'Chick', '🐥'],
    ['animal', 'เต่า', 'Turtle', '🐢'],
    ['animal', 'โคอาล่า', 'Koala', '🐨'],
    ['animal', 'หมูน้อย', 'Piglet', '🐷'],
    ['dessert', 'คัพเค้ก', 'Cupcake', '🧁'],
    ['dessert', 'โดนัท', 'Donut', '🍩'],
    ['dessert', 'คุกกี้', 'Cookie', '🍪'],
    ['dessert', 'พุดดิ้ง', 'Pudding', '🍮'],
    ['dessert', 'ไอติม', 'Ice Cream', '🍦'],
    ['dessert', 'ช็อกโกแลต', 'Chocolate', '🍫'],
    ['dessert', 'แพนเค้ก', 'Pancake', '🥞'],
    ['dessert', 'ดังโงะ', 'Dango', '🍡'],
    ['dessert', 'ชานมไข่มุก', 'Boba', '🧋'],
    ['dessert', 'มาการอง', 'Macaron', '🍬'],
    ['dessert', 'ทาร์ต', 'Tart', '🥧'],
    ['dessert', 'ขนมปัง', 'Bun', '🍞'],
  ],
  Settings: [
    ['site_title', 'Anytime Feedback'],
    ['greeting_th', 'สวัสดี~ ภูมิเองนะ อยากรู้ว่าทำงานด้วยกันแล้วรู้สึกยังไง ชม ติ หรือแค่อยากทักก็ได้ ไม่ต้องบอกชื่อก็ได้นะ 💌'],
    ['greeting_en', "Hi~ it's Poom! I'd love to know how working together feels. Praise, critique, or just a hello — no name needed 💌"],
    ['thanks_th', 'ได้รับจดหมายแล้ว ขอบคุณมากนะ 💛 ภูมิจะอ่านทุกฉบับเลย'],
    ['thanks_en', 'Letter received — thank you so much 💛 I read every single one.'],
    ['notify_email', ''],
  ],
}

function setup() {
  var spreadsheet = SpreadsheetApp.getActive()
  spreadsheet.setSpreadsheetTimeZone(TIME_ZONE)
  Object.keys(SHEET_HEADERS).forEach(function (name) {
    ensureSheet(spreadsheet, name)
  })
}

function ensureSheet(spreadsheet, name) {
  var headers = SHEET_HEADERS[name]
  var sheet = spreadsheet.getSheetByName(name) || spreadsheet.insertSheet(name)
  if (sheet.getLastRow() === 0) {
    sheet.getRange(1, 1, 1, headers.length).setValues([headers]).setFontWeight('bold')
    sheet.setFrozenRows(1)
  }
  var seed = SEED_ROWS[name]
  if (!seed || sheet.getLastRow() > 1) return
  if (CHECKBOX_COLUMN[name]) sheet.getRange(2, CHECKBOX_COLUMN[name], seed.length, 1).insertCheckboxes()
  sheet.getRange(2, 1, seed.length, headers.length).setValues(seed)
}
