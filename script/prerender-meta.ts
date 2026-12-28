import { readdir, readFile, writeFile } from "node:fs/promises";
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

// The photo that fills the top of a page. Without a preload the browser only
// finds it after the page's code has run. It is left at normal priority so it
// does not hold up that code, and the text, on a slow connection. The gallery banner is
// left out because it is large enough to delay the text anyway.
const TOP_PHOTOS: Record<string, string> = {
  "/": "hero",
};

/** Same file choice as screenSrc in client/src/components/Photo.tsx. */
function preloadTags(files: string[], photo: string): string {
  const sizes = files
    .map((file) => ({
      file,
      width: Number(file.match(new RegExp(`^${photo}-(\\d+)-.*\\.webp$`))?.[1]),
    }))
    .filter(({ width }) => width)
    .sort((a, b) => a.width - b.width);
  const large = sizes[sizes.length - 1];
  if (!large) throw new Error(`No built files for the ${photo} photo`);
  const small = sizes.find(({ width }) => width >= 800) ?? large;
  const tag = (file: string, media: string) =>
    `    <link rel="preload" as="image" type="image/webp" href="/assets/${file}" media="${media}" />\n`;
  return (
    tag(small.file, "(max-width: 800px)") +
    tag(large.file, "not all and (max-width: 800px)")
  );
}

/**
 * Writes one HTML file per page so crawlers and link previews see the right
 * title without running JavaScript, and a 404.html that static hosts serve
 * with a real 404 status.
 */
export async function prerenderMeta(outDir: string) {
  const template = await readFile(path.join(outDir, "index.html"), "utf-8");
  const assets = await readdir(path.join(outDir, "assets"));
  for (const [route, meta] of Object.entries(PAGES)) {
    const file = route === "/" ? "index.html" : `${route.slice(1)}.html`;
    let html = withMeta(template, route, meta);
    if (TOP_PHOTOS[route])
      html = html.replace(
        "</head>",
        () => `${preloadTags(assets, TOP_PHOTOS[route])}  </head>`,
      );
    await writeFile(path.join(outDir, file), html);
  }
  await writeFile(
    path.join(outDir, "404.html"),
    withMeta(template, null, NOT_FOUND),
  );
}
