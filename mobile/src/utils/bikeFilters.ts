import { BikeModel, Station } from "../types";

export type SizeFilter = "all" | "kids" | "s" | "m" | "l";
export type EquipmentFilter =
  | "basket"
  | "rack"
  | "qr"
  | "alloy"
  | "light"
  | "helmet";
export type PackageMode = "hour" | "4h" | "day";
export type BatteryRangeFilter = "all" | "under60" | "60to85" | "above90";

export interface ModelAttributes {
  minPrice: number;
  package4hPrice: number;
  packageDayPrice: number;
  isElectric: boolean;
  batteryRangeKm: number | null;
  sizes: Exclude<SizeFilter, "all">[];
  equipments: EquipmentFilter[];
  effectiveRating: number;
  reviewCount: number;
  activeBikesCount: number;
  popularityScore: number;
}

export function getStationDistrict(address: string): string {
  if (/Quận 1\b/i.test(address)) return "Quận 1";
  if (/Quận 4\b/i.test(address)) return "Quận 4";
  if (/Quận 7\b/i.test(address)) return "Quận 7";
  if (/Gò Vấp/i.test(address)) return "Gò Vấp";
  return "TP.HCM";
}

export function getStationCoordsById(
  stations: Station[],
  stationId?: number
): Station | undefined {
  if (!stationId) return undefined;
  return stations.find((s) => s.id === stationId);
}

export function extractModelAttributes(
  model: BikeModel,
  stationFilter?: number
): ModelAttributes {
  const activeBikes = (model.bikes || []).filter(
    (b) =>
      b.status === "ACTIVE" &&
      (stationFilter === undefined || b.station_id === stationFilter)
  );
  const allActiveBikes = (model.bikes || []).filter(
    (b) => b.status === "ACTIVE"
  );

  const minPrice =
    model.matched_rate !== undefined
      ? model.matched_rate
      : activeBikes.length > 0
        ? Math.min(...activeBikes.map((b) => b.price_per_hour))
        : allActiveBikes.length > 0
          ? Math.min(...allActiveBikes.map((b) => b.price_per_hour))
          : 20000;

  const package4hPrice = Math.round(minPrice * 4 * 0.85);
  const packageDayPrice = Math.round(minPrice * 8 * 0.75);

  const combinedText = `${model.name} ${model.description} ${model.specifications}`;
  const isElectric =
    model.type_id === 6 ||
    /điện|trợ lực/i.test(model.type?.name || "") ||
    /e-bike/i.test(model.name);

  let batteryRangeKm: number | null = null;
  if (isElectric) {
    const kmMatch = combinedText.match(/(\d{2,3})\s*km/i);
    if (kmMatch) {
      batteryRangeKm = Number(kmMatch[1]);
    } else if (/400Wh|PowerPack|PowerTube|CompactTube/i.test(combinedText)) {
      batteryRangeKm = 80;
    } else {
      batteryRangeKm = 60;
    }
  }

  const sizes: Exclude<SizeFilter, "all">[] = [];
  if (model.type_id === 7) {
    sizes.push("kids");
  } else {
    if (
      model.type_id === 5 ||
      model.type_id === 1 ||
      [25, 26, 29, 30].includes(model.id) ||
      /1m4|1m5/i.test(combinedText)
    ) {
      sizes.push("s");
    }
    if (
      [1, 2, 4, 6, 8].includes(model.type_id) ||
      /1m6|1m7|mọi lứa tuổi/i.test(combinedText)
    ) {
      sizes.push("m");
    }
    if (
      [2, 3, 4].includes(model.type_id) ||
      [16, 17, 28, 31, 32, 33].includes(model.id) ||
      /1m75|1m8|700/i.test(combinedText)
    ) {
      sizes.push("l");
    }
    if (sizes.length === 0) sizes.push("m");
  }

  const equipments: EquipmentFilter[] = ["qr", "helmet"];
  if (
    model.type_id === 1 ||
    /giỏ|basket/i.test(combinedText)
  ) {
    equipments.push("basket");
  }
  if (
    model.type_id === 4 ||
    /baga|gác ba ga|chở đồ|pannier|carrier|ghế/i.test(combinedText)
  ) {
    equipments.push("rack");
  }
  if (/nhôm|aluxx|alpha|alloy|carbon/i.test(combinedText)) {
    equipments.push("alloy");
  }
  if (isElectric || /đèn|led/i.test(combinedText)) {
    equipments.push("light");
  }

  const reviewCount = model.review_count ?? 0;
  const effectiveRating =
    reviewCount > 0 && model.rating_average ? model.rating_average : 5.0;

  const activeBikesCount = stationFilter
    ? activeBikes.length
    : allActiveBikes.length || 2;

  const popularityScore =
    reviewCount * 20 +
    activeBikesCount * 4 +
    (isElectric ? 6 : 2) +
    (model.type_id === 1 ? 5 : 0);

  return {
    minPrice,
    package4hPrice,
    packageDayPrice,
    isElectric,
    batteryRangeKm,
    sizes,
    equipments,
    effectiveRating,
    reviewCount,
    activeBikesCount,
    popularityScore,
  };
}

