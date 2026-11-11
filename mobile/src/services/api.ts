import axios, { AxiosError } from "axios";
import { getToken } from "../utils/token";

export const API_BASE_URL =
  process.env.EXPO_PUBLIC_API_URL || "http://localhost:4000";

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

