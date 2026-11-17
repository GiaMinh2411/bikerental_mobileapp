<<<<<<< HEAD
import axios, { AxiosError } from "axios";
import Constants from "expo-constants";
import { Platform } from "react-native";
import { getToken } from "../utils/token";

export function getResolvedApiBaseUrl(): string {
  const envUrl = process.env.EXPO_PUBLIC_API_URL;
  if (envUrl && !envUrl.includes("localhost") && !envUrl.includes("127.0.0.1")) {
    return envUrl;
  }

  // On Web, localhost connects to backend directly
  if (Platform.OS === "web") {
    return envUrl || "http://localhost:4000";
  }

  // In Expo Go or Native device, dynamically discover computer's LAN IP from Metro hostUri
  const hostUri = Constants.expoConfig?.hostUri;
  if (hostUri) {
    const hostIp = hostUri.split(":")[0];
    return `http://${hostIp}:4000`;
  }

  // Local fallback Wi-Fi IP
  return "http://192.168.110.184:4000";
}

export const API_BASE_URL = getResolvedApiBaseUrl();

export const api = axios.create({
  baseURL: API_BASE_URL,
  timeout: 15000,
  headers: {
    "Content-Type": "application/json",
  },
});

api.interceptors.request.use(async (config) => {
  const token = await getToken();
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

api.interceptors.response.use(
  (response) => response,
  (error: AxiosError<{ message?: string; fields?: Record<string, string[]> }>) => {
    let message = "Có lỗi xảy ra. Vui lòng thử lại sau.";
    if (error.response?.data?.message) {
      message = error.response.data.message;
    } else if (error.message === "Network Error") {
      message = "Không thể kết nối đến máy chủ. Vui lòng kiểm tra lại mạng hoặc IP.";
    } else if (error.code === "ECONNABORTED") {
      message = "Yêu cầu mạng bị quá thời gian. Vui lòng thử lại.";
    }
    return Promise.reject(new Error(message));
  }
);

export default api;

=======
import axios from "axios";
import { tokenStorage } from "../utils/token";
export const API_URL =
  process.env.EXPO_PUBLIC_API_URL ?? "http://localhost:4000";
export const api = axios.create({ baseURL: API_URL, timeout: 15000 });
let expired = () => {};
export const onExpired = (fn: () => void) => {
  expired = fn;
};
api.interceptors.request.use(async (c) => {
  const token = await tokenStorage.get();
  if (token) c.headers.Authorization = `Bearer ${token}`;
  return c;
});
api.interceptors.response.use(
  (r) => r,
  async (e) => {
    if (e.response?.status === 401 && !e.config?.url?.startsWith("/auth/")) {
      await tokenStorage.clear();
      expired();
    }
    return Promise.reject(e);
  },
);
export const media = (p?: string) =>
  p ? `${API_URL.replace(/\/$/, "")}/${p.replace(/^\//, "")}` : undefined;
export const message = (e: unknown) =>
  axios.isAxiosError(e)
    ? (e.response?.data?.message ??
      "Không kết nối được máy chủ. Kiểm tra API URL và mạng.")
    : e instanceof Error
      ? e.message
      : "Có lỗi xảy ra.";
>>>>>>> cc446db9c13ac552e16f20ddb00a054914ac4ff0
