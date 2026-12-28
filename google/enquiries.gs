/**
 * Pranay Traders website enquiries.
 *
 * Lives inside the enquiries Google Sheet (Extensions > Apps Script). The
 * website posts each enquiry here. It saves the row first, then emails it to
 * the account that owns the sheet, then confirms receipt to the buyer.
 *
 * Run `setup` once before deploying. It prints the secret for Vercel.
 * After editing this code: Deploy > Manage deployments > Edit > New version.
 *
 * @OnlyCurrentDoc
 */

const TAB_NAME = "Enquiries";
const INBOX = "pranaytradersap@gmail.com";
// The address buyers see. Cloudflare forwards it to INBOX.
const PUBLIC_EMAIL = "contact@pranaytraders.com";
const HEADERS = [
  "Received", "Order type", "Product", "Name / company", "Phone / WhatsApp",
  "Email", "Quantity", "Destination", "Details", "Emailed", "Ref",
];
const FIELDS = [
  "orderType", "product", "name", "phone", "email", "quantity", "location", "message",
];
const EMAILED_COLUMN = HEADERS.indexOf("Emailed") + 1;
// Stays in the row if the emails are never attempted.
const NOT_EMAILED = "NO - not sent yet";
// Also starts with NO, so a row that gets stuck here still shows as a problem.
const EMAILING = "NO - sending now";
const REF_COLUMN = HEADERS.indexOf("Ref") + 1;
const REPEAT_WINDOW_MS = 60 * 60 * 1000;
// One of the tracking columns, found by its heading. Tracking.gs adds it.
const REPLY_HEADER = "Auto-reply";
// More tracking columns, filled in once when a new row is saved.
const NEW_ROW_VALUES = { "Status": "New", "Source": "Website" };
const REPLY_GAP_MS = 24 * 60 * 60 * 1000;
// Google allows a free account about 100 recipients a day. These are kept back
// for the emails to us, which matter more than the replies to buyers.
const REPLY_RESERVE = 50;

function setup() {
  const properties = PropertiesService.getScriptProperties();
  const sheet = enquirySheet_();

  // Prove on the real sheet that a buyer's text can't run as a formula.
  const samples = ["=1+1", "+919900000000", "-5", "@test", "007"];
  const range = nextRow_(sheet).offset(0, 0, 1, samples.length);
  try {
    range.setValues([samples.map(asText_)]);
    SpreadsheetApp.flush();
    const shown = range.getDisplayValues()[0];
    if (range.getFormulas()[0].join("") || shown.join("|") !== samples.join("|")) {
      throw new Error("Text check failed. Do not deploy. The cells showed: " + shown.join(" | "));
    }
  } finally {
    range.clearContent();
  }

  MailApp.sendEmail(INBOX, "Website enquiries: test email", "The enquiry sheet can send email.");

  let secret = properties.getProperty("SECRET");
  if (!secret) {
    secret = (Utilities.getUuid() + Utilities.getUuid()).replace(/-/g, "");
    properties.setProperty("SECRET", secret);
  }
  console.log("All checks passed. INQUIRY_SCRIPT_SECRET for Vercel:\n" + secret);
}

function doPost(event) {
  let data;
  try {
    data = JSON.parse(event.postData.contents);
  } catch (error) {
    return respond_({ ok: false, error: "unreadable" });
  }
  const secret = PropertiesService.getScriptProperties().getProperty("SECRET");
  if (!secret || data.secret !== secret) return respond_({ ok: false, error: "secret" });

  let saved;
  try {
    saved = save_(data);
  } catch (error) {
    console.error("Enquiry was not saved: " + error);
    return respond_({ ok: false, error: "save" });
  }

  // The website asks for this first, so the buyer isn't kept waiting for the
  // emails. It then sends the same enquiry again without it, and save_ finds the
  // row that is already there.
  if (data.saveOnly) return respond_({ ok: true });

  let mine;
  try {
    mine = claimEmail_(saved.ref);
  } catch (error) {
    // Nothing was sent, so the website may safely ask again.
    console.error("Enquiry saved but not emailed yet: " + error);
    return respond_({ ok: false, error: "busy" });
  }

  // The enquiry is safe from here on, so a failed email must not fail the request.
  if (mine) {
    let status = "Yes";
    try {
      email_(data, saved.url);
    } catch (error) {
      console.error("Enquiry saved but not emailed: " + error);
      status = "NO - email failed";
    }
    try {
      markEmailed_(saved.ref, status);
    } catch (error) {
      console.error("Email status was not recorded: " + error);
    }
  }
  try {
    reply_(data, saved.ref);
  } catch (error) {
    console.error("Automatic reply failed: " + error);
  }
  return respond_({ ok: true });
}

