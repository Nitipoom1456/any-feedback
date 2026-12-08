# Anytime Feedback — Implementation Spec
 
You are building **Anytime Feedback**, a personal web app where Poom's coworkers leave him feedback. Submissions land in Poom's own Google Sheet through a Google Apps Script Web App. Every decision below is settled. Build exactly this, follow the **Build phases** in order, and finish with the **Acceptance checklist**.
 
Mood: cute, soft, minimal, light-only. Mobile first, responsive up to desktop.
 
---
 
## 1. Stack and repo layout
 
- **Frontend**: Vite + React + TypeScript + Tailwind CSS + Framer Motion. Static output, deployed to **Cloudflare Pages**.
- **Backend**: Google Apps Script Web App bound to the target Sheet, managed with **clasp** from `apps-script/`.
- **Tests**: Vitest for pure logic (name generator, question picker, validation).
- **Fonts**: free, OFL-licensed, self-hosted with `@fontsource`: **Mali** for headings, **IBM Plex Sans Thai Looped** for body.
 
```
anytime-feedback/
├─ apps-script/
│  ├─ appsscript.json        # timeZone "Asia/Bangkok", runtime V8, webapp: executeAs USER_DEPLOYING, access ANYONE_ANONYMOUS
│  ├─ .clasp.json.example    # { "scriptId": "...", "rootDir": "." }
│  ├─ Code.js                # doGet, doPost, routing
│  ├─ validate.js            # pure validation + sanitising (also loaded by Vitest)
│  ├─ notify.js              # email notification
│  └─ setup.js               # one-time setup(): creates tabs, headers, seed data
├─ src/
│  ├─ api/                   # fetchConfig, submitFeedback
│  ├─ content/defaults.ts    # bundled fallback copy of all seed content (Appendix)
│  ├─ i18n/                  # UI string dictionary th/en
│  ├─ lib/                   # nameGenerator.ts, pickQuestions.ts, textLength.ts
│  ├─ components/            # Mascot, ThoughtBubble, NameField, ModeToggle, LangToggle, CharCounter …
│  ├─ modes/                 # QuickForm.tsx, DeepTalk.tsx
│  ├─ send-animations/       # Envelope, Pigeon, PaperPlane, Mailbox, Balloon + index (random pick)
│  └─ screens/               # ThankYou.tsx
├─ .env.example              # VITE_APPS_SCRIPT_URL=, VITE_BASE=/
├─ vite.config.ts            # base: process.env.VITE_BASE ?? '/'
└─ README.md
```
 
Env vars: `VITE_APPS_SCRIPT_URL` (the deployed `/exec` URL) and `VITE_BASE` (default `/`; set to `/anytime-feedback/` if moved to GitHub Pages later).
 
---
 
## 2. Google Sheet schema
 
The spreadsheet timezone is **Asia/Bangkok**. `setup()` creates every tab with a bold, frozen header row and seeds the content tabs from the Appendix. Make `setup()` idempotent: it creates missing tabs and seeds a content tab only when that tab is empty.
 
| Tab | Columns | Written by |
|---|---|---|
| `Quick` | `timestamp \| name \| message \| lang` | doPost |
| `DeepTalk` | `timestamp \| name \| q1_id \| q1_text \| a1 \| q2_id \| q2_text \| a2 \| q3_id \| q3_text \| a3 \| q4_id \| q4_text \| a4 \| message \| lang` | doPost |
| `Questions` | `id \| question_th \| question_en \| active` (`active` is a checkbox) | Poom, by hand |
| `Prompts` | `th \| en \| active` (checkbox) | Poom, by hand |
| `Names` | `type \| th \| en \| emoji` (`type` ∈ `adjective`, `animal`, `dessert`) | Poom, by hand |
| `Settings` | `key \| value` | Poom, by hand |
 
Rules:
- `timestamp` is `new Date()` written server-side. The client never supplies time.
- `q*_text` stores the question **exactly as the respondent saw it**, in the language shown at submit time. `q*_id` links back to the `Questions` row.
- `lang` is `th` or `en`, the UI language at submit time.
- If fewer than 4 questions were asked, leave the unused `q/a` cells empty.
 
