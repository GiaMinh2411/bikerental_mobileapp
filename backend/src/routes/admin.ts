import { Router, RequestHandler } from "express";
import { z } from "zod";
import { db, transaction } from "../db.js";
import { AppError, rentalInclude, transition } from "../services/rentals.js";

export const adminRouter = Router();

export const requireAdmin: RequestHandler = async (_req, res, next) => {
  const user = await db.user.findUnique({
    where: { id: res.locals.user },
    select: { role: true },
  });
  if (user?.role !== "ADMIN") {
    return next(new AppError(403, "Chức năng chỉ dành cho quản trị viên."));
  }
  next();
};

adminRouter.use(requireAdmin);

adminRouter.get("/stats", async (_req, res) => {
  const [
    totalRentals,
    bookedRentals,
    ongoingRentals,
    completedRentals,
    cancelledRentals,
    totalBikes,
    activeBikes,
    maintenanceBikes,
    totalStations,
    totalModels,
    totalUsers,
    pendingPartners,
    activeCoupons,
    paidAgg,
    stations,
    ongoingByStation,
  ] = await Promise.all([
    db.rental.count(),
    db.rental.count({ where: { status: "BOOKED" } }),
    db.rental.count({ where: { status: "ONGOING" } }),
    db.rental.count({ where: { status: "COMPLETED" } }),
    db.rental.count({ where: { status: "CANCELLED" } }),
    db.bike.count(),
    db.bike.count({ where: { status: "ACTIVE" } }),
    db.bike.count({ where: { status: "MAINTENANCE" } }),
    db.station.count(),
    db.bikeModel.count(),
    db.user.count({ where: { role: "USER" } }),
    db.partnerApplication.count({
      where: { status: { in: ["PENDING", "ĐANG THẨM ĐỊNH", "CHỜ KHẢO SÁT"] } },
    }),
    db.coupon.count({ where: { active: true } }),
    db.rental.aggregate({
      where: { status: "COMPLETED" },
      _sum: { final_total: true },
    }),
    db.station.findMany({
      include: {
        bikes: { select: { status: true } },
      },
      orderBy: { id: "asc" },
    }),
    db.rental.groupBy({
      by: ["pickup_station_id"],
      where: { status: "ONGOING" },
      _count: { id: true },
    }),
  ]);

  const stationStats = stations.map((st) => {
    const activeCount = st.bikes.filter((b) => b.status === "ACTIVE").length;
    const maintenanceCount = st.bikes.filter((b) => b.status === "MAINTENANCE").length;
    const ongoingCount =
      ongoingByStation.find((g) => g.pickup_station_id === st.id)?._count.id ?? 0;
    return {
      id: st.id,
      name: st.name,
      address: st.address,
      totalBikes: st.bikes.length,
      activeBikes: activeCount,
      maintenanceBikes: maintenanceCount,
      ongoingRentals: ongoingCount,
    };
  });

  res.json({
    totalRentals,
    bookedRentals,
    ongoingRentals,
    completedRentals,
    cancelledRentals,
    totalBikes,
    activeBikes,
    maintenanceBikes,
    totalStations,
    totalModels,
    totalUsers,
    pendingPartners,
    activeCoupons,
    simulatedRevenue: paidAgg._sum.final_total ?? 0,
    stationStats,
  });
});

adminRouter.get("/rentals", async (req, res) => {
  const q = z
    .object({
      status: z.enum(["ALL", "BOOKED", "ONGOING", "COMPLETED", "CANCELLED"]).default("ALL"),
      q: z.string().trim().max(80).optional(),
      limit: z.coerce.number().int().min(1).max(100).default(50),
    })
    .parse(req.query);

  const where: any = {};
  if (q.status !== "ALL") where.status = q.status;
  if (q.q) {
    const asId = /^\d+$/.test(q.q) ? Number(q.q) : null;
    where.OR = [
      ...(asId ? [{ id: asId }] : []),
      { user: { full_name: { contains: q.q } } },
      { user: { email: { contains: q.q } } },
      { bike: { code: { contains: q.q } } },
      { bike: { model: { name: { contains: q.q } } } },
    ];
  }

  const items = await db.rental.findMany({
    where,
    include: {
      ...rentalInclude,
      user: { select: { id: true, full_name: true, email: true, phone: true } },
    },
    orderBy: [{ created_at: "desc" }, { id: "desc" }],
    take: q.limit,
  });

  res.json({ items });
});

adminRouter.post("/rentals/:id/:action", async (req, res) => {
  const id = Number(req.params.id);
  const action = String(req.params.action);
  if (!Number.isInteger(id) || id <= 0) {
    throw new AppError(400, "ID đơn thuê không hợp lệ.");
  }
  const opt = z
    .object({
      return_station_id: z.coerce.number().int().positive().optional(),
    })
    .parse(req.body && typeof req.body === "object" ? req.body : {});

  const existing = await db.rental.findUnique({
    where: { id },
    select: { user_id: true },
  });
  if (!existing) throw new AppError(404, "Không tìm thấy đơn thuê.");

  const updated = await transition(existing.user_id, id, action, opt);
  res.json(updated);
});