function save_(data) {
  const lock = LockService.getScriptLock();
  lock.waitLock(10000);
  try {
    const sheet = enquirySheet_();
    const url = SpreadsheetApp.getActiveSpreadsheet().getUrl();
    const values = FIELDS.map((field) => String(data[field] || ""));

    // A buyer who presses Send again after a slow reply should not make a second row.
    const digest = hash_(JSON.stringify(values));
    const earlier = findRepeat_(sheet, digest);
    if (earlier) return { ref: earlier, url };

    const now = new Date();
    const ref = digest + "-" + now.getTime().toString(36);
    const range = nextRow_(sheet);
    range.setValues([[now].concat(values.map(asText_), [NOT_EMAILED, asText_(ref)])]);
    SpreadsheetApp.flush();
    if (range.getFormulas()[0].join("")) {
      range.clearContent();
      throw new Error("a value was read as a formula");
    }
    startTracking_(sheet, range);
    return { ref, url };
  } finally {
    lock.releaseLock();
  }
}

/** The enquiry is already saved, so nothing that goes wrong here may stop it. */
function startTracking_(sheet, range) {
  Object.keys(NEW_ROW_VALUES).forEach((heading) => {
    try {
      const column = columnOf_(sheet, heading);
      if (!column) return;
      range.offset(0, column - 1, 1, 1).setValue(NEW_ROW_VALUES[heading]);
      SpreadsheetApp.flush(); // Makes a refused value fail here, not later.
    } catch (error) {
      console.error(heading + " was not filled in: " + error);
    }
  });
}

function findRepeat_(sheet, digest) {
  const last = sheet.getLastRow();
  if (last < 2) return null;
  const first = Math.max(2, last - 99);
  const rows = sheet.getRange(first, 1, last - first + 1, HEADERS.length).getValues();
  const match = rows.find((row) => {
    const [rowDigest, time] = String(row[REF_COLUMN - 1]).split("-");
    return rowDigest === digest && Date.now() - parseInt(time, 36) < REPEAT_WINDOW_MS;
  });
  return match ? String(match[REF_COLUMN - 1]) : null;
}

/** Looks the row up again, because someone may have sorted the sheet meanwhile. */
function rowOf_(sheet, ref) {
  const refs = sheet.getRange(1, REF_COLUMN, sheet.getLastRow(), 1).getValues();
  return refs.findIndex((row) => row[0] === ref) + 1;
}

/** Decides under the lock, so the same enquiry arriving twice is emailed once. */
function claimEmail_(ref) {
  const lock = LockService.getScriptLock();
  lock.waitLock(10000);
  try {
    const sheet = enquirySheet_();
    const row = rowOf_(sheet, ref);
    // A row deleted meanwhile can't be claimed, but the enquiry must still reach us.
    if (row < 2) return true;
    const cell = sheet.getRange(row, EMAILED_COLUMN);
    if (cell.getValue() === "Yes" || cell.getValue() === EMAILING) return false;
    cell.setValue(EMAILING);
    SpreadsheetApp.flush();
    return true;
  } finally {
    lock.releaseLock();
  }
}

function markEmailed_(ref, status) {
  const sheet = enquirySheet_();
  const row = rowOf_(sheet, ref);
  if (row > 1) sheet.getRange(row, EMAILED_COLUMN).setValue(status);
}

/**
 * Tells the buyer that the enquiry arrived. Anyone can type someone else's
 * address into the form, so this repeats nothing they wrote except a plain name,
 * and writes to one address at most once a day.
 */
function reply_(data, ref) {
  const email = String(data.email || "").trim().toLowerCase();
  const status = claimReply_(email, ref);
  if (status !== "Sending") return;
  let result = "Sent";
  try {
    const name = greetingName_(data.name);
    const text = [
      name ? "Hello " + name + "," : "Hello,",
      "Thank you for contacting Pranay Traders. We have received your enquiry and will reply to you personally.",
      "Your reference: " + ref.split("-")[1].toUpperCase(),
      "If it's urgent, reply to this email or message us on WhatsApp: +91 99486 82259.",
      "Pranay Traders, Hardwood Charcoal",
    ];
    MailApp.sendEmail({
      to: email,
      name: "Pranay Traders",
      cc: PUBLIC_EMAIL,
      replyTo: PUBLIC_EMAIL,
      subject: "We received your enquiry \u2013 Pranay Traders",
      body: text.join("\n\n"),
      htmlBody: replyHtml_(text),
      inlineImages: {
        logo: Utilities.newBlob(Utilities.base64Decode(LOGO_PNG), "image/png", "pranay-traders.png"),
      },
    });
  } catch (error) {
    console.error("Automatic reply was not sent: " + error);
    result = "NO - failed";
  }
  const sheet = enquirySheet_();
  const row = rowOf_(sheet, ref);
  const column = columnOf_(sheet, REPLY_HEADER);
  if (row > 1 && column) sheet.getRange(row, column).setValue(result);
}

/** The same words as the plain text, under the logo. */
function replyHtml_(paragraphs) {
  const escaped = (text) => text.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
  return '<div style="max-width:560px;font-family:Arial,sans-serif;font-size:15px;line-height:1.5">' +
    '<img src="cid:logo" width="88" height="88" alt="Pranay Traders" style="display:block;margin-bottom:16px">' +
    paragraphs.map((text) => '<p style="margin:0 0 14px">' + escaped(text) + "</p>").join("") +
    "</div>";
}

