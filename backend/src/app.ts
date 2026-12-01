import express from "express";
import cors from "cors";
import helmet from "helmet";
import rateLimit from "express-rate-limit";
import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";
import { z } from "zod";
import path from "node:path";
import { existsSync } from "node:fs";
import { db } from "./db.js";
import { auth, optionalAuth, secret } from "./middleware/auth.js";
import {
  AppError,
  book,
  quote,
  transition,
  extendRental,
  rentalInclude,
  dates,
} from "./services/rentals.js";
import { getAdvice } from "./services/ai.js";
import { adminRouter } from "./routes/admin.js";
export const app = express();
app.set("trust proxy", 1);
app.use(
  helmet({
    crossOriginResourcePolicy: { policy: "cross-origin" },
    contentSecurityPolicy: false,
  }),
);
const isOriginAllowed = (origin?: string) => {
  if (!origin) return true;
  if (/^http:\/\/(localhost|127\.0\.0\.1)(:\d+)?$/.test(origin)) return true;
  const raw = process.env.CORS_ORIGINS ?? "http://localhost:8081,http://localhost:8085";
  const entries = raw.split(",").map((s) => s.trim()).filter(Boolean);
  if (entries.includes("*")) return true;
  return entries.some((pattern) => {
    if (pattern === origin) return true;
    if (pattern.includes("*")) {
      const escaped = pattern
        .replace(/[.+?^${}()|[\]\\]/g, "\\$&")
        .replace(/\*/g, "[^.]+");
      return new RegExp(`^${escaped}$`).test(origin);
    }
    return false;
  });
};
app.use(
  cors({
    origin: (origin, cb) => cb(null, isOriginAllowed(origin)),
  }),
);
app.use(express.json({ limit: "32kb" }));

