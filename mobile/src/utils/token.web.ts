<<<<<<< HEAD
const TOKEN_KEY = "bike_rental_auth_token";

export async function saveToken(token: string): Promise<void> {
  try {
    if (typeof window !== "undefined" && window.localStorage) {
      window.localStorage.setItem(TOKEN_KEY, token);
    }
  } catch (err) {
    console.warn("Web saveToken error:", err);
  }
}

export async function getToken(): Promise<string | null> {
  try {
    if (typeof window !== "undefined" && window.localStorage) {
      return window.localStorage.getItem(TOKEN_KEY);
    }
    return null;
  } catch (err) {
    console.warn("Web getToken error:", err);
    return null;
  }
}

export async function removeToken(): Promise<void> {
  try {
    if (typeof window !== "undefined" && window.localStorage) {
      window.localStorage.removeItem(TOKEN_KEY);
    }
  } catch (err) {
    console.warn("Web removeToken error:", err);
  }
}

=======
// Session storage limits persistence to this browser tab; any same-origin XSS can read it.
export const tokenStorage = {
  get: async () => sessionStorage.getItem("bike-token"),
  set: async (v: string) => {
    sessionStorage.setItem("bike-token", v);
  },
  clear: async () => {
    sessionStorage.removeItem("bike-token");
  },
};
>>>>>>> cc446db9c13ac552e16f20ddb00a054914ac4ff0
