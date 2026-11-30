import assert from "node:assert/strict";
import request from "supertest";
import { app } from "../dist/src/app.js";
import { db } from "../dist/src/db.js";

const api = request(app);
try {
  await api.get("/health").expect(200);
  const models = (await api.get("/models").expect(200)).body;
  const stations = (await api.get("/stations").expect(200)).body;
  assert.ok(models.length >= 60);
  assert.ok(stations.length >= 20);
  const paths = new Set([
    ...models.flatMap((m) => m.images.map((image) => image.path)),
    ...stations.map((station) => station.image_path),
  ]);
  for (const asset of paths) {
    const url = "/" + asset.replace(/^\//, "");
    await api
      .get(url)
      .expect(200)
      .expect("Content-Type", /image\/webp/);
    await api.get(url.replace(/\.webp$/, "-thumb.webp")).expect(200);
  }
  const reviews = (await api.get(`/models/${models[0].id}/reviews`).expect(200))
    .body;
  assert.ok(reviews.count > 0);
  assert.ok(
    reviews.reviews.every((review) =>
      review.content.startsWith("[Đánh giá mô phỏng]"),
    ),
  );
  const session = (
    await api
      .post("/auth/login")
      .send({ email: "history0001@bike.example", password: "Demo12345!" })
      .expect(200)
  ).body;
  const rentals = (
    await api
      .get("/rentals")
      .set("Authorization", `Bearer ${session.token}`)
      .expect(200)
  ).body;
  assert.ok(rentals.length > 0);
  console.log(
    JSON.stringify(
      {
        health: "ok",
        models: models.length,
        stations: stations.length,
        verifiedImageRequests: paths.size * 2,
        firstModelReviews: reviews.count,
        sampleCustomerRentals: rentals.length,
      },
      null,
      2,
    ),
  );
} finally {
  await db.$disconnect();
}