const webDist = path.resolve(process.env.WEB_DIST_DIR || "../mobile/dist");
const webIndex = path.join(webDist, "index.html");
if (existsSync(webIndex)) {
  app.use(
    express.static(webDist, {
      index: false,
      maxAge: 7 * 24 * 60 * 60 * 1000,
    }),
  );
  app.use((req, res, next) => {
    if (
      req.method === "GET" &&
      req.path !== "/health" &&
      !req.path.startsWith("/media/") &&
      (req.headers.accept ?? "").includes("text/html")
    ) {
      res.setHeader("Cache-Control", "no-cache");
      res.sendFile(webIndex);
      return;
    }
    next();
  });
}
app.use((req, _res, next) => {
  const invalid = req.path
    .split("/")
    .some(
      (segment, i, all) =>
        ["models", "stations", "favorites", "rentals"].includes(all[i - 1]) &&
        !/^\d+$/.test(segment),
    );
  next(invalid ? new AppError(400, "ID phải là số nguyên dương.") : undefined);
});
app.use(
  "/media",
  express.static(path.resolve("media"), {
    maxAge: 7 * 24 * 60 * 60 * 1000,
    etag: true,
    immutable: true,
  }),
);
const limit = rateLimit({
  windowMs: 60000,
  limit: 20,
  standardHeaders: true,
  legacyHeaders: false,
});
const publicUser = {
  id: true,
  full_name: true,
  email: true,
  phone: true,
  role: true,
  created_at: true,
  updated_at: true,
};
const modelInclude = {
  type: true,
  images: { orderBy: { sort_order: "asc" as const } },
  bikes: { include: { station: true } },
};
const credentials = z.object({
  email: z.email().transform((v) => v.toLowerCase().trim()),
  password: z.string().min(8).max(72),
});
const booking = z.object({
  model_id: z.number().int().positive(),
  station_id: z.number().int().positive(),
  start: z.iso.datetime({ offset: true }),
  end: z.iso.datetime({ offset: true }),
  coupon_code: z.string().trim().max(30).optional(),
});
app.get("/health", async (_req, res) => {
  await db.$queryRaw`SELECT 1`;
  res.json({ status: "ok" });
});
app.post("/auth/register", limit, async (req, res) => {
  const data = credentials
    .extend({ full_name: z.string().trim().min(2).max(80) })
    .parse(req.body);
  const user = await db.user.create({
    data: {
      email: data.email,
      full_name: data.full_name,
      password_hash: await bcrypt.hash(data.password, 12),
    },
    select: publicUser,
  });
  res.status(201).json({
    user,
    token: jwt.sign({}, secret(), {
      subject: String(user.id),
      expiresIn: "12h",
    }),
  });
});
app.post("/auth/login", limit, async (req, res) => {
  const data = credentials.parse(req.body);
  const u = await db.user.findUnique({ where: { email: data.email } });
  if (!u || !(await bcrypt.compare(data.password, u.password_hash)))
    throw new AppError(401, "Email hoặc mật khẩu không đúng.");
  const user = await db.user.findUnique({
    where: { id: u.id },
    select: publicUser,
  });
  res.json({
    user,
    token: jwt.sign({}, secret(), { subject: String(u.id), expiresIn: "12h" }),
  });
});
app.get("/me", auth, async (_req, res) => {
  const u = await db.user.findUnique({
    where: { id: res.locals.user },
    select: publicUser,
  });
  if (!u) throw new AppError(401, "Tài khoản không tồn tại.");
  res.json(u);
});
app.patch("/me", auth, async (req, res) => {
  const data = z
    .object({
      full_name: z.string().trim().min(2).max(80),
      phone: z.string().max(20),
    })
    .parse(req.body);
  res.json(
    await db.user.update({
      where: { id: res.locals.user },
      data,
      select: publicUser,
    }),
  );
});
app.get("/types", async (_req, res) => {
  res.set("Cache-Control", "public, max-age=300, stale-while-revalidate=600");
  res.json(await db.bikeType.findMany());
});
app.get("/stations", async (_req, res) => {
  res.set("Cache-Control", "public, max-age=120, stale-while-revalidate=300");
  res.json(
    await db.station.findMany({
      include: { _count: { select: { bikes: true } } },
    }),
  );
});
app.get("/stations/:id", async (req, res) => {
  res.set("Cache-Control", "public, max-age=60, stale-while-revalidate=120");
  const s = await db.station.findUnique({
    where: { id: Number(req.params.id) },
    include: {
      bikes: { include: { model: { include: { images: true, type: true } } } },
    },
  });
  if (!s) throw new AppError(404, "Không tìm thấy trạm.");
  res.json(s);
});
app.get("/models", async (req, res) => {
  res.set("Cache-Control", "public, max-age=30, stale-while-revalidate=60");
  const q = z
    .object({
      q: z.string().max(100).optional(),
      type: z.coerce.number().int().positive().optional(),
      category: z.enum(["all", "self", "electric"]).optional(),
      station: z.coerce.number().int().positive().optional(),
      max: z.coerce.number().int().nonnegative().optional(),
      sort: z.enum(["price_asc", "price_desc", "name"]).optional(),
    })
    .parse(req.query);

  let typeFilter: any = undefined;
  if (q.category === "electric") {
    typeFilter = 6;
  } else if (q.category === "self") {
    typeFilter = q.type && q.type !== 6 ? q.type : { not: 6 };
  } else if (q.type) {
    typeFilter = q.type;
  }

  const searchQuery = (q.q || "").trim();
  const searchWhere = searchQuery
    ? {
        OR: [
          { name: { contains: searchQuery } },
          { brand: { contains: searchQuery } },
          { description: { contains: searchQuery } },
          { specifications: { contains: searchQuery } },
        ],
      }
    : {};

  const models = await db.bikeModel.findMany({
    where: {
      ...searchWhere,
      type_id: typeFilter,
      bikes: {
        some: {
          status: "ACTIVE",
          station_id: q.station,
          price_per_hour: q.max === undefined ? undefined : { lte: q.max },
        },
      },
    },
    include: modelInclude,
  });

  const getEffectiveRate = (m: (typeof models)[number]) => {
    const bikes = q.station
      ? m.bikes.filter((b) => b.station_id === q.station && b.status === "ACTIVE")
      : m.bikes.filter((b) => b.status === "ACTIVE");
    return bikes.length > 0
      ? Math.min(...bikes.map((b) => b.price_per_hour))
      : 20000;
  };

  const ratingStats = await db.review.groupBy({
    by: ["bike_model_id"],
    where: { bike_model_id: { in: models.map((m) => m.id) } },
    _avg: { rating: true },
    _count: { id: true },
  });

  const results = models.map((m) => {
    const stat = ratingStats.find((s) => s.bike_model_id === m.id);
    return {
      ...m,
      matched_rate: getEffectiveRate(m),
      rating_average: stat?._avg.rating
        ? Math.round(stat._avg.rating * 10) / 10
        : null,
      review_count: stat?._count.id ?? 0,
    };
  });

  results.sort((a, b) =>
    q.sort === "name"
      ? a.name.localeCompare(b.name, "vi")
      : q.sort === "price_desc"
        ? getEffectiveRate(b) - getEffectiveRate(a)
        : getEffectiveRate(a) - getEffectiveRate(b),
  );
  res.json(results);
});
app.get("/models/:id", async (req, res) => {
  res.set("Cache-Control", "public, max-age=60, stale-while-revalidate=120");
  const m = await db.bikeModel.findUnique({
    where: { id: Number(req.params.id) },
    include: modelInclude,
  });
  if (!m) throw new AppError(404, "Không tìm thấy xe.");
  res.json(m);
});
app.post("/availability", async (req, res) => {
  const d = booking.parse(req.body);
  res.json(await quote(d.model_id, d.station_id, d.start, d.end, d.coupon_code));
});
app.get("/coupons", async (_req, res) => {
  res.set("Cache-Control", "public, max-age=60");
  res.json(await db.coupon.findMany({ where: { active: true }, orderBy: { id: "asc" } }));
});
app.get("/models/:id/reviews", async (req, res) => {
  const bike_model_id = Number(req.params.id);
  const reviews = await db.review.findMany({
    where: { bike_model_id },
    include: { user: { select: { id: true, full_name: true } } },
    orderBy: { created_at: "desc" },
    take: 20,
  });
  const avg = await db.review.aggregate({
    where: { bike_model_id },
    _avg: { rating: true },
    _count: { id: true },
  });
  res.json({
    reviews,
    average: avg._avg.rating ? Math.round(avg._avg.rating * 10) / 10 : 5.0,
    count: avg._count.id,
  });
});
app.post("/rentals/:id/review", auth, async (req, res) => {
  const schema = z.object({
    rating: z.number().int().min(1).max(5),
    content: z.string().trim().min(3).max(1000),
  });
  const data = schema.parse(req.body);
  const rentalId = Number(req.params.id);
  const r = await db.rental.findFirst({
    where: { id: rentalId, user_id: res.locals.user },
    include: { bike: true },
  });
  if (!r) throw new AppError(404, "Không tìm thấy đơn thuê.");
  if (r.status !== "COMPLETED") {
    throw new AppError(409, "Chỉ có thể đánh giá chuyến đi đã hoàn tất.");
  }
  const review = await db.review.upsert({
    where: { rental_id: rentalId },
    update: {
      rating: data.rating,
      content: data.content,
    },
    create: {
      rental_id: rentalId,
      user_id: res.locals.user,
      bike_model_id: r.bike.bike_model_id,
      rating: data.rating,
      content: data.content,
    },
  });
  res.json(review);
});
app.post("/rentals/:id/extend", auth, async (req, res) => {
  const schema = z.object({
    hours: z.number().int().min(1).max(24).default(1),
  });
  const data = schema.parse(req.body);
  res.json(await extendRental(res.locals.user, Number(req.params.id), data.hours));
});
app.get("/favorites", auth, async (_req, res) =>
  res.json(
    (
      await db.favorite.findMany({
        where: { user_id: res.locals.user },
        include: { model: { include: modelInclude } },
      })
    ).map((f) => f.model),
  ),
);
app.put("/favorites/:id", auth, async (req, res) => {
  const id = Number(req.params.id);
  await db.favorite.upsert({
    where: {
      user_id_bike_model_id: { user_id: res.locals.user, bike_model_id: id },
    },
    create: { user_id: res.locals.user, bike_model_id: id },
    update: {},
  });
  res.json({ ok: true });
});
app.delete("/favorites/:id", auth, async (req, res) => {
  await db.favorite.deleteMany({
    where: { user_id: res.locals.user, bike_model_id: Number(req.params.id) },
  });
  res.json({ ok: true });
});
app.get("/rentals", auth, async (_req, res) =>
  res.json(
    await db.rental.findMany({
      where: { user_id: res.locals.user },
      include: rentalInclude,
      orderBy: { created_at: "desc" },
    }),
  ),
);
app.get("/rentals/:id", auth, async (req, res) => {
  const r = await db.rental.findFirst({
    where: { id: Number(req.params.id), user_id: res.locals.user },
    include: rentalInclude,
  });
  if (!r) throw new AppError(404, "Không tìm thấy đơn.");
  res.json(r);
});
app.post("/rentals", auth, async (req, res) =>
  res.status(201).json(await book(res.locals.user, booking.parse(req.body))),
);
app.post("/rentals/:id/:action", auth, async (req, res) => {
  const opt = z
    .object({
      return_station_id: z.coerce.number().int().positive().optional(),
    })
    .parse(req.body && typeof req.body === "object" ? req.body : {});
  res.json(
    await transition(
      res.locals.user,
      Number(req.params.id),
      String(req.params.action),
      opt,
    ),
  );
});

