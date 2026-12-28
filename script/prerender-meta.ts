import { readFile, writeFile } from "node:fs/promises";
import path from "node:path";
import { NOT_FOUND, PAGES, SITE_URL, type PageMeta } from "../shared/pages";

const escapeHtml = (s: string) =>
  s
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");

function replaceOnce(html: string, pattern: RegExp, value: string): string {
  if (!pattern.test(html)) throw new Error(`index.html is missing ${pattern}`);
  return html.replace(
    pattern,
    (_match, before: string, after: string) => before + value + after,
  );
}

function withMeta(
  template: string,
  route: string | null,
  meta: PageMeta,
): string {
  const title = escapeHtml(meta.title);
  const description = escapeHtml(meta.description);
  let html = replaceOnce(template, /(<title>)[^<]*(<\/title>)/, title);
  html = replaceOnce(
    html,
    /(<meta\s+name="description"\s+content=")[^"]*(")/,
    description,
  );
  for (const [attr, prefix] of [
    ["property", "og"],
    ["name", "twitter"],
  ]) {
    html = replaceOnce(
      html,
      new RegExp(`(<meta\\s+${attr}="${prefix}:title"\\s+content=")[^"]*(")`),
      title,
    );
    html = replaceOnce(
      html,
      new RegExp(
        `(<meta\\s+${attr}="${prefix}:description"\\s+content=")[^"]*(")`,
      ),
      description,
    );
  }
  if (route) {
    const url = SITE_URL + route;
    html = replaceOnce(html, /(<link\s+rel="canonical"\s+href=")[^"]*(")/, url);
    html = replaceOnce(
      html,
      /(<meta\s+property="og:url"\s+content=")[^"]*(")/,
      url,
    );
  } else {
    html = html.replace(/\s*<link\s+rel="canonical"[^>]*>/, "");
  }
  if (meta.noindex)
    html = replaceOnce(
      html,
      /(<meta\s+name="robots"\s+content=")[^"]*(")/,
      "noindex",
    );
  return html;
}

/**
 * Writes one HTML file per page so crawlers and link previews see the right
 * title without running JavaScript, and a 404.html that static hosts serve
 * with a real 404 status.
 */
export async function prerenderMeta(outDir: string) {
  const template = await readFile(path.join(outDir, "index.html"), "utf-8");
  for (const [route, meta] of Object.entries(PAGES)) {
    const file = route === "/" ? "index.html" : `${route.slice(1)}.html`;
    await writeFile(path.join(outDir, file), withMeta(template, route, meta));
  }
  await writeFile(
    path.join(outDir, "404.html"),
    withMeta(template, null, NOT_FOUND),
  );
}
