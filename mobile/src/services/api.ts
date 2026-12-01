import axios, { AxiosError } from "axios";
import Constants from "expo-constants";
import { Platform } from "react-native";
import { getToken } from "../utils/token";

export function getResolvedApiBaseUrl(): string {
  const rawEnv = process.env.EXPO_PUBLIC_API_URL?.trim();
  const envUrl = rawEnv ? rawEnv.replace(/\/+$/, "") : "";
  if (envUrl && !envUrl.includes("localhost") && !envUrl.includes("127.0.0.1")) {
    return envUrl;
  }

  // On Web production domains, default to same-origin when backend serves the web bundle
  if (Platform.OS === "web") {
    if (typeof window !== "undefined" && window.location?.origin) {
      const host = window.location.hostname;
      if (host !== "localhost" && host !== "127.0.0.1") {
        return window.location.origin;
      }
    }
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