const partnerSchema = z.object({
  kind: z.enum(["owner", "business"]),
  contact_name: z.string().trim().min(1).max(120),
  phone: z.string().trim().min(6).max(30),
  business_name: z.string().trim().max(160).optional().default(""),
  bike_brand: z.string().trim().max(80).optional().default(""),
  bike_type: z.string().trim().max(80).optional().default(""),
  bike_condition: z.string().trim().max(80).optional().default(""),
  expected_rate: z.string().trim().max(40).optional().default(""),
  station_label: z.string().trim().max(120).optional().default(""),
  accessories: z.string().trim().max(200).optional().default(""),
  address: z.string().trim().max(240).optional().default(""),
  scale: z.string().trim().max(40).optional().default(""),
  partnership_type: z.string().trim().max(40).optional().default(""),
});

app.get("/partners", async (_req, res) => {
  const items = await db.partnerApplication.findMany({
    orderBy: [{ created_at: "desc" }, { id: "desc" }],
    take: 30,
  });
  res.json({ items });
});

app.post("/partners", async (req, res) => {
  const data = partnerSchema.parse(req.body);
  const created = await db.partnerApplication.create({
    data: {
      ...data,
      status: data.kind === "owner" ? "ĐANG THẨM ĐỊNH" : "CHỜ KHẢO SÁT",
    },
  });
  res.status(201).json(created);
});

