# Anytime Feedback 💌

A small, cute web app where coworkers can leave Poom feedback at any time, anonymously if they like.
Submissions land in Poom's own Google Sheet through a Google Apps Script Web App.

- **Frontend**: Vite + React + TypeScript + Tailwind CSS + Framer Motion, static, hosted on Cloudflare Pages.
- **Backend**: a Google Apps Script Web App bound to the Sheet, managed with [clasp](https://github.com/google/clasp) from `apps-script/`.
- **Content** (questions, prompts, random-name words, greeting and thank-you text) lives in the Sheet and can be edited at any time without redeploying.

---

## 1. Run it locally

```bash
npm install
cp .env.example .env.local
npm run dev
```

With `VITE_APPS_SCRIPT_URL` empty the app runs on the bundled default content. Everything works except sending.
Once you have a Web App URL (step 4), put it in `.env.local` to send for real.

```bash
npm test
npm run build
```

In dev mode, `?anim=<name>` forces a send animation: `envelope`, `pigeon`, `paper-plane`, `mailbox` or `balloon`
(for example `http://localhost:5173/?anim=pigeon`). Production builds ignore it.

---

## 2. Create the Sheet and push the script

1. Install clasp and log in:

   ```bash
   npm i -g @google/clasp
   clasp login
   ```

2. Turn on the Apps Script API for your account at <https://script.google.com/home/usersettings>, which `clasp push` requires.

3. Create the Sheet and its bound script. Pick **one** of these:

   **a. Let clasp create a new Sheet**

   ```bash
   cd apps-script
   clasp create --type sheets --title "Anytime Feedback" --rootDir .
   ```

   This creates a Google Sheet with a bound script and writes `apps-script/.clasp.json`.
   If clasp also wrote an `appsscript.json` over the repo's copy, restore it with `git checkout apps-script/appsscript.json`.

   **b. Bind to a Sheet you already have**

   1. Open the Sheet → **Extensions → Apps Script**.
   2. In the editor, open **Project Settings** (⚙️) and copy the **Script ID**.
   3. Then:

      ```bash
      cd apps-script
      cp .clasp.json.example .clasp.json
      ```

      Replace `YOUR_SCRIPT_ID` in `.clasp.json` with the Script ID. `.clasp.json` is git-ignored.

4. Push the code (from `apps-script/`):

   ```bash
   clasp push
   ```

   `.claspignore` limits the upload to `appsscript.json`, `Code.js`, `validate.js`, `notify.js` and `setup.js`. The tests stay local.
   If clasp asks whether to overwrite the manifest, answer **yes**.

---

## 3. Run `setup()` once

1. Open the script editor (`clasp open-script`, or from the Sheet: **Extensions → Apps Script**).
2. Choose **`setup`** in the function dropdown at the top, then click **Run**.
3. Google asks for permissions. Choose your account → **Advanced → Go to Anytime Feedback (unsafe)** → **Allow**.
   The script only uses this spreadsheet, sends you mail, and reads your email address for notifications.

`setup()` sets the spreadsheet timezone to **Asia/Bangkok** and creates these tabs, each with a bold, frozen header row:
`Quick`, `DeepTalk`, `Questions`, `Prompts`, `Names` and `Settings`. It fills the content tabs with the starter content.

It is safe to run again: it only creates tabs that are missing, and only seeds a content tab that has no rows yet.
You can delete the empty default `Sheet1` tab.

---

## 4. Deploy the Web App

1. In the script editor, click **Deploy → New deployment**.
2. Click the ⚙️ next to "Select type" and choose **Web app**.
3. Set:
   - **Execute as**: **Me**
   - **Who has access**: **Anyone**
4. Click **Deploy** and copy the **Web app URL**. It ends in `/exec`.

Check it by opening `<your URL>?action=config` in a browser. You should see JSON starting with `{"ok":true,`.

The Sheet itself stays private to you. Respondents only ever reach this endpoint.

### After changing the script

Push again, then publish a new version **on the same deployment** so the URL stays the same:

```bash
cd apps-script && clasp push
```

**Deploy → Manage deployments** → select the deployment → ✏️ **Edit** → **Version: New version** → **Deploy**.

> Creating a *new* deployment instead gives a different URL, and the website would need rebuilding with it.

---

## 5. Host the website on Cloudflare Pages

1. Push this repository to GitHub or GitLab.
2. In Cloudflare: **Workers & Pages → Create → Pages → Connect to Git**, and pick the repo.
3. Build settings:
   - **Build command**: `npm run build`
   - **Build output directory**: `dist`
4. **Environment variables** (Production, and Preview if you use it):
   - `VITE_APPS_SCRIPT_URL` = the `/exec` URL from step 4
   - `NODE_VERSION` = `22`
5. **Save and Deploy**.

The URL is baked in at build time. If you ever change `VITE_APPS_SCRIPT_URL`, run a new deployment in Cloudflare
(**Deployments → … → Retry deployment**).

---

## 6. Edit content in the Sheet, no redeploy needed

The site loads its content from the Sheet on every visit. It shows the built-in copy straight away and switches to the Sheet's content when it arrives, usually within 3–5 seconds. Anything already typed is kept. If the Sheet hasn't answered within 15 seconds, the built-in copy stays.

| Tab | What to edit |
|---|---|
| `Questions` | Deep talk questions. Give a new row the next id (`q16`, `q17`, …: always `q` + digits), the Thai and English text, and tick `active`. Untick `active` to retire a question instead of deleting it, so old answers still point at it. |
| `Prompts` | The lines the mascot types in Quick mode. Thai, English and an `active` tick. |
| `Names` | Words for random names. `type` is `adjective`, `animal` or `dessert`; animals and desserts also need an `emoji`. |
| `Settings` | `site_title`, `greeting_th`, `greeting_en`, `thanks_th`, `thanks_en`, and `notify_email`. |

A blank English cell falls back to Thai.

**Notifications**: every submission emails `notify_email`, or the script owner if it is blank.
The email holds the name, mode, Bangkok time and a link to the Sheet, never the message itself: open the Sheet to read it.

**Where answers land**:
- `Quick`: `timestamp | name | message | lang`
- `DeepTalk`: `timestamp | name | q1_id | q1_text | a1 | … | q4_id | q4_text | a4 | message | lang`

`q*_text` is the question exactly as the person saw it, in the language they used.

---

## 7. Optional: GitHub Pages instead

GitHub Pages serves the site from a sub-path, so build with the base path set:

```bash
VITE_APPS_SCRIPT_URL=https://script.google.com/macros/s/…/exec VITE_BASE=/anytime-feedback/ npm run build
```

Then publish `dist/`, for example with the official **Deploy to GitHub Pages** Actions workflow, with both variables set in the build step.

---

## Protection built in

- **Honeypot**: a hidden field that bots fill in. Such submissions get a fake "ok" and are never written.
- **Rate limit**: at most 30 submissions a minute across the whole site, because Apps Script cannot see visitor IPs.
- **Stored as typed**: every answer is written as plain text, so `=HYPERLINK(…)` stays text instead of a formula and `8/10` stays `8/10` instead of becoming a date.
- **Validation**: the same rules run in the browser and on the server (`apps-script/validate.js`).
- **30-second cooldown** in the browser after each successful send.