---
 
## 3. Apps Script API
 
One Web App URL. Deployed as **Execute as: Me**, **Who has access: Anyone**. The Sheet itself stays private to Poom; respondents only ever touch the endpoint.
 
### `GET ?action=config`
Returns everything the UI renders, filtered to active rows:
 
```json
{
  "ok": true,
  "settings": { "site_title": "...", "greeting_th": "...", "greeting_en": "...", "thanks_th": "...", "thanks_en": "..." },
  "questions": [{ "id": "q01", "th": "...", "en": "..." }],
  "prompts":   [{ "th": "...", "en": "..." }],
  "names": {
    "adjective": [{ "th": "ใจดี", "en": "Kind" }],
    "animal":    [{ "th": "นาก", "en": "Otter", "emoji": "🦦" }],
    "dessert":   [{ "th": "โดนัท", "en": "Donut", "emoji": "🍩" }]
  }
}
```
 
Exclude `notify_email` and any other private settings from the response; send only the keys listed above.
 
### `POST` (body is a JSON string)
 
The client sends `Content-Type: text/plain;charset=utf-8` so the browser makes a simple request with no CORS preflight (Apps Script cannot answer `OPTIONS`). The server `JSON.parse`s `e.postData.contents`.
 
```json
{ "mode": "quick", "name": "นากใจดี 🦦", "message": "...", "lang": "th", "hp": "" }
```
```json
{ "mode": "deep", "name": "...", "lang": "en", "hp": "",
  "answers": [{ "id": "q03", "text": "What's something you'd like me to start doing?", "answer": "..." }],
  "message": "" }
```
 
Response: `{ "ok": true }` or `{ "ok": false, "error": "invalid" | "rate_limited" | "server" }`, always via `ContentService` as JSON.
 
### Server-side flow (doPost)
1. Parse JSON. On failure, return `invalid`.
2. **Honeypot**: if `hp` is non-empty, return `{ ok: true }` and write nothing (silent drop).
3. **Rate limit**: Apps Script cannot see client IPs, so the limit is global. Keep a `CacheService` counter keyed by the current minute and reject above **30 submissions/minute** with `rate_limited`.
4. **Validate** with `validate.js` (section 6). On failure, return `invalid`.
5. **Sanitise** every string written to the Sheet. Trim it, and if it starts with `=`, `+`, `-`, `@`, tab or CR, prefix `'` to block formula injection.
6. Take `LockService.getScriptLock()` (wait up to 10 s), `appendRow`, then release the lock.
7. **Notify** (section 7). Wrap it in try/catch, because a mail failure must never fail the submission.
8. Return `{ ok: true }`. Any unexpected exception returns `server`.
 
Keep `validate.js` free of Apps Script globals so Vitest can load it (e.g. by reading the file and evaluating it with `vm`) and test it directly.
 
---
 
## 4. Frontend behaviour
 
### 4.1 Config loading
On app start, call `GET ?action=config` with a **5 s timeout**. On any failure or timeout, use `src/content/defaults.ts` silently. The app must stay fully usable with defaults (submission still needs the endpoint). If the questions list is empty, disable the Deep talk toggle and show a small note.
 
### 4.2 Layout and visual system
- Background **pure white `#FFFFFF`**. Pastel accents: peach `#FFD9C7` / `#F7A98B`, lavender `#E9E1FB` / `#B9A6F0`, mint `#D7F3E7` / `#8FD3B6`. Text `#4A4453`, muted `#9A93A6`, borders `#F0ECF5`.
- Big rounded corners (`rounded-3xl` on cards, `rounded-full` on pills), soft diffuse shadows, generous whitespace, one centred card with max width ~`28rem` on desktop and full width with side padding on mobile.
- Headings in Mali, body in IBM Plex Sans Thai Looped.
- Light theme only.
- Touch targets ≥ 44 px. Textareas use font-size ≥ 16 px so iOS doesn't zoom in.
 
Top bar: site title **"Anytime Feedback"** on the left, **`TH / EN`** pill toggle on the right. Below it: greeting text from Settings, then the **Mode toggle**, a segmented control **"Quick ⚡ / Deep talk 💭"** (EN: same labels). The app **opens on Quick**.
 
