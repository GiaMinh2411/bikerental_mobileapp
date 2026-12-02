import { test, after } from "node:test";
import assert from "node:assert/strict";
import request from "supertest";
import { app } from "../src/app.js";
import { db, initialize } from "../src/db.js";

const api = request(app);

after(async () => {
  await db.$disconnect();
});

test("auth, registration, duplicate check, profile update & guard checks", async () => {
  await initialize();
  const email = `biz-auth-${Date.now()}@bike.example`;
  let userId: number | null = null;

  try {
    await api.get("/health").expect(200);

    const reg = await api
      .post("/auth/register")
      .send({
        full_name: "Nguyễn Kiểm Thử",
        email,
        password: "Password123!",
      })
      .expect(201);

    userId = reg.body.user.id;
    assert.ok(reg.body.token);
    assert.equal(reg.body.user.email, email);
    assert.equal("password_hash" in reg.body.user, false);

    // Duplicate email rejected with 409
    await api
      .post("/auth/register")
      .send({
        full_name: "Trùng Email",
        email,
        password: "Password123!",
      })
      .expect(409);

    // Wrong password rejected with 401
    await api
      .post("/auth/login")
      .send({ email, password: "WrongPassword!" })
      .expect(401);

    const login = await api
      .post("/auth/login")
      .send({ email, password: "Password123!" })
      .expect(200);

    const auth = { Authorization: `Bearer ${login.body.token}` };
    const me = await api.get("/me").set(auth).expect(200);
    assert.equal(me.body.email, email);

    const updated = await api
      .patch("/me")
      .set(auth)
      .send({ full_name: "Nguyễn Đã Cập Nhật", phone: "0909123456" })
      .expect(200);
    assert.equal(updated.body.full_name, "Nguyễn Đã Cập Nhật");
    assert.equal(updated.body.phone, "0909123456");
  } finally {
    if (userId) {
      await db.user.deleteMany({ where: { id: userId } });
    }
  }
});

