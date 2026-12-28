/**
 * Pranay Traders website enquiries.
 *
 * Lives inside the enquiries Google Sheet (Extensions > Apps Script). The
 * website posts each quote request here. It saves the row first, then emails
 * it to the account that owns the sheet.
 *
 * Run `setup` once before deploying. It prints the secret for Vercel.
 * After editing this code: Deploy > Manage deployments > Edit > New version.
 *
 * @OnlyCurrentDoc
 */

const TAB_NAME = "Enquiries";
const INBOX = "pranaytradersap@gmail.com";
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
    return { ref, emailed: false, url };
  } finally {
    lock.releaseLock();
  }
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
function markEmailed_(ref, status) {
  const sheet = enquirySheet_();
  const refs = sheet.getRange(1, REF_COLUMN, sheet.getLastRow(), 1).getValues();
  const index = refs.findIndex((row) => row[0] === ref);
  if (index > 0) sheet.getRange(index + 1, EMAILED_COLUMN).setValue(status);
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
