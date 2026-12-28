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

  // The enquiry is safe from here on, so a failed email must not fail the request.
  if (!saved.emailed) {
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
    if (earlier) return { ref: earlier.ref, emailed: earlier.emailed, url };

    const now = new Date();
    const ref = digest + "-" + now.getTime().toString(36);
    const range = nextRow_(sheet);
    range.setValues([[now].concat(values.map(asText_), ["", asText_(ref)])]);
    SpreadsheetApp.flush();
    if (range.getFormulas()[0].join("")) {
      range.clearContent();
      throw new Error("a value was read as a formula");
    }
    startTracking_(sheet, range);
    return { ref, emailed: false, url };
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
  if (!match) return null;
  return { ref: String(match[REF_COLUMN - 1]), emailed: match[EMAILED_COLUMN - 1] === "Yes" };
}

/** Looks the row up again, because someone may have sorted the sheet meanwhile. */
function rowOf_(sheet, ref) {
  const refs = sheet.getRange(1, REF_COLUMN, sheet.getLastRow(), 1).getValues();
  return refs.findIndex((row) => row[0] === ref) + 1;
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
    MailApp.sendEmail({
      to: email,
      name: "Pranay Traders",
      cc: PUBLIC_EMAIL,
      replyTo: PUBLIC_EMAIL,
      subject: "We received your enquiry \u2013 Pranay Traders",
      body: [
        name ? "Hello " + name + "," : "Hello,",
        "",
        "Thank you for contacting Pranay Traders. We have received your enquiry and will reply to you personally.",
        "",
        "Your reference: " + ref.split("-")[1].toUpperCase(),
        "",
        "If it's urgent, reply to this email or message us on WhatsApp: +91 99486 82259.",
        "",
        "Pranay Traders, Hardwood Charcoal",
      ].join("\n"),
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