### 4.3 Language
- Always starts in **Thai**. The toggle switches immediately and is **not persisted**, so every visit starts in Thai.
- Switching language updates UI strings, greeting/thanks, prompts, question text, and the name placeholder (section 4.5).
- Missing EN content falls back to TH.
 
### 4.4 Mascot + thought bubble (Quick mode)
An original **SVG blob mascot**: a round, soft lavender-to-peach character with two dot eyes and small blush cheeks. Create it from scratch.
- Idle loop: blinks at random 3–5 s intervals, a gentle head tilt / bob, and a small "…" that floats up now and then.
- A thought bubble beside it **types the current prompt** (≈40 ms/char), holds ~2.5 s, deletes (≈20 ms/char), then types the next prompt. Prompts are picked at random from active prompts in the current language, never the same one twice in a row.
- **Tap the bubble** to use the prompt it shows: it fills the empty message box, or starts a new line in a box that already has text, then focuses the box.
- `prefers-reduced-motion`: no typing or bob. The bubble cross-fades a full prompt every 4 s and the eyes stay open.
 
### 4.5 Name field (both modes)
- The input starts **empty**, with a **random name as placeholder** (greyed), plus a 🎲 button that re-rolls the placeholder.
- On submit, an empty input sends the **current placeholder**; a typed value is sent as typed. Max 40 characters.
- Name format, nouns picked 50/50 from animal or dessert:
  - TH: `noun + adjective + " " + emoji`, e.g. `นากใจดี 🦦`, `โดนัทขี้เซา 🍩`
  - EN: `adjective + " " + noun + " " + emoji`, e.g. `Kind Otter 🦦`, `Sleepy Donut 🍩`
- Changing language re-rolls the placeholder in the new language and leaves a typed name alone.
 
### 4.6 Quick mode
Fields: name (4.5), then the mascot + bubble, then the message textarea with a `n/500` counter, then a **ส่ง / Send** button.
- The message is required, 1–500 characters after trim. The counter turns peach near the limit and hard-stops input at 500.
- Hidden honeypot input `hp` (off-screen, `tabIndex=-1`, `autocomplete="off"`, `aria-hidden`).
 
### 4.7 Deep talk mode
A **stepper**: 4 question steps, then a final step, shown as progress dots plus `1/4 … 4/4`, then the final step.
- On entering Deep talk, pick **4 distinct random questions** from active questions (all of them if fewer than 4). Show them in the current language.
- Each question step: question text, an answer textarea (required, 1–500 chars, counter), **ถัดไป / Next** (disabled until valid), **ย้อนกลับ / Back**.
- Each question step has a 🎲 **"เปลี่ยนคำถาม / Swap question"** button that works **once per step**. It swaps in a random active question that is not currently in the set and, when possible, hasn't been shown this session. Swapping clears that step's answer only after a confirm, if the answer has text. Hide the button when no unused question remains.
- **No skipping**: every question needs an answer.
- Final step: the name field (4.5), then an optional free message ("อยากบอกอะไรเพิ่มไหม / Anything else?", 0–500 chars), then **ส่ง / Send**.
- Both modes keep their drafts in memory while the user toggles between them, so nothing is lost. Drafts are not persisted across reloads.
 
### 4.8 Submit, send animation, thank-you
1. Validate client-side (same rules as the server).
2. Start the POST **and** a **randomly chosen send animation** at the same time.
3. Show the thank-you screen only when **both** the animation has finished (or been skipped) **and** the POST returned `ok: true`.
4. On failure, stop the animation and return to the form with **all input intact**, showing a gentle toast (`rate_limited` → "ส่งถี่ไปนิด ลองใหม่อีกสักครู่นะ"; others → "ส่งไม่สำเร็จ ลองใหม่อีกครั้งนะ", plus EN equivalents).
5. After a successful send, apply a **30 s client cooldown**: the Send button is disabled with a countdown.
 
