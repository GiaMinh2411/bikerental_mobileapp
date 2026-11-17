import * as SecureStore from "expo-secure-store";
<<<<<<< HEAD
import { Platform } from "react-native";

const TOKEN_KEY = "bike_rental_auth_token";

export async function saveToken(token: string): Promise<void> {
  try {
    if (Platform.OS === "web") {
      if (typeof window !== "undefined" && window.localStorage) {
        window.localStorage.setItem(TOKEN_KEY, token);
      }
    } else {
      await SecureStore.setItemAsync(TOKEN_KEY, token);
    }
  } catch (err) {
    console.warn("Error saving token:", err);
  }
}

export async function getToken(): Promise<string | null> {
  try {
    if (Platform.OS === "web") {
      if (typeof window !== "undefined" && window.localStorage) {
        return window.localStorage.getItem(TOKEN_KEY);
      }
      return null;
    }
    return await SecureStore.getItemAsync(TOKEN_KEY);
  } catch (err) {
    console.warn("Error getting token:", err);
    return null;
  }
}

export async function removeToken(): Promise<void> {
  try {
    if (Platform.OS === "web") {
      if (typeof window !== "undefined" && window.localStorage) {
        window.localStorage.removeItem(TOKEN_KEY);
      }
    } else {
      await SecureStore.deleteItemAsync(TOKEN_KEY);
    }
  } catch (err) {
    console.warn("Error removing token:", err);
  }
}

=======
export const tokenStorage = {
  get: () => SecureStore.getItemAsync("bike-token"),
  set: (v: string) => SecureStore.setItemAsync("bike-token", v),
  clear: () => SecureStore.deleteItemAsync("bike-token"),
};
>>>>>>> cc446db9c13ac552e16f20ddb00a054914ac4ff0
