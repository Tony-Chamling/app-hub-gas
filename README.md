# App Hub (Google Apps Script)

One-stop launcher for all vkshahgroup apps — a phone-home-screen-style grid of
tiles. The app list lives in a Google Sheet, so adding/removing apps is just
editing a row (no redeploy).

## Files (paste into the Apps Script editor)

| File | Apps Script name |
|---|---|
| `Code.gs` | `Code.gs` |
| `Index.html` | `Index` (HTML file) |
| `JavaScript.html` | `JavaScript` (HTML file) |
| `css.html` | `css` (HTML file) |

`preview.html` and `V K Shah logo.png` are **local-only** (open the preview in a
browser to see the design) — do NOT paste them into Apps Script.

## The logo / icon

The **header logo** and the **browser-tab favicon** both come from a single
constant — `LOGO_URL` in `Code.gs` — a hosted PNG on imgbb
(`https://i.ibb.co/qMJ41rVF/Gemini-Generated-Image-1vtc2b1vtc2b1vtc.png`) of the
two-tone V, the gold arc, and the "V K SHAH" wordmark. It's a real URL (not a
giant base64 data URI), so it loads cleanly past the GAS sandbox. `doGet` passes
`LOGO_URL` into the page (`<img>` + `<link rel="icon">`) **and** sets the actual
browser-tab icon with `HtmlOutput.setFaviconUrl(LOGO_URL)` — the `<link>` alone
isn't enough because GAS serves the page inside a sandboxed iframe (the tab icon
is owned by Google's outer wrapper page). The `<head>` also carries a ~3 KB PNG
`apple-touch-icon` (a clean two-tone **V**) for iOS home screens. Trade-off:
because the logo is a hosted image, if that imgbb link ever goes away the header
logo and favicon disappear (the rest of the app is unaffected). The image is
wide, so in a browser tab it shows small/letterboxed.

It shows:
- **In the header** of the App Hub (top-left badge).
- **As the browser-tab icon** (the favicon) — works on computers.
- **As the phone home-screen icon** — *best effort.* Because Google Apps Script
  runs the page inside a sandboxed frame, phones don't reliably pick up a custom
  icon when you "Add to Home Screen"; some will show a generic Google icon
  instead.

To change the logo, edit the one `LOGO_URL` constant in `Code.gs` — the header
image, the `<link rel="icon">`, and the tab favicon all follow from it. (Brand
colours: navy `#1f3d6b`,
gold `#e9b53b`). The current artwork is kept locally as `gemini-logo.png` (the
older art is in `V K Shah logo.png`), and the home-screen icon in
`apple-touch-icon.png`, for reference.

## Deploy (same flow as the Compliance Checklist)

1. Create a new Google Sheet named **App Hub** (in the mis@vkshahgroup.com account).
2. Extensions → Apps Script. Delete the default code, add the files above.
3. In the editor, run `ping()` once → click **Allow** when the permission
   prompt appears. (Do this BEFORE deploying — same re-auth gotcha as the
   checklist app: an unauthorized scope makes the deployed page hang on load.)
4. Deploy → New deployment → Web app:
   - Execute as: **Me**
   - Who has access: **Anyone within vkshahgroup.com**
5. Copy the `/exec` URL — that's the link for the team.

On first run the script auto-creates the **Apps** sheet with starter rows.
**Replace `PASTE-CHECKLIST-EXEC-URL-HERE`** in the Compliance Checklist row
with the checklist's real `/exec` URL.

## Managing apps

Edit the **Apps** sheet (or tap **✏️ Manage apps** in the hub footer):

| Column | Meaning |
|---|---|
| Name | Tile label |
| URL | Full `https://…` link (use `/exec` URLs for GAS apps) |
| Icon | Any emoji (📊 ✅ 📁) |
| Color | Tile background, e.g. `#1e6b34` (blank = brand green) |
| Category | Section heading the tile appears under |
| Order | Lower number shows first within its category |
| Visible | `Yes` / `No` — `No` hides the tile without deleting it |
| Description | Optional; shown as tooltip and searchable |

Changes appear after a page reload — no redeploy.

## Put it on the phone home screen (acts like a real app)

- **Android (Chrome):** open the `/exec` URL → ⋮ menu → **Add to Home screen**.
- **iPhone (Safari):** open the `/exec` URL → Share → **Add to Home Screen**.

Each person should be signed in to their vkshahgroup.com Google account in
that browser, or the page will show a Google sign-in / access error.

## Updating the code later

Paste new code → bump `VERSION` in `Code.gs` → Deploy → **Manage deployments**
→ edit → **New version**. The footer shows the version, so you can confirm the
redeploy took effect. If the new code adds an API with a new OAuth scope, run
any function in the editor and re-authorize first (see checklist app notes).
