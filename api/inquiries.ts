import { z } from "zod";

// Vercel Function behind the quote form. It hands each request to the Apps
// Script inside the enquiries Google Sheet (google/enquiries.gs), which saves a
// row and emails the trade desk. It answers 201 only after the row is saved, so
// buyers never see a success message for a request that went nowhere.

export const config = { maxDuration: 30 };

// Apps Script is often slow to start, so allow it most of the function's time.
const SCRIPT_TIMEOUT_MS = 25_000;
const MAX_BODY_BYTES = 20_000;
const LIMIT = { requests: 5, windowMs: 10 * 60 * 1000 };

const oneLine = (max: number) =>
  z
    .string()
    .trim()
    .max(max)
    .transform((s) => s.replace(/\s+/g, " "));

const inquirySchema = z
  .object({
    name: oneLine(120).pipe(z.string().min(2)),
    // Seven to fifteen digits, in any format. Blank only if there is an email.
    phone: oneLine(40)
      .pipe(
        z
          .string()
          .regex(/^(\D*\d){7,15}\D*$/)
          .or(z.literal("")),
      )
      .nullish(),
    email: z.string().trim().max(200).email().or(z.literal("")).nullish(),
    quantity: oneLine(120).nullish(),
    location: oneLine(200).nullish(),
    orderType: oneLine(80).nullish(),
    product: oneLine(120).nullish(),
    message: z.string().trim().min(2).max(5000),
    // Hidden from people. Only bots fill it in.
    website: z.string().max(0).nullish(),
  })
  .refine((d) => d.phone || d.email);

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

/**
 * `later` keeps work running after the buyer has their answer. With it, the
 * script is asked only to save the row first, and to send the emails afterwards.
 * Vercel has no such option here, so there the buyer waits for both.
 */
export async function handleInquiry(
  request: Request,
  later?: (work: Promise<unknown>) => void,
): Promise<Response> {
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

  const url = process.env.INQUIRY_SCRIPT_URL?.trim() ?? "";
  const secret = process.env.INQUIRY_SCRIPT_SECRET?.trim();
  if (!url.startsWith("https://script.google.com/") || !secret) {
    console.error(
      "INQUIRY_SCRIPT_URL or INQUIRY_SCRIPT_SECRET is missing or wrong, so quote requests cannot be saved.",
    );
    return reply(503, "Online requests are unavailable right now.");
  }

  const ip =
    request.headers.get("x-forwarded-for")?.split(",")[0].trim() || "unknown";
  if (overLimit(ip))
    return reply(429, "Too many requests. Please try again later.");

  const { website: _website, ...inquiry } = parsed.data;
  const ask = (saveOnly: boolean) =>
    askScript(url, { ...inquiry, secret, ...(saveOnly && { saveOnly }) });

  const failure = await ask(Boolean(later));
  if (failure) {
    console.error("Quote request was not saved:", failure);
    return reply(502, "The request could not be sent.");
  }
  later?.(
    (async () => {
      let problem = await ask(false);
      // After a timeout the script may still be working, so asking again could
      // send everything twice.
      if (problem && problem !== TIMED_OUT) problem = await ask(false);
      if (problem) console.error("Quote request saved, not emailed:", problem);
    })(),
  );
  return reply(201, "Sent.");
}

export const POST = (request: Request) => handleInquiry(request);

const TIMED_OUT = "TimeoutError";

/** Returns what went wrong, or null when the script did as it was asked. */
async function askScript(url: string, data: object): Promise<string | null> {
  try {
    // Apps Script answers through a redirect, which fetch follows.
    const response = await fetch(url, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(data),
      signal: AbortSignal.timeout(SCRIPT_TIMEOUT_MS),
    });
    // Google sends an HTML page, often with status 200, when the script can't run.
    const result = await response.json().catch(() => null);
    if (result?.ok === true) return null;
    return `${response.status} ${result?.error ?? "no valid answer from the script"}`;
  } catch (error) {
    return (error as Error).name;
  }
}