/** Decides under the lock, so two enquiries at once can't both write to one address. */
function claimReply_(email, ref) {
  const lock = LockService.getScriptLock();
  lock.waitLock(5000);
  try {
    const sheet = enquirySheet_();
    const column = columnOf_(sheet, REPLY_HEADER);
    const row = rowOf_(sheet, ref);
    // Without the column no reply is sent, as it could not be recorded.
    if (row < 2 || !column) return "";
    const cell = sheet.getRange(row, column);
    if (cell.getValue() !== "") return ""; // Already handled, so this is a repeat.

    let status = "Sending";
    if (!email) {
      status = "No email given";
    } else if (!/^[^\s@,;<>"]+@[^\s@,;<>"]+$/.test(email)) {
      status = "Skipped: bad address";
    } else if (repliedRecently_(sheet, column, email)) {
      status = "Skipped: repeat";
    } else if (MailApp.getRemainingDailyQuota() <= REPLY_RESERVE) {
      status = "Skipped: daily limit";
    }
    cell.setValue(status);
    SpreadsheetApp.flush();
    return status;
  } finally {
    lock.releaseLock();
  }
}

function repliedRecently_(sheet, column, email) {
  const rows = sheet.getRange(2, 1, sheet.getLastRow() - 1, column).getValues();
  const emailIndex = HEADERS.indexOf("Email");
  return rows.some((row) =>
    String(row[emailIndex]).trim().toLowerCase() === email &&
    (row[column - 1] === "Sent" || row[column - 1] === "Sending") &&
    Date.now() - new Date(row[0]).getTime() < REPLY_GAP_MS);
}

/** 0 when the heading is missing. */
function columnOf_(sheet, heading) {
  const headings = sheet.getRange(1, 1, 1, sheet.getLastColumn()).getValues()[0];
  return headings.indexOf(heading) + 1;
}

/** A name safe to put in an email, or "" when it could carry a link or a message. */
function greetingName_(value) {
  const name = String(value || "").replace(/\s+/g, " ").trim();
  const plain = /^[\p{L}\p{M}][\p{L}\p{M} .,&'()-]*$/u.test(name);
  const link = /\.\p{L}{2,}/u.test(name) || /\b(www|https?)\b/i.test(name);
  return plain && !link && name.length <= 60 && name.split(" ").length <= 6 ? name : "";
}

function email_(data, url) {
  const line = (label, value) => label + ": " + (value || "not given");
  const message = {
    to: INBOX,
    name: "Pranay Traders website",
    // One fixed prefix, so a single Gmail filter catches every enquiry.
    subject: "[Website enquiry] " + kind_(data) + ": " + data.name,
    body: [
      line("Name / company", data.name),
      line("Phone / WhatsApp", data.phone),
      line("Email", data.email),
      line("Order type", data.orderType),
      line("Product", data.product),
      line("Quantity", data.quantity),
      line("Destination", data.location),
      "",
      data.message,
      "",
      "All enquiries: " + url,
    ].join("\n"),
  };
  if (data.email) message.replyTo = data.email;
  MailApp.sendEmail(message);
}

/** Quotes come with a product. For anything else, orderType says what it is about. */
function kind_(data) {
  if (!data.product) return data.orderType || "Message";
  return /^Export/.test(data.orderType) ? "Export quote" : "Domestic quote";
}

function enquirySheet_() {
  const book = SpreadsheetApp.getActiveSpreadsheet();
  const sheet = book.getSheetByName(TAB_NAME) || book.insertSheet(TAB_NAME, 0);
  if (sheet.getLastRow() === 0) {
    sheet.getRange(1, 1, 1, HEADERS.length).setValues([HEADERS]).setFontWeight("bold");
    sheet.setFrozenRows(1);
  }
  return sheet;
}

/** The first empty row, adding one when the sheet is full. */
function nextRow_(sheet) {
  const last = sheet.getLastRow();
  if (last >= sheet.getMaxRows()) sheet.insertRowsAfter(sheet.getMaxRows(), 1);
  return sheet.getRange(last + 1, 1, 1, HEADERS.length);
}

/** A leading apostrophe makes Sheets keep the value as text and hides the mark. */
function asText_(value) {
  return value === "" ? "" : "'" + value;
}

function hash_(text) {
  return Utilities.computeDigest(Utilities.DigestAlgorithm.SHA_256, text, Utilities.Charset.UTF_8)
    .slice(0, 8)
    .map((byte) => ((byte + 256) % 256).toString(16).padStart(2, "0"))
    .join("");
}

function respond_(result) {
  return ContentService.createTextOutput(JSON.stringify(result))
    .setMimeType(ContentService.MimeType.JSON);
}

// The round logo at 176 x 176, kept here so the email needs no outside link.
const LOGO_PNG =
  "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";