app.use("/admin", auth, adminRouter);

app.post(
  "/advice",
  optionalAuth,
  rateLimit({ windowMs: 60000, limit: 30 }),
  async (req, res) => {
    let parsedPurpose = "tư vấn xe";
    let parsedBudget = 100000;
    let parsedStation = 1;
    let parsedTypeId: number | undefined = undefined;
    let s: Date = new Date(Date.now() + 15 * 60000);
    let e: Date = new Date(Date.now() + 135 * 60000);

    if (req.body && typeof req.body === "object") {
      if (typeof req.body.purpose === "string") {
        parsedPurpose = req.body.purpose.trim() || "tư vấn xe";
      }
      if (req.body.budget) {
        const b = Number(req.body.budget);
        if (Number.isFinite(b) && b > 0) parsedBudget = b;
      }
      if (req.body.station_id) {
        const st = Number(req.body.station_id);
        if (Number.isFinite(st) && st > 0) parsedStation = st;
      }
      if (req.body.type_id) {
        const t = Number(req.body.type_id);
        if (Number.isFinite(t) && t > 0) parsedTypeId = t;
      }
      if (
        typeof req.body.start === "string" &&
        typeof req.body.end === "string"
      ) {
        try {
          const parsedDates = dates(req.body.start, req.body.end);
          s = parsedDates.s;
          e = parsedDates.e;
        } catch {
          // Keep safe defaults
        }
      }
    }

    const result = await getAdvice(db, {
      purpose: parsedPurpose,
      budget: parsedBudget,
      station_id: parsedStation,
      type_id: parsedTypeId,
      start: s,
      end: e,
    });

    res.json(result);
  },
);
app.use((_req, _res, next) =>
  next(new AppError(404, "Endpoint không tồn tại.")),
);
app.use(
  (
    err: any,
    _req: express.Request,
    res: express.Response,
    _next: express.NextFunction,
  ) => {
    if (err instanceof z.ZodError) {
      res.status(400).json({
        message: "Dữ liệu không hợp lệ.",
        fields: err.flatten().fieldErrors,
      });
      return;
    }
    const status =
      err.type === "entity.parse.failed"
        ? 400
        : err.type === "entity.too.large"
          ? 413
          : err instanceof AppError
            ? err.status
            : err.code === "P2002"
              ? 409
              : err.code === "P2003"
                ? 400
                : 500;
    if (status === 500) console.error(err);
    res.status(status).json({
      message:
        status === 500
          ? "Máy chủ gặp lỗi. Vui lòng thử lại."
          : err.code === "P2002"
            ? "Email đã được sử dụng."
            : err.code === "P2003"
              ? "Dữ liệu liên kết không tồn tại."
              : err.message,
    });
  },
);
