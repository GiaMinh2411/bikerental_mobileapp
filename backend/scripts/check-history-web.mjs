import { chromium } from "playwright";
import express from "express";
import path from "node:path";
import assert from "node:assert/strict";

const app = express();
app.use(express.static(path.resolve("../mobile/dist-history")));
app.use((_req, res) =>
  res.sendFile(path.resolve("../mobile/dist-history/index.html")),
);
const server = app.listen(8185, "127.0.0.1");
let browser;
try {
  browser = await chromium.launch({
    executablePath:
      process.env.BROWSER_PATH ||
      "C:/Program Files/Google/Chrome/Application/chrome.exe",
    headless: true,
  });
  const page = await browser.newPage({
    viewport: { width: 1440, height: 1000 },
  });
  const errors = [];
  page.on("pageerror", (error) => errors.push(error.message));
  await page.goto("http://localhost:8185/stations");
  await page.waitForFunction(() =>
    [...document.images].some(
      (image) =>
        image.src.includes("/media/station-") &&
        image.complete &&
        image.naturalWidth > 0,
    ),
  );
  const images = await page
    .locator("img")
    .evaluateAll((images) =>
      images
        .filter((image) => image.src.includes("/media/station-"))
        .map((image) => ({
          ok: image.complete && image.naturalWidth > 0,
          src: image.src,
        })),
    );
  assert.ok(images.length >= 20);
  assert.ok(images.every((image) => image.ok));
  assert.deepEqual(errors, []);
  await page.screenshot({
    path: "../docs/history-stations-web.png",
    fullPage: true,
  });
  console.log(
    JSON.stringify({ stationImagesLoaded: images.length, pageErrors: errors }),
  );
} finally {
  if (browser) await browser.close();
  server.close();
}