adminRouter.get("/bikes", async (req, res) => {
  const q = z
    .object({
      station_id: z.coerce.number().int().positive().optional(),
      status: z.enum(["ALL", "ACTIVE", "MAINTENANCE"]).default("ALL"),
      q: z.string().trim().max(80).optional(),
    })
    .parse(req.query);

  const where: any = {};
  if (q.station_id) where.station_id = q.station_id;
  if (q.status !== "ALL") where.status = q.status;
  if (q.q) {
    where.OR = [
      { code: { contains: q.q } },
      { model: { name: { contains: q.q } } },
      { model: { brand: { contains: q.q } } },
    ];
  }

  const items = await db.bike.findMany({
    where,
    include: {
      station: { select: { id: true, name: true } },
      model: { include: { type: true } },
      rentals: {
        where: { status: { in: ["BOOKED", "ONGOING"] } },
        select: { id: true, status: true },
      },
    },
    orderBy: { id: "asc" },
  });

  res.json({ items });
});

adminRouter.patch("/bikes/:id", async (req, res) => {
  const id = Number(req.params.id);
  if (!Number.isInteger(id) || id <= 0) {
    throw new AppError(400, "ID xe không hợp lệ.");
  }

  const data = z
    .object({
      status: z.enum(["ACTIVE", "MAINTENANCE"]).optional(),
      station_id: z.coerce.number().int().positive().optional(),
      price_per_hour: z.coerce.number().int().min(1000).max(500000).optional(),
    })
    .parse(req.body);

  const bike = await db.bike.findUnique({ where: { id } });
  if (!bike) throw new AppError(404, "Không tìm thấy xe.");

  if (data.status === "MAINTENANCE" || (data.station_id && data.station_id !== bike.station_id)) {
    const ongoing = await db.rental.count({
      where: { bike_id: id, status: "ONGOING" },
    });
    if (ongoing > 0) {
      throw new AppError(409, "Xe đang được khách thuê, không thể bảo trì hoặc chuyển trạm.");
    }
  }

  if (data.station_id) {
    const st = await db.station.findUnique({ where: { id: data.station_id } });
    if (!st) throw new AppError(404, "Trạm không tồn tại.");
  }

  const updated = await db.bike.update({
    where: { id },
    data,
    include: {
      station: { select: { id: true, name: true } },
      model: { include: { type: true } },
    },
  });

  res.json(updated);
});

adminRouter.get("/partners", async (_req, res) => {
  const items = await db.partnerApplication.findMany({
    orderBy: [{ created_at: "desc" }, { id: "desc" }],
    take: 100,
  });
  res.json({ items });
});

