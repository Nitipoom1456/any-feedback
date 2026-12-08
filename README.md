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

Push the code, then publish a new version **on the same deployment** so the URL stays the same:

```bash
make clasp-push
npx @google/clasp redeploy <DEPLOYMENT_ID> -d "what changed"
```

`<DEPLOYMENT_ID>` is the part of the `/exec` URL between `/macros/s/` and `/exec` (`npx @google/clasp deployments` lists it too).
Without `-V`, `redeploy` creates a new version and points the existing deployment at it.

In the editor instead: **Deploy → Manage deployments** → select the deployment → ✏️ **Edit** → **Version: New version** → **Deploy**.

> Creating a *new* deployment gives a different URL, and the website would need a new release with it.

The Apps Script side is never deployed from CI, so your clasp login (`~/.clasprc.json`) stays on your machine.

---

## 5. Host the website on Cloudflare Pages

Work happens on `main`. Every push and pull request runs **CI** (tests, build, `npm audit`).
Production changes only when you push a version tag: the **Release** workflow tests, builds and uploads `dist/` to Cloudflare Pages.

### One-time setup

1. **Cloudflare Pages project (Direct Upload)**
   - **Workers & Pages → Create → Pages → Upload assets**. Do not use *Connect to Git*, which deploys on every push.
   - Name the project (for example `any-feedback`) and upload a first build from your machine (`npm run build`, then the `dist` folder).
2. **Cloudflare API token**
   - **My Profile → API Tokens → Create Token → Custom token**.
   - Permission: **Account → Cloudflare Pages → Edit**. Account resources: only your account.
   - Note your **Account ID** (Workers & Pages overview, right-hand side).
3. **GitHub environment** — repository **Settings → Environments → New environment** `production`:
   - **Deployment branches and tags**: *Selected branches and tags* → add the tag rule `v*`.
   - **Environment secrets**: `CLOUDFLARE_API_TOKEN`, `CLOUDFLARE_ACCOUNT_ID`.
   - **Environment variables**: `VITE_APPS_SCRIPT_URL` (the `/exec` URL, public anyway) and `CLOUDFLARE_PAGES_PROJECT` (the project name from step 1).
4. **Protect release tags** — **Settings → Rules → Rulesets → New tag ruleset**, target `v*`, enable *Restrict deletions* and *Block force pushes*.
5. Turn on **Dependabot alerts** and **security updates** under **Settings → Code security**.

### Releasing

```bash
git push
make release VERSION=v1.0.0
```

`make release` refuses unless you are on a clean `main` that matches `origin/main` and the tag is new. It then runs the tests and build,
creates an annotated tag and pushes it. Follow the run under the repository's **Actions → Release**.

The Release workflow stops early if `VITE_APPS_SCRIPT_URL` or `CLOUDFLARE_PAGES_PROJECT` is missing, and before uploading it checks that the
built bundle really contains the Apps Script URL.

### Rolling back

Cloudflare: **Workers & Pages → your project → Deployments → … on an earlier deployment → Rollback to this deployment**.

### Changing the Apps Script URL

The URL is baked in at build time. Update the `VITE_APPS_SCRIPT_URL` environment variable in GitHub, then release a new version.

---

## 6. Edit content in the Sheet, no redeploy needed

The site loads its content from the Sheet on every visit. It shows a short loading screen while it asks the Sheet:

- If the Sheet answers within 2 seconds, the page opens straight onto the Sheet's content.
- Otherwise the page opens with the built-in copy and switches to the Sheet's content when it arrives. Anything already typed is kept.
- If the Sheet hasn't answered within 15 seconds, the built-in copy stays.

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
