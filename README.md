# Western Dance Association Calendar (online)

The newsletter calendar, saved online so it's the same on every computer, tablet and phone.
Anyone with the link can view it. Adding or changing events needs the editing passcode.

## What's in here

- `public/index.html` — the calendar page
- `src/worker.js` — the small program that saves and loads the events
- `wrangler.jsonc` — Cloudflare settings (already linked to the `wda-calendar-events` storage)

## One-time setup

1. **GitHub:** create a new repository named `wda-calendar` (Private is fine).
   Click **uploading an existing file** and drag in `public`, `src`, `wrangler.jsonc` and this README. Commit.
2. **Cloudflare:** Workers & Pages → **Create** → **Import a repository** → choose `wda-calendar` → **Deploy**.
   Leave the build settings as they are.
3. **Set the passcode:** open the new `wda-calendar` Worker → **Settings** → **Variables and Secrets** → **Add**.
   Type: **Secret**. Name: `EDIT_PASSCODE`. Value: the passcode you want. Save/Deploy.
4. Open the Worker's address (it ends in `.workers.dev`). Click **+ Add an event** and enter the passcode.

## Bringing over events from the file version

In the old file: **Settings & backup → Save backup file**.
In the online calendar: **Settings & backup → Open a backup file…** and choose that file.

## Handing it on

Give the next person the web address and the passcode. To change the passcode, edit `EDIT_PASSCODE` in Cloudflare.

## Safety net

Every day the calendar is saved, a dated copy is kept automatically for 90 days in Cloudflare storage (`backup-YYYY-MM-DD`).
