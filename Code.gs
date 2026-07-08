/**
 * APP HUB — one-stop launcher for all vkshahgroup apps.
 *
 * The app list lives in the "Apps" sheet (auto-created on first run), so adding,
 * removing, or reordering apps is just editing a row + reloading — no redeploy.
 *
 *   Apps : Name | URL | Icon | Color | Category | Order | Visible | Description
 *     Icon    — any emoji (📊 ✅ 📁 …); blank defaults to 🔗
 *     Color   — tile background hex, e.g. #1e6b34; blank = brand green
 *     Order   — number; lower shows first within its category
 *     Visible — Yes / No (No hides the tile without deleting the row)
 */

// ── Config (the only things you normally change) ────────────
var APPS_SHEET  = 'Apps';
var BRAND_GREEN = '#1e6b34';   // default tile colour + sheet-header fill (matches the checklist app)

// Header logo AND browser-tab favicon both use this one URL — change it here only.
var LOGO_URL = 'https://i.ibb.co/qMJ41rVF/Gemini-Generated-Image-1vtc2b1vtc2b1vtc.png';

// Bump on every paste — shown in the footer so you can confirm a redeploy took.
var VERSION = 'v1.6 — 13 Jun 2026';

// Apps-sheet schema — single source of truth for the columns.
var HEADERS = ['Name', 'URL', 'Icon', 'Color', 'Category', 'Order', 'Visible', 'Description'];
var COL = { NAME: 0, URL: 1, ICON: 2, COLOR: 3, CATEGORY: 4, ORDER: 5, VISIBLE: 6, DESC: 7 };

// ── Entry point ─────────────────────────────────────────────
function doGet() {
  ensureSheets_();

  var t = HtmlService.createTemplateFromFile('Index');
  // Inline the app list at render time → instant first paint, no second
  // round-trip. Escaping "<" keeps any "</script>" inside the data harmless.
  t.appsJson = JSON.stringify(getApps_()).replace(/</g, '\\u003c');
  t.sheetUrl = SpreadsheetApp.getActiveSpreadsheet().getUrl();
  t.logoUrl  = LOGO_URL;
  t.version  = VERSION;

  return t.evaluate()
    .setTitle('App Hub')
    // GAS serves the page in a sandboxed iframe, so the <link rel="icon"> in the
    // HTML is ignored for the browser tab — setFaviconUrl is the GAS-native way.
    .setFaviconUrl(LOGO_URL)
    .addMetaTag('viewport', 'width=device-width, initial-scale=1, viewport-fit=cover')
    .setXFrameOptionsMode(HtmlService.XFrameOptionsMode.ALLOWALL);
}

/** Inlines another HTML file (css / JavaScript) into the template. */
function include(filename) {
  return HtmlService.createHtmlOutputFromFile(filename).getContent();
}

// ── Sheet bootstrap ─────────────────────────────────────────
/** Creates the Apps sheet with headers + starter rows on first run. */
function ensureSheets_() {
  var ss = SpreadsheetApp.getActiveSpreadsheet();
  if (ss.getSheetByName(APPS_SHEET)) return;

  var s = ss.insertSheet(APPS_SHEET);
  s.appendRow(HEADERS);
  s.getRange(1, 1, 1, HEADERS.length)
    .setBackground(BRAND_GREEN).setFontColor('#ffffff').setFontWeight('bold');
  s.setFrozenRows(1);

  // Starter rows — replace the checklist URL with your real /exec link.
  s.appendRow(['Compliance Checklist', 'PASTE-CHECKLIST-EXEC-URL-HERE', '✅', BRAND_GREEN, 'Company Apps', 1, 'Yes', 'Daily compliance & task checklist']);
  s.appendRow(['Gmail',    'https://mail.google.com',              '✉️', '#d93025', 'Google', 1, 'Yes', '']);
  s.appendRow(['Drive',    'https://drive.google.com',             '📁', '#1a73e8', 'Google', 2, 'Yes', '']);
  s.appendRow(['Calendar', 'https://calendar.google.com',          '📅', '#188038', 'Google', 3, 'Yes', '']);
  s.appendRow(['Sheets',   'https://docs.google.com/spreadsheets', '📊', '#0f9d58', 'Google', 4, 'Yes', '']);

  s.setColumnWidth(COL.NAME + 1, 180);
  s.setColumnWidth(COL.URL  + 1, 320);
  s.setColumnWidth(COL.DESC + 1, 260);
}

// ── Data ────────────────────────────────────────────────────
/** Reads the Apps sheet → sorted array of the visible apps for the client. */
function getApps_() {
  var s = SpreadsheetApp.getActiveSpreadsheet().getSheetByName(APPS_SHEET);
  if (!s || s.getLastRow() < 2) return [];

  var rows = s.getRange(2, 1, s.getLastRow() - 1, HEADERS.length).getValues();
  var apps = rows.reduce(function (acc, r) {
    var name = String(r[COL.NAME]).trim();
    if (!name || !isVisible_(r[COL.VISIBLE])) return acc;
    acc.push({
      name:     name,
      url:      String(r[COL.URL]).trim(),
      icon:     String(r[COL.ICON]).trim()     || '🔗',
      color:    String(r[COL.COLOR]).trim()    || BRAND_GREEN,
      category: String(r[COL.CATEGORY]).trim() || 'Apps',
      order:    Number(r[COL.ORDER])           || 999,
      desc:     String(r[COL.DESC]).trim()
    });
    return acc;
  }, []);

  // Category (A→Z) → Order (low→high) → Name (A→Z).
  apps.sort(function (a, b) {
    return a.category.localeCompare(b.category)
        || a.order - b.order
        || a.name.localeCompare(b.name);
  });
  return apps;
}

/** A row is hidden when Visible is no / n / false / 0 — anything else shows. */
function isVisible_(value) {
  var v = String(value).trim().toLowerCase();
  return !(v === 'no' || v === 'n' || v === 'false' || v === '0');
}

// ── Health check ────────────────────────────────────────────
/** Run from the editor after a deploy: returns the live version + app count. */
function ping() {
  return { version: VERSION, apps: getApps_().length };
}
