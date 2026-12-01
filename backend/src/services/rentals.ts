import { Prisma } from "@prisma/client";
import { db, transaction } from "../db.js";
export class AppError extends Error {
  constructor(
    public status: number,
    message: string,
  ) {
    super(message);
  }
}
export function dates(start: string, end: string) {
  const s = new Date(start),
    e = new Date(end);
  if (
    !Number.isFinite(+s) ||
    !Number.isFinite(+e) ||
    +s < Date.now() ||
    +e <= +s ||
    +e - +s > 7 * 86400000
  )
    throw new AppError(
      400,
      "Chọn thời gian tương lai, kết thúc sau bắt đầu, tối đa 7 ngày.",
    );
  return { s, e };
}
export const fee = (start: Date, end: Date, rate: number) =>
  Math.max(1, Math.ceil((+end - +start) / 3600000)) * rate;
export const rentalInclude = {
  bike: { include: { model: { include: { images: true, type: true } } } },
  pickup: true,
  return_station: true,
  review: true,
};
export async function computeCouponDiscount(
  couponCode: string | undefined,
  subtotal: number,
  hours: number,
  typeId: number,
) {
  const code = (couponCode || "").trim().toUpperCase();
  if (!code) return { coupon: null, discountAmount: 0 };
  const c = await db.coupon.findUnique({ where: { code } });
  if (!c || !c.active) {
    throw new AppError(400, "Mã ưu đãi không tồn tại hoặc đã hết hạn.");
  }
  if (subtotal < c.min_subtotal) {
    throw new AppError(
      400,
      `Mã ${c.code} yêu cầu giá trị đơn từ ${c.min_subtotal.toLocaleString("vi-VN")} đ.`,
    );
  }
  if (hours < c.min_hours) {
    throw new AppError(
      400,
      `Mã ${c.code} áp dụng cho thời lượng từ ${c.min_hours} giờ trở lên.`,
    );
  }
  if (c.electric_only && typeId !== 6) {
    throw new AppError(
      400,
      `Mã ${c.code} chỉ áp dụng cho dòng xe trợ lực điện.`,
    );
  }
  const raw =
    c.kind === "PERCENT" ? Math.floor((subtotal * c.value) / 100) : c.value;
  const discountAmount = Math.min(subtotal, c.max_discount, Math.max(0, raw));
  return { coupon: c, discountAmount };
}
export async function available(
  tx: Prisma.TransactionClient,
  model: number,
  station: number,
  s: Date,
  e: Date,
) {
  return tx.bike.findMany({
    where: {
      bike_model_id: model,
      station_id: station,
      status: "ACTIVE",
      rentals: {
        none: {
          OR: [
            { status: "ONGOING" },
            {
              status: "BOOKED",
              planned_start_at: { lt: e },
              planned_end_at: { gt: s },
            },
          ],
        },
      },
    },
    orderBy: { id: "asc" },
  });
}
export async function quote(
  model: number,
  station: number,
  start: string,
  end: string,
  couponCode?: string,
) {
  const { s, e } = dates(start, end);
  const bikes = await db.bike.findMany({
    where: {
      bike_model_id: model,
      station_id: station,
      status: "ACTIVE",
      rentals: {
        none: {
          OR: [
            { status: "ONGOING" },
            {
              status: "BOOKED",
              planned_start_at: { lt: e },
              planned_end_at: { gt: s },
            },
          ],
        },
      },
    },
    include: { model: { select: { type_id: true } } },
    orderBy: { id: "asc" },
  });
  if (!bikes.length)
    throw new AppError(409, "Không còn xe phù hợp trong khoảng thời gian này.");
  const hours = Math.max(1, Math.ceil((+e - +s) / 3600000));
  const subtotal = hours * bikes[0].price_per_hour;
  const { coupon, discountAmount } = await computeCouponDiscount(
    couponCode,
    subtotal,
    hours,
    bikes[0].model.type_id,
  );
  return {
    available: bikes.length,
    hourly_rate: bikes[0].price_per_hour,
    estimated_subtotal: subtotal,
    discount_amount: discountAmount,
    estimated_total: Math.max(0, subtotal - discountAmount),
    coupon_code: coupon?.code ?? null,
    coupon_title: coupon?.title ?? null,
  };
}
export async function book(
  user: number,
  input: {
    model_id: number;
    station_id: number;
    start: string;
    end: string;
    coupon_code?: string;
  },
) {
  const { s, e } = dates(input.start, input.end);
  const hours = Math.max(1, Math.ceil((+e - +s) / 3600000));
  return transaction(async (tx) => {
    const bikes = await available(tx, input.model_id, input.station_id, s, e);
    if (!bikes.length)
      throw new AppError(
        409,
        "Xe vừa được đặt hoặc không còn trống. Vui lòng chọn lại.",
      );
    const b = bikes[0];
    const bikeModel = await tx.bikeModel.findUnique({
      where: { id: b.bike_model_id },
      select: { type_id: true },
    });
    const subtotal = fee(s, e, b.price_per_hour);
    const { coupon, discountAmount } = await computeCouponDiscount(
      input.coupon_code,
      subtotal,
      hours,
      bikeModel?.type_id ?? 1,
    );
    return tx.rental.create({
      data: {
        user_id: user,
        bike_id: b.id,
        pickup_station_id: b.station_id,
        planned_start_at: s,
        planned_end_at: e,
        hourly_rate: b.price_per_hour,
        coupon_code: coupon?.code ?? null,
        discount_amount: discountAmount,
        estimated_total: Math.max(0, subtotal - discountAmount),
      },
      include: rentalInclude,
    });
  });
}
export async function extendRental(
  user: number,
  id: number,
  extraHours: number,
) {
  if (!Number.isInteger(extraHours) || extraHours < 1 || extraHours > 24) {
    throw new AppError(400, "Số giờ gia hạn phải từ 1 đến 24 giờ.");
  }
  return transaction(async (tx) => {
    const r = await tx.rental.findFirst({
      where: { id, user_id: user },
    });
    if (!r) throw new AppError(404, "Không tìm thấy đơn thuê.");
    if (!["BOOKED", "ONGOING"].includes(r.status)) {
      throw new AppError(409, "Chỉ gia hạn được đơn đang đặt hoặc đang thuê.");
    }
    const newEnd = new Date(+r.planned_end_at + extraHours * 3600000);
    if (+newEnd - +r.planned_start_at > 7 * 86400000) {
      throw new AppError(400, "Tổng thời lượng thuê tối đa 7 ngày.");
    }
    const conflict = await tx.rental.count({
      where: {
        id: { not: r.id },
        bike_id: r.bike_id,
        status: { in: ["BOOKED", "ONGOING"] },
        planned_start_at: { lt: newEnd },
        planned_end_at: { gt: r.planned_end_at },
      },
    });
    if (conflict > 0) {
      throw new AppError(
        409,
        "Xe đã có lịch đặt kế tiếp trong khung giờ gia hạn.",
      );
    }
    const subtotal = fee(r.planned_start_at, newEnd, r.hourly_rate);
    return tx.rental.update({
      where: { id },
      data: {
        planned_end_at: newEnd,
        estimated_total: Math.max(0, subtotal - (r.discount_amount || 0)),
      },
      include: rentalInclude,
    });
  });
}
export async function transition(
  user: number,
  id: number,
  action: string,
  options?: { return_station_id?: number },
) {
  return transaction(async (tx) => {
    const r = await tx.rental.findFirst({
      where: { id, user_id: user },
      include: { bike: true },
    });
    if (!r) throw new AppError(404, "Không tìm thấy đơn thuê.");
    const now = new Date();
    if (action === "cancel") {
      if (r.status === "CANCELLED") return r;
      if (r.status !== "BOOKED") throw new AppError(409, "Chỉ hủy đơn đã đặt.");
      return tx.rental.update({
        where: { id },
        data: { status: "CANCELLED" },
        include: rentalInclude,
      });
    }
    if (action === "pickup") {
      if (r.status === "ONGOING") return r;
      if (
        r.status !== "BOOKED" ||
        +now < +r.planned_start_at - 15 * 60000 ||
        +now > +r.planned_start_at + 30 * 60000 ||
        +now >= +r.planned_end_at
      )
        throw new AppError(
          409,
          "Nhận xe từ 15 phút trước đến 30 phút sau giờ bắt đầu, trước giờ kết thúc.",
        );
      const occupied = await tx.rental.count({
        where: { bike_id: r.bike_id, status: "ONGOING" },
      });
      const earlierBooked = await tx.rental.count({
        where: {
          id: { not: r.id },
          bike_id: r.bike_id,
          status: "BOOKED",
          planned_start_at: { lt: r.planned_start_at },
          planned_end_at: { gt: now },
        },
      });
      if (
        occupied ||
        earlierBooked ||
        r.bike.status !== "ACTIVE" ||
        r.bike.station_id !== r.pickup_station_id
      )
        throw new AppError(
          409,
          earlierBooked
            ? "Xe đang có lịch đặt trước đó chưa hoàn tất."
            : "Xe chưa sẵn sàng tại trạm.",
        );
      return tx.rental.update({
        where: { id },
        data: { status: "ONGOING", actual_start_at: now },
        include: rentalInclude,
      });
    }
    if (action === "return") {
      if (r.status === "COMPLETED") return r;
      if (r.status !== "ONGOING" || !r.actual_start_at)
        throw new AppError(409, "Chỉ trả xe đang thuê.");
      const targetStationId =
        options?.return_station_id || r.pickup_station_id;
      const st = await tx.station.findUnique({
        where: { id: targetStationId },
      });
      if (!st) throw new AppError(404, "Trạm trả xe không tồn tại.");
      await tx.bike.update({
        where: { id: r.bike_id },
        data: { station_id: targetStationId },
      });
      const rawTotal = fee(r.actual_start_at, now, r.hourly_rate);
      return tx.rental.update({
        where: { id },
        data: {
          status: "COMPLETED",
          actual_end_at: now,
          return_station_id: targetStationId,
          final_total: Math.max(0, rawTotal - (r.discount_amount || 0)),
          payment_status: "SIMULATED_PAID",
        },
        include: rentalInclude,
      });
    }
    throw new AppError(400, "Thao tác không hợp lệ.");
  });
}