test("catalog categories (self vs electric), stations, search, sorting & media", async () => {
  await initialize();
  const types = (await api.get("/types").expect(200)).body;
  assert.equal(types.length, 8);

  const stations = (await api.get("/stations").expect(200)).body;
  assert.equal(stations.length, 6);

  const station1 = (await api.get(`/stations/${stations[0].id}`).expect(200)).body;
  assert.ok(Array.isArray(station1.bikes) && station1.bikes.length > 0);
  await api.get("/stations/999999").expect(404);
  await api.get("/stations/abc").expect(400);

  const allModels = (await api.get("/models").expect(200)).body;
  const selfModels = (await api.get("/models?category=self").expect(200)).body;
  const electricModels = (await api.get("/models?category=electric").expect(200)).body;

  assert.equal(allModels.length, 33);
  assert.equal(selfModels.length, 21);
  assert.equal(electricModels.length, 12);
  assert.ok(electricModels.every((m: any) => m.type_id === 6));
  assert.ok(selfModels.every((m: any) => m.type_id !== 6));

  const sortedAsc = (await api.get("/models?sort=price_asc").expect(200)).body;
  for (let i = 1; i < sortedAsc.length; i++) {
    assert.ok(sortedAsc[i].matched_rate >= sortedAsc[i - 1].matched_rate);
  }

  const detail = (await api.get(`/models/${allModels[0].id}`).expect(200)).body;
  assert.ok(detail.images?.length > 0);
  const mediaPath = "/" + detail.images[0].path.replace(/^\//, "");
  await api.get(mediaPath).expect(200);
});

test("coupons, quote validation, booking, extend, cross-station return & reviews", async () => {
  await initialize();
  const login = await api
    .post("/auth/login")
    .send({ email: "demo1@bike.example", password: "Demo12345!" })
    .expect(200);
  const auth = { Authorization: `Bearer ${login.body.token}` };

  const coupons = (await api.get("/coupons").expect(200)).body;
  assert.ok(coupons.some((c: any) => c.code === "EBIKE15"));

  const start = new Date(Date.now() + 5 * 60000);
  const end = new Date(+start + 2 * 3600000);
  const freeFilter = {
    rentals: {
      none: {
        OR: [
          { status: "ONGOING" },
          {
            status: "BOOKED",
            planned_start_at: { lt: end },
            planned_end_at: { gt: start },
          },
        ],
      },
    },
  };

  // Find an available active electric bike (type_id === 6) and a self-propelled bike
  const electricBike = await db.bike.findFirstOrThrow({
    where: { status: "ACTIVE", model: { type_id: 6 }, ...freeFilter },
    include: { model: true },
  });
  const selfBike = await db.bike.findFirstOrThrow({
    where: { status: "ACTIVE", model: { type_id: { not: 6 } }, ...freeFilter },
    include: { model: true },
  });
  const otherStation = await db.station.findFirstOrThrow({
    where: { id: { not: electricBike.station_id } },
  });

  const originalStationId = electricBike.station_id;
  const createdRentalIds: number[] = [];

  try {
    // E-bike coupon rejected on self-propelled bike
    await api
      .post("/availability")
      .send({
        model_id: selfBike.bike_model_id,
        station_id: selfBike.station_id,
        start: start.toISOString(),
        end: end.toISOString(),
        coupon_code: "EBIKE15",
      })
      .expect(400);

    // Invalid coupon rejected
    await api
      .post("/availability")
      .send({
        model_id: electricBike.bike_model_id,
        station_id: electricBike.station_id,
        start: start.toISOString(),
        end: end.toISOString(),
        coupon_code: "KHONGTONTAI",
      })
      .expect(400);

    // Valid quote with EBIKE15
    const quoteRes = await api
      .post("/availability")
      .send({
        model_id: electricBike.bike_model_id,
        station_id: electricBike.station_id,
        start: start.toISOString(),
        end: end.toISOString(),
        coupon_code: "EBIKE15",
      })
      .expect(200);
    assert.ok(quoteRes.body.discount_amount > 0);
    assert.equal(
      quoteRes.body.estimated_total,
      quoteRes.body.estimated_subtotal - quoteRes.body.discount_amount,
    );

    // Book with coupon
    const booked = await api
      .post("/rentals")
      .set(auth)
      .send({
        model_id: electricBike.bike_model_id,
        station_id: electricBike.station_id,
        start: start.toISOString(),
        end: end.toISOString(),
        coupon_code: "EBIKE15",
      })
      .expect(201);
    createdRentalIds.push(booked.body.id);
    assert.equal(booked.body.coupon_code, "EBIKE15");
    assert.equal(booked.body.discount_amount, quoteRes.body.discount_amount);

    // Cannot review before COMPLETED
    await api
      .post(`/rentals/${booked.body.id}/review`)
      .set(auth)
      .send({ rating: 5, content: "Chưa trả xe" })
      .expect(409);

    // Pickup
    const picked = await api
      .post(`/rentals/${booked.body.id}/pickup`)
      .set(auth)
      .expect(200);
    assert.equal(picked.body.status, "ONGOING");

    // Extend rental by +2 hours
    const extended = await api
      .post(`/rentals/${booked.body.id}/extend`)
      .set(auth)
      .send({ hours: 2 })
      .expect(200);
    assert.equal(
      +new Date(extended.body.planned_end_at),
      +new Date(booked.body.planned_end_at) + 2 * 3600000,
    );
    assert.ok(extended.body.estimated_total > booked.body.estimated_total);

    // Cross-station return
    const returned = await api
      .post(`/rentals/${booked.body.id}/return`)
      .set(auth)
      .send({ return_station_id: otherStation.id })
      .expect(200);
    assert.equal(returned.body.status, "COMPLETED");
    assert.equal(returned.body.return_station_id, otherStation.id);
    assert.equal(returned.body.payment_status, "SIMULATED_PAID");

    const updatedBike = await db.bike.findUniqueOrThrow({
      where: { id: returned.body.bike_id },
    });
    assert.equal(updatedBike.station_id, otherStation.id);

    // Review submission + update + fetch via model reviews
    await api
      .post(`/rentals/${booked.body.id}/review`)
      .set(auth)
      .send({ rating: 5, content: "Xe trợ lực chạy êm, trả khác trạm rất tiện." })
      .expect(200);

    const modelReviews = (
      await api.get(`/models/${electricBike.bike_model_id}/reviews`).expect(200)
    ).body;
    assert.ok(
      modelReviews.reviews.some(
        (r: any) => r.rental_id === booked.body.id && r.rating === 5,
      ),
    );
  } finally {
    if (createdRentalIds.length > 0) {
      await db.review.deleteMany({
        where: { rental_id: { in: createdRentalIds } },
      });
      await db.rental.deleteMany({
        where: { id: { in: createdRentalIds } },
      });
    }
    await db.bike.update({
      where: { id: electricBike.id },
      data: { station_id: originalStationId },
    });
  }
});

test("partner applications persistence (owner + business) and validation", async () => {
  await initialize();
  const createdIds: number[] = [];

  try {
    await api
      .post("/partners")
      .send({ kind: "owner", contact_name: "", phone: "123" })
      .expect(400);

    const owner = await api
      .post("/partners")
      .send({
        kind: "owner",
        contact_name: "Lê Kiểm Thử",
        phone: "0909888777",
        bike_brand: "Giant",
        bike_type: "Xe trợ lực điện",
        expected_rate: "40.000",
        station_label: "Bến Bạch Đằng, Q.1",
      })
      .expect(201);
    createdIds.push(owner.body.id);
    assert.equal(owner.body.status, "ĐANG THẨM ĐỊNH");

    const business = await api
      .post("/partners")
      .send({
        kind: "business",
        business_name: "Công ty Xe Xanh",
        contact_name: "Phạm Đại Diện",
        phone: "0912345678",
        address: "10 Tôn Đức Thắng, Q.1",
        scale: "20",
        partnership_type: "both",
      })
      .expect(201);
    createdIds.push(business.body.id);
    assert.equal(business.body.status, "CHỜ KHẢO SÁT");

    const list = (await api.get("/partners").expect(200)).body;
    assert.ok(list.items.some((i: any) => i.id === owner.body.id));
    assert.ok(list.items.some((i: any) => i.id === business.body.id));
  } finally {
    if (createdIds.length > 0) {
      await db.partnerApplication.deleteMany({
        where: { id: { in: createdIds } },
      });
    }
  }
});

test("AI advice FAQ & catalog recommendation workflows", async () => {
  await initialize();
  const faqPrice = await api
    .post("/advice")
    .send({ purpose: "Bảng giá thuê xe bao nhiêu một giờ?" })
    .expect(200);
  assert.ok(faqPrice.body.explanation.includes("15.000"));
  assert.ok(Array.isArray(faqPrice.body.models) && faqPrice.body.models.length > 0);

  const faqLate = await api
    .post("/advice")
    .send({ purpose: "Nếu trả xe trễ hạn thì phạt thế nào?" })
    .expect(200);
  assert.ok(faqLate.body.explanation.includes("120%"));

  const rec = await api
    .post("/advice")
    .send({ purpose: "Xe trợ lực điện đi làm", budget: 80000, station_id: 1 })
    .expect(200);
  assert.ok(rec.body.models.length > 0);
  assert.ok(rec.body.models.every((m: any) => m.matched_rate <= 80000));

  // Verify Gemini 2.5 API integration (mocked transport) for basic Q&A + model pick
  const prevKey = process.env.GEMINI_API_KEY;
  const prevModel = process.env.GEMINI_MODEL;
  const origFetch = globalThis.fetch;
  try {
    process.env.GEMINI_API_KEY = "test-gemini-key";
    process.env.GEMINI_MODEL = "gemini-2.5-flash";

    let capturedUrl = "";
    let capturedBody: any = null;
    globalThis.fetch = (async (url: any, init: any) => {
      capturedUrl = String(url);
      capturedBody = JSON.parse(String(init?.body || "{}"));
      return new Response(
        JSON.stringify({
          candidates: [
            {
              content: {
                parts: [
                  {
                    text: JSON.stringify({
                      reply: "Chào bạn! Hệ thống mở cửa từ 05:00 đến 22:00 với giá từ 15.000 đ/giờ.",
                      ids: [],
                    }),
                  },
                ],
              },
            },
          ],
        }),
        { status: 200, headers: { "Content-Type": "application/json" } },
      );
    }) as typeof fetch;

    const basicRes = await api
      .post("/advice")
      .send({ purpose: "Xin chào, mấy giờ mở cửa?" })
      .expect(200);

    assert.ok(capturedUrl.includes("gemini-2.5-flash:generateContent"));
    assert.equal(capturedBody?.generationConfig?.thinkingConfig?.thinkingBudget, 0);
    assert.equal(basicRes.body.mode, "Gợi ý AI");
    assert.equal(basicRes.body.models.length, 0);
    assert.ok(basicRes.body.explanation.includes("05:00"));
  } finally {
    globalThis.fetch = origFetch;
    if (prevKey === undefined) delete process.env.GEMINI_API_KEY;
    else process.env.GEMINI_API_KEY = prevKey;
    if (prevModel === undefined) delete process.env.GEMINI_MODEL;
    else process.env.GEMINI_MODEL = prevModel;
  }
});

test("early pickup respects an earlier reservation on the same bike", async () => {
  await initialize();
  const login = await api
    .post("/auth/login")
    .send({ email: "demo1@bike.example", password: "Demo12345!" })
    .expect(200);
  const auth = { Authorization: `Bearer ${login.body.token}` };

  // Find a model+station where exactly 1 bike is free right now so consecutive bookings use the same bike
  const now = Date.now();
  const s1 = new Date(now + 60000);
  const mid = new Date(+s1 + 4 * 60000);
  const e2 = new Date(+mid + 3600000);

  const b = await db.bike.findFirstOrThrow({
    where: {
      status: "ACTIVE",
      rentals: {
        none: {
          OR: [
            { status: "ONGOING" },
            {
              status: "BOOKED",
              planned_start_at: { lt: e2 },
              planned_end_at: { gt: s1 },
            },
          ],
        },
      },
    },
  });

  // Ensure no second bike of the same model at the same station steals the 2nd booking
  const siblings = await db.bike.findMany({
    where: {
      bike_model_id: b.bike_model_id,
      station_id: b.station_id,
      id: { not: b.id },
      status: "ACTIVE",
    },
    select: { id: true },
  });
  const siblingIds = siblings.map((s) => s.id);
  const ids: number[] = [];

  try {
    if (siblingIds.length > 0) {
      await db.bike.updateMany({
        where: { id: { in: siblingIds } },
        data: { status: "MAINTENANCE" },
      });
    }

    const first = await api
      .post("/rentals")
      .set(auth)
      .send({
        model_id: b.bike_model_id,
        station_id: b.station_id,
        start: s1.toISOString(),
        end: mid.toISOString(),
      })
      .expect(201);
    ids.push(first.body.id);

    const second = await api
      .post("/rentals")
      .set(auth)
      .send({
        model_id: b.bike_model_id,
        station_id: b.station_id,
        start: mid.toISOString(),
        end: e2.toISOString(),
      })
      .expect(201);
    ids.push(second.body.id);
    assert.equal(second.body.bike_id, first.body.bike_id);

    // Picking up the 2nd reservation early while the 1st is still BOOKED must return 409
    await api.post(`/rentals/${second.body.id}/pickup`).set(auth).expect(409);

    // After cancelling the 1st reservation, early pickup of the 2nd succeeds
    await api.post(`/rentals/${first.body.id}/cancel`).set(auth).expect(200);
    await api.post(`/rentals/${second.body.id}/pickup`).set(auth).expect(200);
    await api.post(`/rentals/${second.body.id}/return`).set(auth).expect(200);
  } finally {
    if (siblingIds.length > 0) {
      await db.bike.updateMany({
        where: { id: { in: siblingIds } },
        data: { status: "ACTIVE" },
      });
    }
    if (ids.length > 0) {
      await db.rental.deleteMany({ where: { id: { in: ids } } });
    }
  }
});

test("admin RBAC, stats, fleet management, rental override, partner approval & coupon toggle", async () => {
  await initialize();
  const userLogin = await api
    .post("/auth/login")
    .send({ email: "demo1@bike.example", password: "Demo12345!" })
    .expect(200);
  const adminLogin = await api
    .post("/auth/login")
    .send({ email: "admin@bike.example", password: "Admin12345!" })
    .expect(200);

  assert.equal(userLogin.body.user.role, "USER");
  assert.equal(adminLogin.body.user.role, "ADMIN");

  const userAuth = { Authorization: `Bearer ${userLogin.body.token}` };
  const adminAuth = { Authorization: `Bearer ${adminLogin.body.token}` };

  // Non-admin user blocked with 403; unauthenticated blocked with 401
  await api.get("/admin/stats").expect(401);
  await api.get("/admin/stats").set(userAuth).expect(403);
  await api.patch("/admin/bikes/1").set(userAuth).send({ status: "MAINTENANCE" }).expect(403);

  // Admin overview stats
  const stats = (await api.get("/admin/stats").set(adminAuth).expect(200)).body;
  assert.equal(stats.totalStations, 6);
  assert.equal(stats.totalModels, 33);
  assert.ok(stats.totalBikes >= 156);
  assert.equal(stats.stationStats.length, 6);

  // Pick a free bike to test status/price/station update + restore
  const testBike = await db.bike.findFirstOrThrow({
    where: {
      status: "ACTIVE",
      rentals: { none: { status: { in: ["BOOKED", "ONGOING"] } } },
    },
  });
  const altStation = await db.station.findFirstOrThrow({
    where: { id: { not: testBike.station_id } },
  });

  // Create a partner application & coupon to test approve/toggle & clean up
  const partner = (
    await api
      .post("/partners")
      .send({
        kind: "owner",
        contact_name: "Admin Test Partner",
        phone: "0900112233",
        bike_brand: "Giant",
        bike_type: "Thành phố",
      })
      .expect(201)
  ).body;

  const couponCode = `ADM${Date.now().toString().slice(-6)}`;
  const coupon = (
    await api
      .post("/admin/coupons")
      .set(adminAuth)
      .send({
        code: couponCode,
        title: "Test Coupon",
        kind: "PERCENT",
        value: 10,
        max_discount: 20000,
      })
      .expect(201)
  ).body;

  const testRentalIds: number[] = [];
  try {
    // Admin updates bike status, price, station
    const patchedBike = (
      await api
        .patch(`/admin/bikes/${testBike.id}`)
        .set(adminAuth)
        .send({
          status: "MAINTENANCE",
          station_id: altStation.id,
          price_per_hour: testBike.price_per_hour + 5000,
        })
        .expect(200)
    ).body;
    assert.equal(patchedBike.status, "MAINTENANCE");
    assert.equal(patchedBike.station_id, altStation.id);

    // Restore bike to ACTIVE for rental override test
    await api
      .patch(`/admin/bikes/${testBike.id}`)
      .set(adminAuth)
      .send({
        status: "ACTIVE",
        station_id: testBike.station_id,
        price_per_hour: testBike.price_per_hour,
      })
      .expect(200);

    // Admin approves owner partner -> activates real bike PRT-<id>
    const approved = (
      await api
        .patch(`/admin/partners/${partner.id}`)
        .set(adminAuth)
        .send({ status: "ĐÃ DUYỆT" })
        .expect(200)
    ).body;
    assert.equal(approved.status, "ĐÃ DUYỆT");
    assert.ok(approved.activationNote.includes(`PRT-${partner.id}`));
    const activatedBike = await db.bike.findUnique({
      where: { code: `PRT-${partner.id}` },
    });
    assert.ok(activatedBike && activatedBike.status === "ACTIVE");

    // Admin approves business partner -> opens station + bikes, then rejects -> sets maintenance
    const bizPartner = (
      await api
        .post("/partners")
        .send({
          kind: "business",
          business_name: "Trạm Test Đối Tác",
          contact_name: "Lê Test",
          phone: "0909333444",
          address: "99 Lê Lợi, Q.1",
          scale: "2",
          partnership_type: "both",
        })
        .expect(201)
    ).body;
    const bizApproved = (
      await api
        .patch(`/admin/partners/${bizPartner.id}`)
        .set(adminAuth)
        .send({ status: "ĐÃ DUYỆT" })
        .expect(200)
    ).body;
    assert.equal(bizApproved.status, "ĐÃ DUYỆT");
    const bizStation = await db.station.findFirst({
      where: { name: "Trạm Test Đối Tác" },
    });
    assert.ok(bizStation);
    const bizBikes = await db.bike.findMany({
      where: { code: { startsWith: `BIZ-${bizPartner.id}-` } },
    });
    assert.equal(bizBikes.length, 2);

    await api
      .patch(`/admin/partners/${bizPartner.id}`)
      .set(adminAuth)
      .send({ status: "TỪ CHỐI" })
      .expect(200);
    const bizBikesAfterReject = await db.bike.findMany({
      where: { code: { startsWith: `BIZ-${bizPartner.id}-` } },
    });
    assert.ok(bizBikesAfterReject.every((bk) => bk.status === "MAINTENANCE"));

    // Clean up business partner resources immediately
    await db.bike.deleteMany({
      where: { code: { startsWith: `BIZ-${bizPartner.id}-` } },
    });
    if (bizStation) {
      await db.station.deleteMany({ where: { id: bizStation.id } });
    }
    await db.partnerApplication.deleteMany({ where: { id: bizPartner.id } });

    // Admin toggles coupon off
    const toggledCoupon = (
      await api
        .patch(`/admin/coupons/${coupon.id}`)
        .set(adminAuth)
        .send({ active: false })
        .expect(200)
    ).body;
    assert.equal(toggledCoupon.active, false);

    // User creates rental -> Admin performs pickup & return override
    const start = new Date(Date.now() + 2 * 60000);
    const end = new Date(+start + 3600000);
    const booked = (
      await api
        .post("/rentals")
        .set(userAuth)
        .send({
          model_id: testBike.bike_model_id,
          station_id: testBike.station_id,
          start: start.toISOString(),
          end: end.toISOString(),
        })
        .expect(201)
    ).body;
    testRentalIds.push(booked.id);

    const adminPickup = (
      await api.post(`/admin/rentals/${booked.id}/pickup`).set(adminAuth).expect(200)
    ).body;
    assert.equal(adminPickup.status, "ONGOING");

    const adminReturn = (
      await api.post(`/admin/rentals/${booked.id}/return`).set(adminAuth).expect(200)
    ).body;
    assert.equal(adminReturn.status, "COMPLETED");
  } finally {
    await db.bike.update({
      where: { id: testBike.id },
      data: {
        status: "ACTIVE",
        station_id: testBike.station_id,
        price_per_hour: testBike.price_per_hour,
      },
    });
    if (testRentalIds.length > 0) {
      await db.rental.deleteMany({ where: { id: { in: testRentalIds } } });
    }
    await db.bike.deleteMany({ where: { code: `PRT-${partner.id}` } });
    await db.partnerApplication.deleteMany({ where: { id: partner.id } });
    await db.coupon.deleteMany({ where: { id: coupon.id } });
  }
});