**Send animations**: five, all SVG + Framer Motion, each ≤ 3 s, picked uniformly at random each time, and **tap anywhere to skip**:
1. **Envelope**: the letter folds, slides into an envelope, a heart sticker seals it, and it floats up and away.
2. **Pigeon**: the letter folds small, a pigeon swoops in, grabs it, and flaps off-screen.
3. **Paper plane**: the letter folds into a paper plane and glides off on a gentle curve.
4. **Mailbox**: the letter drops into a mailbox and the little flag pops up with a bounce.
5. **Balloon**: a ribbon ties the letter to a balloon, which drifts upward and out.
 
`prefers-reduced-motion`: replace all five with a simple fade to "ส่งแล้ว ✓ / Sent ✓".
 
**Thank-you screen**: the `thanks_th/en` text, a small happy mascot, and buttons **"ส่งอีกฉบับ / Send another"**, which resets the same mode with a fresh name and new questions, and, only when the user came from Quick, **"ลอง Deep talk ไหม? / Try Deep talk?"**.
 
---
 
## 5. i18n
 
All UI chrome strings live in `src/i18n/{th,en}.ts` with matching keys. Content strings (greeting, thanks, prompts, questions, names) come from config. Never hard-code visible text in components.
 
---
 
## 6. Validation rules (identical on client and server)
 
Count characters with `[...str].length` on both sides so Thai text counts the same everywhere.
 
| Field | Rule |
|---|---|
| `mode` | `quick` or `deep` |
| `lang` | `th` or `en` |
| `name` | trimmed, 1–40 chars (the client always sends one) |
| Quick `message` | trimmed, 1–500 |
| Deep `answers` | 1–4 items; each `id` matches `^q\d+$` and exists in `Questions` (active or not); `text` 1–300; `answer` trimmed 1–500 |
| Deep `message` | trimmed, 0–500 |
| `hp` | handled before validation (section 3) |
 
---
 
## 7. Notification
 
After each successful write, `MailApp.sendEmail` goes to `Settings.notify_email` if set, otherwise `Session.getEffectiveUser().getEmail()`.
- Subject: `💌 Anytime Feedback — <Quick|Deep talk> from <name>`
- Body: the name, the mode, the Bangkok time, and a link to the spreadsheet (`SpreadsheetApp.getActive().getUrl()`).
- **Never include the message or answers.** Poom opens the Sheet to read them.
 
---
 
## 8. Build phases
 
Work through these in order. A phase is done only when its **Done when** holds.
 
1. **Scaffold**: Vite React TS, Tailwind with the palette from 4.2 as theme tokens, Framer Motion, @fontsource fonts, Vitest, `.env.example`, `vite.config.ts` base from env.
   **Done when** `npm run build` and `npm test` both pass on a clean clone.
2. **Pure logic + tests**: `nameGenerator`, `pickQuestions` (initial pick + swap), `textLength`, and `apps-script/validate.js`.
   **Done when** each has Vitest coverage for: TH/EN name format, no-repeat swap, the fewer-than-4-questions case, every row of the section 6 table (valid and invalid), and formula-injection escaping.
3. **Apps Script**: `setup()` with full seed data from the Appendix, `doGet`, `doPost` (whole section 3 flow), `notify`, `appsscript.json`, `.clasp.json.example`.
   **Done when** every section 3 step exists in code and `setup()` is idempotent by inspection.
4. **Config + i18n + shell**: API client with timeout/fallback, `defaults.ts` mirroring the Appendix, i18n dictionaries, top bar, language toggle, mode toggle, greeting.
   **Done when** the app renders fully with `VITE_APPS_SCRIPT_URL` unset (defaults) and language switching updates every visible string.
5. **Quick mode**: mascot, thought bubble loop + tap-to-use, name field, textarea + counter, honeypot, validation.
6. **Deep talk**: stepper, swap-once, final step, draft retention across mode toggles.
7. **Send animations + thank-you**: all five animations, random pick, skip, reduced-motion fallback, the parallel submit sequence from 4.8, error toasts, cooldown.
8. **README** covering, step by step:
   - creating the Sheet, `npm i -g @google/clasp`, `clasp login`, `clasp create --type sheets` or binding to an existing Sheet's script, `clasp push`
   - running `setup()` once from the editor and granting permissions
   - Deploy → New deployment → Web app (Execute as Me / Anyone), copying the `/exec` URL
   - redeploying via **Manage deployments → Edit → New version**, which keeps the same URL, after code changes
   - Cloudflare Pages: connect the repo, build `npm run build`, output `dist`, env `VITE_APPS_SCRIPT_URL`
   - editing content in the Sheet (Questions/Prompts/Names/Settings) with no redeploy
   - optional GitHub Pages: set `VITE_BASE`
 
