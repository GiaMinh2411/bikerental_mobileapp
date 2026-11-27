export interface User {
  id: number;
  full_name: string;
  email: string;
  phone: string;
  created_at: string;
  updated_at: string;
}

export interface BikeType {
  id: number;
  name: string;
  description: string;
}

export interface BikeImage {
  id: number;
  bike_model_id: number;
  path: string;
  alt_text: string;
  sort_order: number;
}

export interface Bike {
  id: number;
  code: string;
  bike_model_id: number;
  station_id: number;
  price_per_hour: number;
  status: "ACTIVE" | "MAINTENANCE" | string;
  station?: Station;
  model?: BikeModel;
}

export interface Review {
  id: number;
  rental_id: number;
  user_id: number;
  bike_model_id: number;
  rating: number;
  content: string;
  created_at: string;
  user?: {
    id?: number;
    full_name: string;
  };
}

export interface Coupon {
  id: number;
  code: string;
  title: string;
  description: string;
  kind: "PERCENT" | "FIXED" | string;
  value: number;
  max_discount: number;
  min_subtotal: number;
  min_hours: number;
  electric_only: boolean;
  active: boolean;
}

export interface SearchContext {
  stationId?: number;
  startIso?: string;
  endIso?: string;
  durationHours?: number;
  timeLabel?: string;
}

export interface BikeModel {
  id: number;
  type_id: number;
  name: string;
  brand: string;
  description: string;
  specifications: string; // JSON string or text
  type: BikeType;
  images: BikeImage[];
  bikes: Bike[];
  matched_rate?: number; // returned by advice
  rating_average?: number | null;
  review_count?: number;
  reviews?: Review[];
}

export interface Station {
  id: number;
  name: string;
  address: string;
  latitude: number;
  longitude: number;
  image_path: string;
  created_at: string;
  _count?: {
    bikes: number;
  };
  bikes?: (Bike & { model: BikeModel })[];
}

export type RentalStatus = "BOOKED" | "ONGOING" | "COMPLETED" | "CANCELLED";

export interface Rental {
  id: number;
  user_id: number;
  bike_id: number;
  pickup_station_id: number;
  return_station_id: number | null;
  planned_start_at: string;
  planned_end_at: string;
  actual_start_at: string | null;
  actual_end_at: string | null;
  hourly_rate: number;
  estimated_total: number;
  final_total: number | null;
  coupon_code?: string | null;
  discount_amount?: number;
  review?: Review | null;
  status: RentalStatus;
  payment_status: "SIMULATED_PENDING" | "SIMULATED_PAID" | string;
  coupon_code?: string | null;
  discount_amount?: number;
  created_at: string;
  updated_at: string;
  bike: Bike & {
    model: BikeModel;
  };
  pickup: Station;
  return_station: Station | null;
  review?: Review | null;
}

export interface AvailabilityQuote {
  available: number;
  hourly_rate: number;
  estimated_subtotal?: number;
  discount_amount?: number;
  estimated_total: number;
  coupon_code?: string | null;
  coupon_title?: string | null;
}

export interface Coupon {
  id: number;
  code: string;
  title: string;
  description: string;
  kind: "PERCENT" | "FIXED";
  value: number;
  max_discount: number;
  min_subtotal: number;
  min_hours: number;
  electric_only: boolean;
  active: boolean;
}

export interface Review {
  id: number;
  rental_id: number;
  user_id: number;
  bike_model_id: number;
  rating: number;
  content: string;
  created_at: string;
  user?: { id: number; full_name: string };
}

export interface AdviceResponse {
  mode: "Gợi ý AI" | "Gợi ý theo bộ lọc" | string;
  explanation: string;
  reply?: string;
  models: BikeModel[];
}

