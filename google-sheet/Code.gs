/**
 * Booking enquiries → Google Sheet
 * ------------------------------------------------------------
 * Paste this into Extensions → Apps Script of your Google Sheet,
 * then Deploy → New deployment → Web app (see README.md).
 *
 * Every enquiry from the website becomes one row. The last columns
 * (Status, Follow-up on, Quoted ₹, Remarks) are for you to fill in
 * by hand as you follow up.
 */

const SHEET_NAME = 'Enquiries';

// The spreadsheet enquiries go into. Leave '' if this script was created from
// inside the sheet (Extensions → Apps Script); then it uses that sheet.
const SPREADSHEET_ID = '13kBZY7vvE_mWkd-fP0Mor0z6xRrJCd0O1qcf7pzFEq8';

function book_() {
  return SPREADSHEET_ID ? SpreadsheetApp.openById(SPREADSHEET_ID) : SpreadsheetApp.getActive();
}

// Optional: get an email for every new enquiry. Leave '' to turn off.
const NOTIFY_EMAIL = '';

const COLUMNS = [
  ['Received',        p => new Date()],
  ['Ref',             p => p.ref],
  ['Name',            p => p.name],
  ['Phone',           p => p.phone],
  ['Prefers',         p => p.contactPref],
  ['Event date',      p => p.eventDate],
  ['Ready by',        p => p.readyBy],
  ['Occasion',        p => p.occasion],
  ['Package',         p => p.package],
  ['People',          p => Number(p.people) || p.people],
  ['Location',        p => p.locationType],
  ['Address / venue', p => p.address],
  ['Add-ons',         p => p.addons],
  ['Estimate',        p => p.estimate],
  ['Notes',           p => p.notes],
  ['WhatsApp',        p => waLink(p)],
  // ---- manual follow-up columns ----
  ['Status',          p => 'New'],
  ['Follow-up on',    p => ''],
  ['Quoted ₹',        p => ''],
  ['Remarks',         p => ''],
];

const STATUSES = ['New', 'Contacted', 'Quote sent', 'Advance paid', 'Completed', 'Not interested'];

function doPost(e) {
  const lock = LockService.getScriptLock();
  lock.waitLock(20000);
  try {
    const p = (e && e.parameter) || {};
    if (p.website) return ok_('ignored'); // honeypot
    if (!p.name || !p.phone) return ok_('missing fields');

    const sheet = getSheet_();
    const row = COLUMNS.map(([, fn]) => clean_(fn(p)));
    sheet.appendRow(row);

    const r = sheet.getLastRow();
    sheet.getRange(r, 1).setNumberFormat('dd mmm yyyy, h:mm am/pm');
    const wa = COLUMNS.findIndex(c => c[0] === 'WhatsApp') + 1;
    sheet.getRange(r, wa).setFormula('=HYPERLINK("' + waLink(p) + '","Message")');

    if (NOTIFY_EMAIL) {
      MailApp.sendEmail({
        to: NOTIFY_EMAIL,
        subject: 'New booking enquiry · ' + p.name + ' · ' + p.eventDate,
        body: COLUMNS.slice(1, 15).map(([h, fn]) => h + ': ' + (fn(p) || '—')).join('\n') +
              '\n\nOpen sheet: ' + book_().getUrl(),
      });
    }
    return ok_('saved');
  } finally {
    lock.releaseLock();
  }
}

// Run this once from the editor (select "authorize" and press Run) to grant access.
function authorize() {
  Logger.log('Connected to: ' + book_().getName());
}

// Visiting the web-app URL in a browser shows this, handy to check the deployment.
function doGet() {
  return ok_('Booking endpoint is live.');
}

function getSheet_() {
  const ss = book_();
  let sh = ss.getSheetByName(SHEET_NAME);
  if (!sh) sh = ss.insertSheet(SHEET_NAME);
  if (sh.getLastRow() === 0) setup_(sh);
  return sh;
}

/** Header row, frozen, coloured status dropdown. Runs once automatically. */
function setup_(sh) {
  const headers = COLUMNS.map(c => c[0]);
  sh.appendRow(headers);
  sh.setFrozenRows(1);
  sh.getRange(1, 1, 1, headers.length)
    .setFontWeight('bold').setBackground('#0e2433').setFontColor('#f3f0e8');

  const col = h => headers.indexOf(h) + 1;
  const statusRange = sh.getRange(2, col('Status'), 1000);
  statusRange.setDataValidation(SpreadsheetApp.newDataValidation().requireValueInList(STATUSES, true).build());
  sh.getRange(2, col('Follow-up on'), 1000).setDataValidation(SpreadsheetApp.newDataValidation().requireDate().build())
    .setNumberFormat('dd mmm yyyy');

  const colours = { 'New': '#fde8c8', 'Contacted': '#dce7e3', 'Quote sent': '#cfe0ee', 'Advance paid': '#c9e7cf', 'Completed': '#e6e6e6', 'Not interested': '#f3d1cc' };
  const rules = Object.keys(colours).map(s =>
    SpreadsheetApp.newConditionalFormatRule().whenTextEqualTo(s).setBackground(colours[s]).setRanges([statusRange]).build());
  // highlight follow-ups that are due today or overdue
  const fu = sh.getRange(2, col('Follow-up on'), 1000);
  const L = String.fromCharCode(64 + col('Follow-up on'));
  rules.push(SpreadsheetApp.newConditionalFormatRule()
    .whenFormulaSatisfied('=AND($' + L + '2<>"",$' + L + '2<=TODAY())')
    .setBackground('#f3d1cc').setBold(true).setRanges([fu]).build());
  sh.setConditionalFormatRules(rules);
  sh.setColumnWidths(1, headers.length, 130);
  sh.setColumnWidth(col('Address / venue'), 220);
  sh.setColumnWidth(col('Notes'), 240);
}

function waLink(p) {
  const n = String(p.phone || '').replace(/\D/g, '');
  const first = String(p.name || '').split(' ')[0];
  const msg = 'Hi ' + first + ', this is Tanya. Thank you for your enquiry (' + (p.ref || '') + ') for ' + (p.eventDate || 'your event') + '.';
  return 'https://wa.me/' + n + '?text=' + encodeURIComponent(msg);
}

// Stop values like "=SUM(...)" from being run as formulas.
function clean_(v) {
  if (typeof v === 'string' && /^[=+\-@]/.test(v)) return "'" + v;
  return v;
}

function ok_(msg) {
  return ContentService.createTextOutput(JSON.stringify({ ok: true, msg: msg })).setMimeType(ContentService.MimeType.JSON);
}
