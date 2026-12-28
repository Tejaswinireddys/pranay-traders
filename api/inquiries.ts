import nodemailer from "nodemailer";
import { z } from "zod";

// Vercel Function behind the quote form. It emails each request to the trade
// desk inbox and answers 201 only after the mail server has accepted it, so
// buyers never see a success message for a request that went nowhere.

const INBOX = "pranaytradersap@gmail.com";
const MAX_BODY_BYTES = 20_000;
const LIMIT = { requests: 5, windowMs: 10 * 60 * 1000 };

const oneLine = (max: number) =>
  z
    .string()
    .trim()
    .max(max)
    .transform((s) => s.replace(/\s+/g, " "));

const inquirySchema = z.object({
  name: oneLine(120).pipe(z.string().min(2)),
  phone: oneLine(40).pipe(z.string().min(6)),
  email: z.string().trim().max(200).email().or(z.literal("")).nullish(),
  quantity: oneLine(120).nullish(),
  location: oneLine(200).nullish(),
  message: z.string().trim().min(2).max(5000),
  // Hidden from people. Only bots fill it in.
  website: z.string().max(0).nullish(),
});

// Per instance, so a brake on casual abuse rather than a hard limit.
const recent = new Map<string, number[]>();

function overLimit(ip: string): boolean {
  const now = Date.now();
  recent.forEach((times, key) => {
    if (now - times[times.length - 1] > LIMIT.windowMs) recent.delete(key);
  });
  const times = (recent.get(ip) ?? []).filter((t) => now - t < LIMIT.windowMs);
  if (times.length >= LIMIT.requests) return true;
  recent.set(ip, [...times, now]);
  return false;
}

const reply = (status: number, message: string) =>
  Response.json({ message }, { status });

export async function POST(request: Request): Promise<Response> {
  const origin = request.headers.get("origin");
  const host =
    request.headers.get("x-forwarded-host") ?? request.headers.get("host");
  if (origin && host && URL.canParse(origin) && new URL(origin).host !== host) {
    return reply(403, "Requests from other sites are not accepted.");
  }

  const body = await request.text();
  if (body.length > MAX_BODY_BYTES)
    return reply(413, "The request is too long.");
  let json: unknown;
  try {
    json = JSON.parse(body);
  } catch {
    return reply(400, "The request could not be read.");
  }
  const parsed = inquirySchema.safeParse(json);
  if (!parsed.success)
    return reply(400, "Please check the form and try again.");

  const user = process.env.SMTP_USER?.trim() || INBOX;
  // Google shows app passwords in groups of four; the spaces are not part of it.
  const pass = process.env.SMTP_PASSWORD?.replace(/\s+/g, "");
  if (!pass) {
    console.error(
      "SMTP_PASSWORD is not set, so quote requests cannot be emailed.",
    );
    return reply(503, "Online requests are unavailable right now.");
  }

  const ip =
    request.headers.get("x-forwarded-for")?.split(",")[0].trim() || "unknown";
  if (overLimit(ip))
    return reply(429, "Too many requests. Please try again later.");

  const { name, phone, email, quantity, location, message } = parsed.data;
  const text = [
    `Name / company: ${name}`,
    `Phone / WhatsApp: ${phone}`,
    `Email: ${email || "not given"}`,
    `Quantity: ${quantity || "not given"}`,
    `Destination: ${location || "not given"}`,
    "",
    message,
    "",
    "Sent from the quote form on the Pranay Traders website.",
  ].join("\n");

  const port = Number(process.env.SMTP_PORT) || 465;
  const transport = nodemailer.createTransport({
    host: process.env.SMTP_HOST?.trim() || "smtp.gmail.com",
    port,
    secure: port === 465,
    requireTLS: port !== 465,
    auth: { user, pass },
    connectionTimeout: 8000,
    greetingTimeout: 8000,
    socketTimeout: 12000,
  });

  try {
    await transport.sendMail({
      from: { name: "Pranay Traders website", address: user },
      to: INBOX,
      replyTo: email || undefined,
      subject: `Charcoal quote request from ${name}`,
      text,
    });
  } catch (error) {
    // The code says what went wrong without logging the buyer's details.
    const { code, responseCode } = error as {
      code?: string;
      responseCode?: number;
    };
    console.error(
      "Quote request was not accepted for delivery:",
      code,
      responseCode,
    );
    return reply(502, "The request could not be sent.");
  }
  return reply(201, "Sent.");
}