adminRouter.patch("/partners/:id", async (req, res) => {
  const id = Number(req.params.id);
  if (!Number.isInteger(id) || id <= 0) {
    throw new AppError(400, "ID hồ sơ không hợp lệ.");
  }
  const data = z
    .object({
      status: z.enum(["ĐÃ DUYỆT", "TỪ CHỐI", "ĐANG THẨM ĐỊNH", "CHỜ KHẢO SÁT"]),
    })
    .parse(req.body);

  const existing = await db.partnerApplication.findUnique({ where: { id } });
  if (!existing) throw new AppError(404, "Không tìm thấy hồ sơ đối tác.");

  const result = await transaction(async (tx) => {
    const updated = await tx.partnerApplication.update({
      where: { id },
      data: { status: data.status },
    });

    let activationNote = "";

    if (data.status === "ĐÃ DUYỆT") {
      if (existing.kind === "owner") {
        const parsedRate = Number(String(existing.expected_rate || "").replace(/[^\d]/g, ""));
        const rate =
          Number.isFinite(parsedRate) && parsedRate >= 10000 && parsedRate <= 200000
            ? parsedRate
            : 25000;

        const stations = await tx.station.findMany({ orderBy: { id: "asc" } });
        const matchedStation =
          stations.find((s) =>
            (existing.station_label || "").toLowerCase().includes(s.name.toLowerCase()),
          ) || stations[0];

        const models = await tx.bikeModel.findMany({
          include: { type: true },
          orderBy: { id: "asc" },
        });
        const wantType = (existing.bike_type || "").toLowerCase();
        const wantBrand = (existing.bike_brand || "").toLowerCase();
        const matchedModel =
          models.find(
            (m) =>
              (!wantBrand || m.brand.toLowerCase().includes(wantBrand)) &&
              (!wantType ||
                m.type.name.toLowerCase().includes(wantType) ||
                (wantType.includes("mtb") && m.type_id === 2) ||
                (wantType.includes("road") && m.type_id === 3) ||
                (wantType.includes("điện") && m.type_id === 6)),
          ) ||
          models.find((m) =>
            wantType.includes("điện") ? m.type_id === 6 : m.type.name.toLowerCase().includes(wantType),
          ) ||
          models[0];

        if (matchedStation && matchedModel) {
          const bikeCode = `PRT-${existing.id}`;
          await tx.bike.upsert({
            where: { code: bikeCode },
            update: {
              bike_model_id: matchedModel.id,
              station_id: matchedStation.id,
              price_per_hour: rate,
              status: "ACTIVE",
            },
            create: {
              code: bikeCode,
              bike_model_id: matchedModel.id,
              station_id: matchedStation.id,
              price_per_hour: rate,
              status: "ACTIVE",
            },
          });
          activationNote = `Đã kích hoạt xe ${bikeCode} (${matchedModel.name}) tại trạm ${matchedStation.name}.`;
        }
      } else {
        const stationName = existing.business_name || `Trạm đối tác #${existing.id}`;
        const stationAddress = existing.address || "TP. Hồ Chí Minh";
        let partnerStation = await tx.station.findFirst({
          where: { name: stationName },
        });
        if (!partnerStation) {
          partnerStation = await tx.station.create({
            data: {
              name: stationName,
              address: stationAddress,
              latitude: 10.776 + ((existing.id % 9) - 4) * 0.004,
              longitude: 106.698 + ((existing.id % 7) - 3) * 0.004,
              image_path: "media/station-urban.webp",
            },
          });
        }

        const scaleCount = Math.min(
          Math.max(Number(String(existing.scale || "5").replace(/[^\d]/g, "")) || 5, 1),
          10,
        );
        const models = await tx.bikeModel.findMany({
          include: { bikes: { take: 1 } },
          orderBy: { id: "asc" },
          take: 10,
        });
        let added = 0;
        if (existing.partnership_type !== "station" && models.length > 0) {
          for (let i = 1; i <= scaleCount; i++) {
            const m = models[(i - 1) % models.length];
            const bikeCode = `BIZ-${existing.id}-${i}`;
            const price = m.bikes[0]?.price_per_hour ?? 25000;
            await tx.bike.upsert({
              where: { code: bikeCode },
              update: {
                station_id: partnerStation.id,
                status: "ACTIVE",
              },
              create: {
                code: bikeCode,
                bike_model_id: m.id,
                station_id: partnerStation.id,
                price_per_hour: price,
                status: "ACTIVE",
              },
            });
            added++;
          }
        }
        activationNote = `Đã mở trạm ${partnerStation.name}${added > 0 ? ` và kích hoạt ${added} xe` : ""}.`;
      }
    } else {
      const codePrefix = existing.kind === "owner" ? `PRT-${existing.id}` : `BIZ-${existing.id}-`;
      await tx.bike.updateMany({
        where: {
          code: existing.kind === "owner" ? codePrefix : { startsWith: codePrefix },
          rentals: { none: { status: "ONGOING" } },
        },
        data: { status: "MAINTENANCE" },
      });
    }

    return { ...updated, activationNote };
  });

  res.json(result);
});

adminRouter.get("/coupons", async (_req, res) => {
  const items = await db.coupon.findMany({
    orderBy: { id: "asc" },
  });
  res.json({ items });
});

adminRouter.post("/coupons", async (req, res) => {
  const data = z
    .object({
      code: z.string().trim().min(3).max(30).transform((v) => v.toUpperCase()),
      title: z.string().trim().min(2).max(120),
      description: z.string().trim().max(300).optional().default(""),
      kind: z.enum(["PERCENT", "FIXED"]),
      value: z.coerce.number().int().positive(),
      max_discount: z.coerce.number().int().positive(),
      min_subtotal: z.coerce.number().int().nonnegative().default(0),
      min_hours: z.coerce.number().int().min(1).default(1),
      electric_only: z.boolean().default(false),
      active: z.boolean().default(true),
    })
    .refine((v) => v.kind !== "PERCENT" || v.value <= 100, {
      message: "Phần trăm giảm không được vượt quá 100%.",
    })
    .parse(req.body);

  const created = await db.coupon.create({ data });
  res.status(201).json(created);
});

adminRouter.patch("/coupons/:id", async (req, res) => {
  const id = Number(req.params.id);
  if (!Number.isInteger(id) || id <= 0) {
    throw new AppError(400, "ID mã ưu đãi không hợp lệ.");
  }
  const data = z
    .object({
      active: z.boolean().optional(),
      value: z.coerce.number().int().positive().optional(),
      max_discount: z.coerce.number().int().positive().optional(),
    })
    .parse(req.body);

  const existing = await db.coupon.findUnique({ where: { id } });
  if (!existing) throw new AppError(404, "Không tìm thấy mã ưu đãi.");

  const updated = await db.coupon.update({ where: { id }, data });
  res.json(updated);
});

