import { readFileSync, mkdirSync, existsSync, writeFileSync } from "node:fs";
import path from "node:path";
import bcrypt from "bcryptjs";
import { openHistoryDatabase, root, epoch } from "./history-db.mjs";

const { db, file } = openHistoryDatabase();
const catalog = JSON.parse(
  readFileSync(path.join(root, "prisma/history-catalog.json"), "utf8"),
);
const day = 86400000,
  hour = 3600000;
const start = Date.parse("2021-01-01T00:00:00+07:00");
let rng = 20261130;
const random = () =>
  (rng = (Math.imul(rng, 1664525) + 1013904223) >>> 0) / 4294967296;
const pick = (list) => list[Math.floor(random() * list.length)];
const tables = [
  "users",
  "stations",
  "bike_types",
  "bike_models",
  "bike_images",
  "bikes",
  "rentals",
  "reviews",
  "favorites",
  "coupons",
];
const before = Object.fromEntries(
  tables.map((t) => [t, db.prepare(`SELECT count(*) n FROM ${t}`).get().n]),
);
for (let n = 1; n <= 60; n++) {
  for (const suffix of ["", "-thumb"]) {
    if (!existsSync(path.join(root, `media/bike-${n}${suffix}.webp`)))
      throw new Error(`Missing bike image ${n}${suffix}`);
  }
}
for (const scene of ["riverside", "park", "urban", "residential"]) {
  if (!existsSync(path.join(root, `media/station-${scene}.webp`)))
    throw new Error(`Missing station image: ${scene}`);
}
mkdirSync(path.join(root, "backups"), { recursive: true });
const backup = path.join(root, "backups", `before-history-${Date.now()}.db`);
db.prepare("VACUUM INTO ?").run(backup);
console.log(`Backup: ${backup}`);
const insertCache = new Map();
function insert(table, row) {
  const keys = Object.keys(row),
    cacheKey = `${table}:${keys.join(",")}`;
  if (!insertCache.has(cacheKey))
    insertCache.set(
      cacheKey,
      db.prepare(
        `INSERT INTO ${table} (${keys.join(",")}) VALUES (${keys.map(() => "?").join(",")})`,
      ),
    );
  return Number(
    insertCache.get(cacheKey).run(...Object.values(row)).lastInsertRowid,
  );
}
const password = await bcrypt.hash("Demo12345!", 12);
try {
  db.exec("BEGIN IMMEDIATE");
  db.exec(
    `CREATE TABLE IF NOT EXISTS demo_history_runs (version TEXT PRIMARY KEY, anchor_ms INTEGER NOT NULL, notice TEXT NOT NULL)`,
  );
  let run = db
    .prepare("SELECT * FROM demo_history_runs WHERE version='history-v1'")
    .get();
  if (!run) {
    // Store the anchor so reruns never shift already generated historical records.
    insert("demo_history_runs", {
      version: "history-v1",
      anchor_ms: Date.now(),
      notice:
        "Synthetic operating history, AI illustrations; not real customers or transactions.",
    });
    run = db
      .prepare("SELECT * FROM demo_history_runs WHERE version='history-v1'")
      .get();
  }
  const anchor = run.anchor_ms;
  const typeMap = new Map();
  for (const type of catalog.types) {
    const existing = db
      .prepare("SELECT id FROM bike_types WHERE id=?")
      .get(type.id);
    typeMap.set(
      type.id,
      existing?.id ??
        insert("bike_types", {
          name: type.name,
          description: type.description,
        }),
    );
  }
  const stationIds = [];
  for (const [index, station] of catalog.stations.entries()) {
    const scene = index % 4;
    const image_path = `media/station-${["riverside", "park", "urban", "residential"][scene]}.webp`;
    const existing = db
      .prepare("SELECT id FROM stations WHERE name=?")
      .get(station.name);
    const id =
      existing?.id ??
      insert("stations", {
        ...station,
        image_path,
        created_at: start + Math.floor(index / 4) * 180 * day,
      });
    // Only illustration metadata changes on existing stations; names and locations stay intact.
    db.prepare("UPDATE stations SET image_path=? WHERE id=?").run(
      image_path,
      id,
    );
    stationIds.push(id);
  }
  const modelIds = [];
  for (const model of catalog.models) {
    const imagePath = `media/bike-${model.id}.webp`;
    const existing = db
      .prepare(
        "SELECT bike_model_id id FROM bike_images WHERE path=? OR path=? ORDER BY id LIMIT 1",
      )
      .get(imagePath, `/${imagePath}`);
    const id =
      existing?.id ??
      insert("bike_models", {
        type_id: typeMap.get(model.type_id),
        name: model.name,
        brand: model.brand,
        description: model.description,
        specifications: model.specifications,
        min_price: model.min_price,
      });
    if (!existing)
      insert("bike_images", {
        bike_model_id: id,
        path: imagePath,
        alt_text: `${model.name} — ảnh AI minh họa`,
        sort_order: 0,
      });
    modelIds.push(id);
  }
  const fleet = [];
  for (let i = 0; i < 600; i++) {
    const modelIndex = i % modelIds.length,
      model = catalog.models[modelIndex];
    const code = `HIST-${String(i + 1).padStart(4, "0")}`;
    const station = db
      .prepare("SELECT created_at FROM stations WHERE id=?")
      .get(stationIds[(i + Math.floor(i / 60)) % stationIds.length]);
    const created_at = Math.max(
      start + Math.floor(modelIndex / 12) * 150 * day,
      epoch(station.created_at),
    );
    const existing = db.prepare("SELECT * FROM bikes WHERE code=?").get(code);
    const id =
      existing?.id ??
      insert("bikes", {
        code,
        bike_model_id: modelIds[modelIndex],
        station_id: stationIds[(i + Math.floor(i / 60)) % stationIds.length],
        price_per_hour: model.min_price,
        status: i % 43 === 0 ? "MAINTENANCE" : "ACTIVE",
        created_at,
      });
    fleet.push(db.prepare("SELECT * FROM bikes WHERE id=?").get(id));
  }
  const surnames = [
    "Nguyễn",
    "Trần",
    "Lê",
    "Phạm",
    "Hoàng",
    "Huỳnh",
    "Vũ",
    "Võ",
    "Đặng",
    "Bùi",
    "Đỗ",
    "Hồ",
    "Ngô",
    "Dương",
    "Đinh",
  ];
  const middles = [
    "Minh",
    "Thanh",
    "Hoài",
    "Ngọc",
    "Gia",
    "Khánh",
    "Bảo",
    "Hải",
    "Anh",
    "Quốc",
  ];
  const firsts = [
    "An",
    "Bình",
    "Châu",
    "Dũng",
    "Giang",
    "Hà",
    "Hân",
    "Hiếu",
    "Hùng",
    "Huy",
    "Khang",
    "Linh",
    "Long",
    "Mai",
    "Nam",
    "Nhi",
    "Phúc",
    "Quân",
    "Thảo",
    "Trang",
    "Trúc",
    "Tuấn",
    "Uyên",
    "Vy",
  ];
  const users = [];
  for (let i = 0; i < 1500; i++) {
    const email = `history${String(i + 1).padStart(4, "0")}@bike.example`;
    const created_at =
      start -
      30 * day +
      Math.floor(Math.pow(random(), 0.72) * (anchor - start - 7 * day));
    const full_name = `${pick(surnames)} ${pick(middles)} ${pick(firsts)}`;
    const existing = db
      .prepare("SELECT id,created_at FROM users WHERE email=?")
      .get(email);
    const id =
      existing?.id ??
      insert("users", {
        full_name,
        email,
        password_hash: password,
        phone: "",
        role: "USER",
        is_demo: 1,
        created_at,
        updated_at: created_at,
      });
    users.push({
      id,
      created_at: existing ? epoch(existing.created_at) : created_at,
    });
  }
  users.sort((a, b) => a.created_at - b.created_at);
  const overlap = db.prepare(
    `SELECT 1 FROM rentals WHERE bike_id=? AND status IN ('BOOKED','ONGOING','COMPLETED') AND coalesce(actual_start_at,planned_start_at)<? AND coalesce(actual_end_at,planned_end_at)>? LIMIT 1`,
  );
  const reviews = [
    [
      "Xe chạy êm, phanh chắc và nhận xe nhanh.",
      "Giỏ xe tiện để túi nhỏ, phù hợp đi làm.",
      "Đạp ven sông buổi sáng rất thoải mái.",
      "Nhân viên hướng dẫn chỉnh yên cẩn thận.",
      "Xe được vệ sinh sạch, sẽ chọn lại cho chuyến sau.",
    ],
    [
      "Xe ổn, yên hơi cứng khi đi hơn hai giờ.",
      "Cuối tuần phải chờ một chút để nhận xe.",
      "Trạm dễ tìm, nên bổ sung thêm chỗ để xe.",
      "Chuyến đi thuận lợi, chuông xe hơi nhỏ.",
      "Giá phù hợp, ứng dụng có lúc tải chậm.",
    ],
    [
      "Lúc nhận xe phải đổi vì lốp hơi mềm.",
      "Yên điều chỉnh chưa thuận tiện, mong trạm kiểm tra kỹ hơn.",
      "Giờ cao điểm ít lựa chọn xe, cần đặt sớm.",
      "Mất thời gian tìm vị trí trả xe, cần chỉ dẫn rõ hơn.",
    ],
  ];
  let createdRentals = 0,
    createdReviews = 0;
  for (let i = 0; i < 30000; i++) {
    const request_key = `history:v1:${String(i + 1).padStart(6, "0")}`;
    const bike = pick(fleet);
    // Growing volume over six years, with morning/evening local commuting hours.
    const earliest = Math.max(start, epoch(bike.created_at));
    const sampled =
      earliest + Math.pow(random(), 0.54) * (anchor - 3 * day - earliest);
    const localDay = Math.floor((sampled + 7 * hour) / day) * day - 7 * hour;
    const localHour = pick([6, 7, 8, 9, 15, 16, 17, 18]);
    let tripStart = Math.max(
      earliest + day,
      localDay + localHour * hour + Math.floor(random() * 4) * 15 * 60000,
    );
    const duration = pick([1, 1, 1, 2, 2, 3, 4, 6]);
    const cancelled = random() < 0.075;
    const ratingRoll = random();
    const rating =
      ratingRoll < 0.52
        ? 5
        : ratingRoll < 0.86
          ? 4
          : ratingRoll < 0.96
            ? 3
            : ratingRoll < 0.99
              ? 2
              : 1;
    const reviewText = pick(reviews[rating >= 4 ? (rating === 5 ? 0 : 1) : 2]);
    const willReview = !cancelled && random() < 0.29;
    const reviewDelay = Math.floor((1 + random() * 18) * hour);
    const existing = db
      .prepare("SELECT id FROM rentals WHERE request_key=?")
      .get(request_key);
    if (existing) continue;
    // Shift busy intervals rather than create impossible double-booked history.
    let attempts = 0;
    while (
      !cancelled &&
      overlap.get(bike.id, tripStart + duration * hour, tripStart)
    ) {
      tripStart += hour;
      const localTime = new Date(tripStart + 7 * hour).getUTCHours();
      if (localTime >= 21) tripStart += (30 - localTime) * hour;
      if (tripStart + duration * hour > anchor - 2 * day)
        tripStart = earliest + day;
      if (++attempts > 400)
        throw new Error(`Unable to schedule ${request_key}`);
    }
    const eligible = users.filter((u) => u.created_at <= tripStart - hour);
    if (!eligible.length)
      throw new Error("No customer existed before this trip");
    const user = eligible[(i * 37) % eligible.length];
    const tripEnd = tripStart + duration * hour;
    const subtotal = duration * bike.price_per_hour;
    const id = insert("rentals", {
      user_id: user.id,
      bike_id: bike.id,
      pickup_station_id: bike.station_id,
      return_station_id: cancelled ? null : bike.station_id,
      planned_start_at: tripStart,
      planned_end_at: tripEnd,
      actual_start_at: cancelled ? null : tripStart,
      actual_end_at: cancelled ? null : tripEnd,
      hourly_rate: bike.price_per_hour,
      estimated_total: subtotal,
      estimated_subtotal: subtotal,
      estimated_discount: 0,
      discount_amount: 0,
      final_total: cancelled ? null : subtotal,
      final_subtotal: cancelled ? null : subtotal,
      final_discount: cancelled ? null : 0,
      status: cancelled ? "CANCELLED" : "COMPLETED",
      payment_status: cancelled ? "SIMULATED_PENDING" : "SIMULATED_PAID",
      created_at: tripStart - hour,
      updated_at: cancelled ? tripStart - 1800000 : tripEnd,
      request_key,
      is_demo: 1,
    });
    createdRentals++;
    if (willReview) {
      insert("reviews", {
        rental_id: id,
        user_id: user.id,
        bike_model_id: bike.bike_model_id,
        rating,
        content: `[Đánh giá mô phỏng] ${reviewText}`,
        is_demo: 1,
        created_at: tripEnd + reviewDelay,
        updated_at: tripEnd + reviewDelay,
      });
      createdReviews++;
    }
  }
  // SQLite permits REAL dates, but Prisma requires integer milliseconds.
  db.exec(`UPDATE reviews SET created_at=CAST(created_at AS INTEGER), updated_at=CAST(updated_at AS INTEGER)
    WHERE rental_id IN (SELECT id FROM rentals WHERE request_key LIKE 'history:v1:%')
    AND (typeof(created_at)='real' OR typeof(updated_at)='real')`);
  for (let i = 0; i < users.length; i++) {
    for (let j = 0; j < 1 + (i % 4); j++) {
      db.prepare(
        "INSERT INTO favorites (user_id,bike_model_id,created_at) VALUES (?,?,?) ON CONFLICT(user_id,bike_model_id) DO NOTHING",
      ).run(
        users[i].id,
        modelIds[(i * 7 + j * 11) % modelIds.length],
        Math.max(users[i].created_at, anchor - (i % 300) * day),
      );
    }
  }
  for (const coupon of [
    {
      code: "SAIGON10",
      title: "Dạo phố tiết kiệm 10%",
      kind: "PERCENT",
      value: 10,
      max_discount: 30000,
      min_subtotal: 40000,
      min_hours: 1,
      electric_only: 0,
    },
    {
      code: "WEEKEND20K",
      title: "Cuối tuần giảm 20.000 đ",
      kind: "FIXED",
      value: 20000,
      max_discount: 20000,
      min_subtotal: 100000,
      min_hours: 2,
      electric_only: 0,
    },
    {
      code: "GREEN15",
      title: "Trải nghiệm xe trợ lực giảm 15%",
      kind: "PERCENT",
      value: 15,
      max_discount: 45000,
      min_subtotal: 60000,
      min_hours: 1,
      electric_only: 1,
    },
  ]) {
    if (!db.prepare("SELECT id FROM coupons WHERE code=?").get(coupon.code))
      insert("coupons", {
        ...coupon,
        description: "Ưu đãi mô phỏng cho bộ dữ liệu lịch sử.",
        starts_at: start,
        ends_at: Date.parse("2030-12-31T16:59:59Z"),
        max_uses: 100000,
        per_user_limit: 100,
        active: 1,
        is_demo: 1,
        created_at: anchor,
      });
  }
  if (db.prepare("PRAGMA foreign_key_check").all().length)
    throw new Error("Foreign key violation");
  db.exec("COMMIT");
  const after = Object.fromEntries(
    tables.map((t) => [t, db.prepare(`SELECT count(*) n FROM ${t}`).get().n]),
  );
  const summary = {
    notice:
      "Dữ liệu và đánh giá mô phỏng; không phải hoạt động kinh doanh thật.",
    database: file,
    backup,
    anchor: new Date(anchor).toISOString(),
    before,
    after,
    createdRentals,
    createdReviews,
  };
  writeFileSync(
    path.join(root, "prisma/history-summary.json"),
    JSON.stringify(summary, null, 2) + "\n",
  );
  console.log(JSON.stringify(summary, null, 2));
} catch (error) {
  if (db.isTransaction) db.exec("ROLLBACK");
  throw error;
} finally {
  db.close();
}
