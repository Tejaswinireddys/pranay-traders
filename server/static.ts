import express from 'express';
import type { Express } from 'express';
import fs from "node:fs";
import path from "node:path";

export function serveStatic(app: Express) {
  const distPath = path.resolve(__dirname, "public");
  if (!fs.existsSync(distPath)) {
    throw new Error(
      `Could not find the build directory: ${distPath}, make sure to build the client first`,
    );
  }

  // The build writes one HTML file per page, so /about is served by about.html.
  app.use(express.static(distPath, { extensions: ["html"] }));

  app.use("/{*path}", (_req, res) => {
    res.status(404).sendFile(path.resolve(distPath, "404.html"));
  });
}
