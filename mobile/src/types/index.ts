<<<<<<< HEAD
export interface User {
=======
export type Station = {
  id: number;
  name: string;
  address: string;
  image_path: string;
  _count?: { bikes: number };
};
export type Bike = {
  id: number;
  station_id: number;
  price_per_hour: number;
  status: string;
  station: Station;
  model?: Model;
};
export type Model = {
  id: number;
  name: string;
  description: string;
  specifications: string;
  type: { id: number; name: string };
  images: { path: string; alt_text: string }[];
  bikes: Bike[];
  matched_rate?: number;
  min_price?: number;
  rating_average?: number | null;
  review_count?: number;
  demo_review_count?: number;
};
export type User = {
>>>>>>> cc446db9c13ac552e16f20ddb00a054914ac4ff0
  id: number;
  full_name: string;
  email: string;
  phone: string;
<<<<<<< HEAD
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
=======
  role?: "USER" | "ADMIN";
};
export type Rental = {
  id: number;
  status: string;
  payment_status: string;
>>>>>>> cc446db9c13ac552e16f20ddb00a054914ac4ff0
  planned_start_at: string;
  planned_end_at: string;
  actual_start_at: string | null;
  actual_end_at: string | null;
  hourly_rate: number;
  estimated_total: number;
  final_total: number | null;
<<<<<<< HEAD
  status: RentalStatus;
  payment_status: "SIMULATED_PENDING" | "SIMULATED_PAID" | string;
  created_at: string;
  updated_at: string;
  bike: Bike & {
    model: BikeModel;
  };
  pickup: Station;
  return_station: Station | null;
}

export interface AvailabilityQuote {
  available: number;
  hourly_rate: number;
  estimated_total: number;
}

export interface AdviceResponse {
  mode: "Gợi ý AI" | "Gợi ý theo bộ lọc" | string;
  explanation: string;
  reply?: string;
  models: BikeModel[];
}

=======
  estimated_subtotal?: number;
  estimated_discount?: number;
  final_subtotal?: number | null;
  final_discount?: number | null;
  coupon_code?: string | null;
  review?: {
    id: number;
    rating: number;
    content: string;
    created_at: string;
  } | null;
  events?: { id: number; kind: string; note: string; created_at: string }[];
  bike: Bike & { model: Model };
  pickup: Station;
};
export type Booking = {
  model_id: number;
  station_id: number;
  start: string;
  end: string;
  coupon_code?: string;
  request_key?: string;
};
export type PageData<T> = {
  items: T[];
  total: number;
  page: number;
  limit: number;
  has_more: boolean;
};
>>>>>>> cc446db9c13ac552e16f20ddb00a054914ac4ff0
