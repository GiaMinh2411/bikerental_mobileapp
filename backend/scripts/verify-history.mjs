import assert from "node:assert/strict";
import { readFileSync, existsSync, writeFileSync } from "node:fs";
import path from "node:path";
import { createHash } from "node:crypto";
import { openHistoryDatabase, root } from "./history-db.mjs";

const { db, file } = openHistoryDatabase(true);
try {
  assert.equal(
    db.prepare("PRAGMA integrity_check").get().integrity_check,
    "ok",
  );
  assert.deepEqual(db.prepare("PRAGMA foreign_key_check").all(), []);
  const count = db
    .prepare(
      "SELECT count(*) n FROM rentals WHERE request_key LIKE 'history:v1:%'",
    )
    .get().n;
  assert.equal(
    count,
    30000,
    "Exactly 30,000 historical trips, including after reruns",
  );
  const checks = {
    prismaDates: `SELECT count(*) n FROM reviews v JOIN rentals r ON r.id=v.rental_id WHERE r.request_key LIKE 'history:v1:%' AND (typeof(v.created_at)!='integer' OR typeof(v.updated_at)!='integer')`,
    money: `SELECT count(*) n FROM rentals WHERE request_key LIKE 'history:v1:%' AND (estimated_total != estimated_subtotal - estimated_discount OR discount_amount != estimated_discount OR (status='COMPLETED' AND (final_total != final_subtotal-final_discount OR final_total != hourly_rate * ((actual_end_at-actual_start_at)/3600000))))`,
    customerTimeline: `SELECT count(*) n FROM rentals r JOIN users u ON u.id=r.user_id WHERE r.request_key LIKE 'history:v1:%' AND (u.created_at>r.created_at OR r.created_at>r.planned_start_at OR r.planned_start_at>=r.planned_end_at)`,
    fleetTimeline: `SELECT count(*) n FROM rentals r JOIN bikes b ON b.id=r.bike_id JOIN stations s ON s.id=r.pickup_station_id WHERE r.request_key LIKE 'history:v1:%' AND (b.created_at>r.planned_start_at OR s.created_at>r.planned_start_at)`,
    reviews: `SELECT count(*) n FROM reviews v JOIN rentals r ON r.id=v.rental_id JOIN bikes b ON b.id=r.bike_id WHERE r.request_key LIKE 'history:v1:%' AND (r.status!='COMPLETED' OR v.user_id!=r.user_id OR v.bike_model_id!=b.bike_model_id OR v.created_at<r.actual_end_at OR v.rating NOT BETWEEN 1 AND 5 OR v.is_demo!=1)`,
    duplicateKeys: `SELECT count(*) n FROM (SELECT request_key FROM rentals WHERE request_key LIKE 'history:v1:%' GROUP BY request_key HAVING count(*)>1)`,
    overlap: `SELECT count(*) n FROM (SELECT actual_start_at, max(actual_end_at) OVER (PARTITION BY bike_id ORDER BY actual_start_at,id ROWS BETWEEN UNBOUNDED PRECEDING AND 1 PRECEDING) prior_end FROM rentals WHERE request_key LIKE 'history:v1:%' AND status='COMPLETED') WHERE actual_start_at<prior_end`,
  };
  for (const [name, sql] of Object.entries(checks))
    assert.equal(db.prepare(sql).get().n, 0, name);
  assert.equal(
    db
      .prepare(
        "SELECT count(*) n FROM rentals WHERE request_key LIKE 'history:v1:%' AND planned_end_at>?",
      )
      .get(Date.now()).n,
    0,
  );
  const hashes = new Set();
  const paths = new Set(
    db
      .prepare(
        "SELECT path FROM bike_images UNION SELECT image_path FROM stations",
      )
      .all()
      .map((r) => r.path),
  );
  for (const asset of paths) {
    assert.ok(asset && !asset.startsWith("http"), `Local image: ${asset}`);
    const normalized = asset.replace(/^\//, "");
    for (const suffix of [
      normalized,
      normalized.replace(/\.webp$/, "-thumb.webp"),
    ])
      assert.ok(existsSync(path.join(root, suffix)), `Missing ${suffix}`);
  }
  for (let i = 1; i <= 60; i++)
    hashes.add(
      createHash("sha256")
        .update(readFileSync(path.join(root, `media/bike-${i}.webp`)))
        .digest("hex"),
    );
  assert.equal(hashes.size, 60, "60 distinct bicycle illustrations");
  const byYear = db
    .prepare(
      `SELECT strftime('%Y',planned_start_at/1000,'unixepoch','+7 hours') year,count(*) trips,sum(status='COMPLETED') completed,sum(status='CANCELLED') cancelled FROM rentals WHERE request_key LIKE 'history:v1:%' GROUP BY year ORDER BY year`,
    )
    .all();
  assert.ok(byYear.length >= 6);
  const report = {
    database: file,
    verifiedAt: new Date().toISOString(),
    checks: Object.keys(checks),
    localImagePaths: paths.size,
    distinctBicycleImages: hashes.size,
    historicalTrips: count,
    byYear,
    ratingDistribution: db
      .prepare(
        "SELECT rating,count(*) reviews FROM reviews WHERE is_demo=1 GROUP BY rating ORDER BY rating",
      )
      .all(),
  };
  writeFileSync(
    path.join(root, "prisma/history-verification.json"),
    JSON.stringify(report, null, 2) + "\n",
  );
  console.log(JSON.stringify(report, null, 2));
} finally {
  db.close();
}
