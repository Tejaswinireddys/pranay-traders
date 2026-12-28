import { handleInquiry } from "../api/inquiries";

interface Context {
  waitUntil(work: Promise<unknown>): void;
}

interface Env {
  ASSETS: { fetch(request: Request): Promise<Response> };
}

// Cloudflare's static files ignore Range requests, and Safari (so every iPhone)
// refuses to play a video without them. This answers one range per request.
async function video(request: Request, env: Env): Promise<Response> {
  const full = await env.ASSETS.fetch(request);
  if (full.status !== 200) return full;
  const headers = new Headers(full.headers);
  headers.set("Accept-Ranges", "bytes");

  const range = /^bytes=(\d*)-(\d*)$/.exec(request.headers.get("range") ?? "");
  if (request.method !== "GET" || !range || !(range[1] || range[2]))
    return new Response(full.body, { headers });
  // "If-Range" with an old tag means the file changed, so send all of it.
  const ifRange = request.headers.get("if-range");
  if (ifRange && ifRange !== headers.get("etag"))
    return new Response(full.body, { headers });

  const data = await full.arrayBuffer();
  const size = data.byteLength;
  // "bytes=-500" asks for the last 500 bytes.
  const start = range[1]
    ? Number(range[1])
    : Math.max(0, size - Number(range[2]));
  const end =
    range[1] && range[2] ? Math.min(Number(range[2]), size - 1) : size - 1;
  if (start > end || start >= size) {
    headers.delete("Content-Length");
    headers.set("Content-Range", `bytes */${size}`);
    return new Response(null, { status: 416, headers });
  }
  headers.set("Content-Range", `bytes ${start}-${end}/${size}`);
  headers.set("Content-Length", String(end - start + 1));
  return new Response(data.slice(start, end + 1), { status: 206, headers });
}

// Cloudflare serves the static files itself and calls this Worker for the paths
// in "run_worker_first" in wrangler.jsonc: the quote form and the videos. A new
// route has to be added there too.
export default {
  async fetch(request: Request, env: Env, context: Context): Promise<Response> {
    const { pathname } = new URL(request.url);
    if (pathname.endsWith(".mp4")) return video(request, env);
    if (pathname !== "/api/inquiries") return env.ASSETS.fetch(request);
    if (request.method !== "POST")
      return Response.json(
        { message: "Method not allowed." },
        { status: 405, headers: { Allow: "POST" } },
      );

    // The form's rate limit reads x-forwarded-for, which visitors can fake.
    // Cloudflare sets cf-connecting-ip itself.
    const headers = new Headers(request.headers);
    headers.delete("x-forwarded-host");
    headers.set(
      "x-forwarded-for",
      request.headers.get("cf-connecting-ip") ?? "",
    );
    return handleInquiry(new Request(request, { headers }), (work) =>
      context.waitUntil(work),
    );
  },
};