---
 
## 9. Acceptance checklist
 
Verify each item before calling the work complete.
 
- [ ] Opens on Quick, in Thai, on a 375 px-wide viewport with no horizontal scroll; also looks right at 768 px and 1280 px.
- [ ] TH/EN toggle switches all text; a reload returns to Thai.
- [ ] The placeholder name follows both formats; 🎲 re-rolls; an empty name submits the placeholder.
- [ ] The thought bubble loops prompts, never repeating one back to back; tapping inserts the prompt.
- [ ] Quick: an empty message is blocked; 500-char cap enforced; the counter works.
- [ ] Deep talk: 4 distinct questions; swap works once per step; Next is blocked until answered; the final message is optional.
- [ ] Toggling modes mid-draft loses nothing.
- [ ] Each of the 5 animations can be reached (expose a dev-only `?anim=<name>` override to check); tap skips; reduced motion shows the fade.
- [ ] A failed POST keeps all input and shows the toast; success shows thank-you and starts the 30 s cooldown.
- [ ] Rows land in `Quick` / `DeepTalk` with the exact column order from section 2, Bangkok timestamps, and `q_text` in the language shown.
- [ ] A value like `=HYPERLINK(...)` is stored as text, not as a formula.
- [ ] A filled honeypot returns ok and writes nothing.
- [ ] The notification email holds the name, mode, time and Sheet link only.
- [ ] `GET ?action=config` never exposes `notify_email`.
- [ ] `npm run build` and `npm test` pass.
 
---
 
## Appendix — Seed content
 
Seed it into the Sheet via `setup()` and mirror it in `src/content/defaults.ts`.
 
### Settings
| key | value |
|---|---|
| site_title | Anytime Feedback |
| greeting_th | สวัสดี~ ภูมิเองนะ อยากรู้ว่าทำงานด้วยกันแล้วรู้สึกยังไง ชม ติ หรือแค่อยากทักก็ได้ ไม่ต้องบอกชื่อก็ได้นะ 💌 |
| greeting_en | Hi~ it's Poom! I'd love to know how working together feels. Praise, critique, or just a hello — no name needed 💌 |
| thanks_th | ได้รับจดหมายแล้ว ขอบคุณมากนะ 💛 ภูมิจะอ่านทุกฉบับเลย |
| thanks_en | Letter received — thank you so much 💛 I read every single one. |
| notify_email | *(empty = Sheet owner)* |
 
### Questions (all `active` = TRUE)
| id | question_th | question_en |
|---|---|---|
| q01 | ตอนทำงานด้วยกัน มีอะไรที่ภูมิทำแล้วช่วยให้งานคุณง่ายขึ้นบ้าง | What's something I do that makes your work easier? |
| q02 | มีอะไรที่อยากให้ภูมิหยุดทำ หรือทำให้น้อยลง | What would you like me to stop doing, or do less? |
| q03 | มีอะไรที่อยากให้ภูมิเริ่มทำ | What's something you'd like me to start doing? |
| q04 | การสื่อสารของภูมิเป็นยังไงบ้าง ชัดเจนพอไหม | How clear is my communication? |
| q05 | ถ้าต้องอธิบายสไตล์การทำงานของภูมิให้เพื่อนใหม่ในทีมฟัง จะบอกว่ายังไง | How would you describe my working style to a new teammate? |
| q06 | ช่วงไหนที่ทำงานกับภูมิแล้วรู้สึกดีที่สุด | When did working with me feel best? |
| q07 | ช่วงไหนที่ทำงานกับภูมิแล้วรู้สึกติดขัดหรืออึดอัด | When did working with me feel stuck or frustrating? |
| q08 | code review หรือ feedback ทางเทคนิคของภูมิช่วยคุณได้แค่ไหน | How helpful are my code reviews or technical feedback? |
| q09 | ภูมิรับฟังความเห็นที่ต่างออกไปได้ดีแค่ไหน | How well do I listen to opinions that differ from mine? |
| q10 | ถ้าปีนี้ภูมิพัฒนาได้แค่เรื่องเดียว ควรเป็นเรื่องอะไร | If I could improve just one thing this year, what should it be? |
| q11 | จุดแข็งอะไรของภูมิที่คิดว่าควรใช้ให้มากขึ้น | Which of my strengths should I use more? |
| q12 | ภูมิแบ่งปันความรู้หรือช่วยเหลือทีมมากพอไหม | Do I share knowledge and help the team enough? |
| q13 | เวลามีปัญหาหรือ incident ภูมิรับมือเป็นยังไงในสายตาคุณ | How do I handle problems or incidents, from your view? |
| q14 | การวางแผนและการประเมินเวลางานของภูมิเป็นยังไงบ้าง | How are my planning and time estimates? |
| q15 | มีอะไรที่อยากบอกภูมิมานานแต่ยังไม่มีโอกาส | Anything you've wanted to tell me but haven't had the chance? |
 
