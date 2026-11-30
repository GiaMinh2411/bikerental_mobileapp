import sharp from "sharp";
const names = ["riverside", "park", "urban", "residential"];
const files = process.argv.slice(2);
if (files.length !== 4)
  throw new Error(
    "Supply four source PNG paths: riverside park urban residential",
  );
const inputs = names.map((name, i) => [name, files[i]]);
for (const [name, file] of inputs) {
  await sharp(file)
    .resize({ width: 1200 })
    .webp({ quality: 82 })
    .toFile("media/station-" + name + ".webp");
  await sharp(file)
    .resize({ width: 480 })
    .webp({ quality: 76 })
    .toFile("media/station-" + name + "-thumb.webp");
}
const tiles = await Promise.all(
  inputs.map(async ([name], i) => ({
    input: await sharp("media/station-" + name + ".webp")
      .resize(600, 400)
      .toBuffer(),
    left: (i % 2) * 600,
    top: Math.floor(i / 2) * 400,
  })),
);
await sharp({
  create: { width: 1200, height: 800, channels: 3, background: "#ffffff" },
})
  .composite(tiles)
  .png()
  .toFile("media/station-contact-sheet.png");
