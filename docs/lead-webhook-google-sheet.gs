/**
 * Aureum website leads → Google Sheet (+ optional email alert to sales)
 *
 * Setup (about 5 minutes, see docs/LEADS_SETUP.md for screenshots-free steps):
 * 1. Create a Google Sheet, e.g. "Aureum Website Leads".
 * 2. Extensions → Apps Script. Delete the sample code and paste this whole file.
 * 3. Change SECRET below to a long random phrase. Put the SAME phrase in Vercel as LEAD_WEBHOOK_SECRET.
 * 4. Optional: put sales email addresses in NOTIFY_EMAILS to get an email for every lead.
 * 5. Deploy → New deployment → type "Web app"; Execute as: Me; Who has access: Anyone. Authorise when asked.
 * 6. Copy the Web app URL (ends in /exec) into Vercel as LEAD_WEBHOOK_URL, then redeploy the site.
 * 7. Send one test lead from the website and check it appears in the sheet.
 *
 * After editing this script later, use Deploy → Manage deployments → Edit → Version: New version,
 * so the same /exec URL keeps working.
 */

const SECRET = 'CHANGE-ME-to-a-long-random-phrase';
const SHEET_NAME = 'Website Leads';
const NOTIFY_EMAILS = ''; // e.g. 'sales@aureummall.info, marketing@aureummall.info'

const COLUMNS = [
  ['submittedAt', 'Submitted (UTC)'],
  ['fullName', 'Name'],
  ['phone', 'Phone / WhatsApp'],
  ['email', 'Email'],
  ['propertyInterest', 'Interested in'],
  ['intent', 'Request type'],
  ['message', 'Message'],
  ['utmSource', 'UTM source'],
  ['utmMedium', 'UTM medium'],
  ['utmCampaign', 'UTM campaign'],
  ['utmContent', 'UTM content'],
  ['utmTerm', 'UTM term'],
  ['gclid', 'Google click ID'],
  ['fbclid', 'Facebook click ID'],
  ['landingPage', 'Landing page'],
  ['pageUrl', 'Form page'],
  ['referrer', 'Referrer'],
  ['ip', 'IP'],
  ['userAgent', 'Browser'],
  ['leadId', 'Lead ID'],
  ['city', 'City'],
  ['budget', 'Budget range'],
  ['source', 'Source URL'],
  ['clientTimestamp', 'Client timestamp'],
];

function doPost(e) {
  let data;
  try {
    data = JSON.parse(e.postData.contents);
  } catch (err) {
    return json_({ ok: false, error: 'bad_json' });
  }
  if (SECRET && data.secret !== SECRET) return json_({ ok: false, error: 'bad_secret' });

  const lock = LockService.getScriptLock();
  lock.waitLock(20000);
  try {
    // The website asks for a one-hour duplicate check on consultation-popup leads. Keeping it here means
    // it still works after the website restarts or runs on more than one server.
    if (data.dedupeWindowSeconds && data.phone) {
      const cache = CacheService.getScriptCache();
      const key = 'lead-phone:' + String(data.phone).replace(/[^0-9+]/g, '');
      if (cache.get(key)) return json_({ ok: true, duplicate: true });
      cache.put(key, '1', Math.min(Number(data.dedupeWindowSeconds) || 3600, 21600));
    }
    const sheet = getSheet_();
    // Leading apostrophe keeps phone numbers like +92300… as text instead of turning them into formulas/numbers.
    const row = COLUMNS.map(([key]) => {
      const value = data[key] == null ? '' : String(data[key]);
      return key === 'phone' || /^[=+\-@]/.test(value) ? "'" + value : value;
    });
    sheet.appendRow(row);
  } finally {
    lock.releaseLock();
  }

  if (NOTIFY_EMAILS) {
    try {
      const subject = 'New website lead: ' + (data.fullName || '') + ' (' + (data.propertyInterest || '') + ')';
      const body = COLUMNS.filter(([key]) => data[key]).map(([key, label]) => label + ': ' + data[key]).join('\n');
      MailApp.sendEmail(NOTIFY_EMAILS, subject, body);
    } catch (err) {
      // The lead is already saved; a failed email must not lose it.
    }
  }
  return json_({ ok: true });
}

function doGet() {
  return json_({ ok: true, service: 'aureum-leads' });
}

function getSheet_() {
  const ss = SpreadsheetApp.getActiveSpreadsheet();
  let sheet = ss.getSheetByName(SHEET_NAME);
  if (!sheet) sheet = ss.insertSheet(SHEET_NAME);
  const headers = COLUMNS.map(([, label]) => label);
  if (sheet.getLastRow() === 0) {
    sheet.appendRow(headers);
  } else {
    // Existing sheets keep their rows; new popup columns are appended to the header.
    sheet.getRange(1, 1, 1, headers.length).setValues([headers]);
  }
  sheet.setFrozenRows(1);
  sheet.getRange(1, 1, 1, headers.length).setFontWeight('bold');
  return sheet;
}

function json_(obj) {
  return ContentService.createTextOutput(JSON.stringify(obj)).setMimeType(ContentService.MimeType.JSON);
}
