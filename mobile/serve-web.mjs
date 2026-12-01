import { createServer } from "node:http";
import fs from "node:fs/promises";
import path from "node:path";

const port = Number(process.env.PORT ?? 8081);
const root = path.resolve("dist");
const indexFile = path.join(root, "index.html");

const MIME = {
  ".html": "text/html; charset=utf-8",
  ".js": "application/javascript; charset=utf-8",
  ".css": "text/css; charset=utf-8",
  ".json": "application/json; charset=utf-8",
  ".png": "image/png",
  ".jpg": "image/jpeg",
  ".jpeg": "image/jpeg",
  ".webp": "image/webp",
  ".svg": "image/svg+xml",
  ".ico": "image/x-icon",
  ".ttf": "font/ttf",
  ".woff": "font/woff",
  ".woff2": "font/woff2",
};

const server = createServer(async (req, res) => {
  try {
    const pathname = decodeURIComponent((req.url ?? "/").split("?")[0]);
    const candidate = path.resolve(
      root,
      "." + (pathname === "/" ? "/index.html" : pathname)
    );
    if (!candidate.startsWith(root + path.sep) && candidate !== root) {
      res.statusCode = 403;
      res.end("Forbidden");
      return;
    }

    let target = candidate;
    let isFallback = false;
    try {
      const stat = await fs.stat(target);
      if (stat.isDirectory()) {
        target = indexFile;
        isFallback = true;
      }
    } catch {
      // Only return 404 for explicit asset requests under /_expo or /assets with file extensions
      if (pathname.startsWith("/_expo/") || pathname.startsWith("/assets/")) {
        res.statusCode = 404;
        res.end("Not Found");
        return;
      }
      target = indexFile;
      isFallback = true;
    }

    const data = await fs.readFile(target);
    const ext = path.extname(target).toLowerCase();
    res.setHeader("Content-Type", MIME[ext] ?? "application/octet-stream");
    res.setHeader(
      "Cache-Control",
      isFallback || ext === ".html"
        ? "no-cache"
        : "public, max-age=31536000, immutable"
    );
    res.end(data);
  } catch {
    res.statusCode = 500;
    res.end("Internal Server Error");
  }
});

server.listen(port, "0.0.0.0", () => {
  console.log(`Bike Rental Web ready at http://localhost:${port}`);
});

