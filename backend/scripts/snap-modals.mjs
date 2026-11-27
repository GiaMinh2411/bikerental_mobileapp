import { chromium } from "playwright";
import { createServer } from "node:http";
import fs from "node:fs/promises";
import path from "node:path";

const root = path.resolve("../mobile/dist");
const server = createServer(async (req, res) => {
  try {
    const name = decodeURIComponent((req.url ?? "/").split("?")[0]);
    const file = path.resolve(
      root,
      "." + (name === "/" ? "/index.html" : name),
    );
    if (!file.startsWith(root + path.sep) && file !== root) throw new Error();
    const data = await fs.readFile(file);
    const types = {
      ".html": "text/html",
      ".js": "application/javascript",
      ".css": "text/css",
      ".png": "image/png",
      ".webp": "image/webp",
      ".ttf": "font/ttf",
      ".jpg": "image/jpeg",
    };
    res.setHeader(
      "Content-Type",
      types[path.extname(file)] ?? "application/octet-stream",
    );
    res.end(data);
  } catch {
    res.statusCode = 404;
    res.end();
  }
});

await new Promise((r) => server.listen(8087, "127.0.0.1", r));
const browser = await chromium.launch({
  executablePath: "C:/Program Files/Google/Chrome/Application/chrome.exe",
  headless: true,
  args: ["--disable-gpu"],
});

try {
  const page = await browser.newPage({
    viewport: { width: 1440, height: 900 },
  });

  // 1. Location Modal
  await page.goto("http://localhost:8087");
  await page.waitForTimeout(1000);
  await page.locator("text=Địa điểm nhận xe").first().click();
  await page.waitForTimeout(600);
  await page.screenshot({ path: "../docs/screenshots/modal-location-1440.png" });

  // 2. Time Modal
  await page.goto("http://localhost:8087");
  await page.waitForTimeout(1000);
  await page.locator("text=Thời gian thuê").first().click();
  await page.waitForTimeout(600);
  await page.screenshot({ path: "../docs/screenshots/modal-time-1440.png" });

  // 3. Catalog 1440
  await page.goto("http://localhost:8087");
  await page.getByRole("button", { name: "Tìm xe đạp", exact: true }).click();
  await page.waitForTimeout(1200);
  await page.screenshot({ path: "../docs/screenshots/catalog-1440.png" });

  // 4. Catalog 390
  await page.setViewportSize({ width: 390, height: 844 });
  await page.waitForTimeout(600);
  await page.screenshot({ path: "../docs/screenshots/catalog-390.png" });

  console.log("PASS: captured all modals and catalogs successfully");
} finally {
  await browser.close();
  await new Promise((r) => server.close(r));
}