### Prompts (all `active` = TRUE)
| th | en |
|---|---|
| จริงๆ อยากบอกว่า… | Honestly, I wanted to say… |
| ขอบคุณที่ตอนนั้น… | Thank you for that time when… |
| อยากให้ลองเปลี่ยน… | Maybe try changing… |
| ชอบตอนที่ภูมิ… | I liked it when you… |
| บางทีก็งงตอนที่… | Sometimes I get confused when… |
| ถ้าเป็นเรา เราจะ… | If I were you, I'd… |
| ทำงานด้วยแล้วรู้สึก… | Working with you feels… |
| เรื่องเล็กๆ ที่อยากบอกคือ… | A small thing I want to say is… |
| ประชุมรอบหน้าอยากให้… | Next meeting, I hope… |
| อยากชมเรื่อง… | I want to give a shout-out for… |
| ขอโทษนะ แต่ว่า… | Sorry, but… |
| ไม่รู้จะเริ่มยังไง แต่… | Not sure how to start, but… |
| อยากเห็นภูมิ…มากขึ้น | I'd love to see you… more |
| code ส่วนนั้นน่ะ… | About that code… |
| แค่อยากทักทายเฉยๆ 👋 | Just wanted to say hi 👋 |
 
### Names
**adjective** (th / en): ใจดี / Kind · ขี้เซา / Sleepy · อารมณ์ดี / Cheerful · ขี้อาย / Shy · ตัวกลม / Round · แอบซน / Cheeky · ใจเย็น / Chill · ขยัน / Busy · ช่างฝัน / Dreamy · ขี้หิว / Hungry · ร่าเริง / Bubbly · ขี้เล่น / Playful
 
**animal** (th / en / emoji): นาก / Otter / 🦦 · แมวน้ำ / Seal / 🦭 · แมว / Kitty / 🐱 · เพนกวิน / Penguin / 🐧 · กระต่าย / Bunny / 🐰 · แฮมสเตอร์ / Hamster / 🐹 · แพนด้า / Panda / 🐼 · จิ้งจอก / Fox / 🦊 · ลูกเจี๊ยบ / Chick / 🐥 · เต่า / Turtle / 🐢 · โคอาล่า / Koala / 🐨 · หมูน้อย / Piglet / 🐷
 
**dessert** (th / en / emoji): คัพเค้ก / Cupcake / 🧁 · โดนัท / Donut / 🍩 · คุกกี้ / Cookie / 🍪 · พุดดิ้ง / Pudding / 🍮 · ไอติม / Ice Cream / 🍦 · ช็อกโกแลต / Chocolate / 🍫 · แพนเค้ก / Pancake / 🥞 · ดังโงะ / Dango / 🍡 · ชานมไข่มุก / Boba / 🧋 · มาการอง / Macaron / 🍬 · ทาร์ต / Tart / 🥧 · ขนมปัง / Bun / 🍞
 