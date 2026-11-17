<<<<<<< HEAD
import { createSlice, createAsyncThunk, PayloadAction } from "@reduxjs/toolkit";
import api from "../services/api";
import { User } from "../types";
import { saveToken, getToken, removeToken } from "../utils/token";

interface SessionState {
  user: User | null;
  token: string | null;
  isLoading: boolean;
  isRestoring: boolean;
  error: string | null;
}

const initialState: SessionState = {
  user: null,
  token: null,
  isLoading: false,
  isRestoring: true,
  error: null,
};

export const restoreSession = createAsyncThunk(
  "session/restoreSession",
  async (_, { rejectWithValue }) => {
    try {
      const token = await getToken();
      if (!token) return { token: null, user: null };
      const res = await api.get<User>("/me");
      return { token, user: res.data };
    } catch {
      await removeToken();
      return rejectWithValue("Phiên đăng nhập đã hết hạn.");
    }
  }
);

export const loginUser = createAsyncThunk(
  "session/loginUser",
  async (
    credentials: { email: string; password: string },
    { rejectWithValue }
  ) => {
    try {
      const res = await api.post<{ user: User; token: string }>(
        "/auth/login",
        credentials
      );
      await saveToken(res.data.token);
      return res.data;
    } catch (err: any) {
      return rejectWithValue(err.message || "Đăng nhập thất bại.");
    }
  }
);

export const registerUser = createAsyncThunk(
  "session/registerUser",
  async (
    data: { email: string; password: string; full_name: string },
    { rejectWithValue }
  ) => {
    try {
      const res = await api.post<{ user: User; token: string }>(
        "/auth/register",
        data
      );
      await saveToken(res.data.token);
      return res.data;
    } catch (err: any) {
      return rejectWithValue(err.message || "Đăng ký thất bại.");
    }
  }
);

export const updateProfile = createAsyncThunk(
  "session/updateProfile",
  async (data: { full_name: string; phone: string }, { rejectWithValue }) => {
    try {
      const res = await api.patch<User>("/me", data);
      return res.data;
    } catch (err: any) {
      return rejectWithValue(err.message || "Cập nhật hồ sơ thất bại.");
    }
  }
);

export const logoutUser = createAsyncThunk("session/logoutUser", async () => {
  await removeToken();
  return null;
});

export const sessionSlice = createSlice({
  name: "session",
  initialState,
  reducers: {
    clearError: (state) => {
      state.error = null;
    },
  },
  extraReducers: (builder) => {
    // restoreSession
    builder
      .addCase(restoreSession.pending, (state) => {
        state.isRestoring = true;
      })
      .addCase(restoreSession.fulfilled, (state, action) => {
        state.isRestoring = false;
        state.token = action.payload.token;
        state.user = action.payload.user;
      })
      .addCase(restoreSession.rejected, (state) => {
        state.isRestoring = false;
        state.token = null;
        state.user = null;
      });

    // loginUser
    builder
      .addCase(loginUser.pending, (state) => {
        state.isLoading = true;
        state.error = null;
      })
      .addCase(loginUser.fulfilled, (state, action) => {
        state.isLoading = false;
        state.user = action.payload.user;
        state.token = action.payload.token;
        state.error = null;
      })
      .addCase(loginUser.rejected, (state, action) => {
        state.isLoading = false;
        state.error = (action.payload as string) || "Đăng nhập thất bại.";
      });

    // registerUser
    builder
      .addCase(registerUser.pending, (state) => {
        state.isLoading = true;
        state.error = null;
      })
      .addCase(registerUser.fulfilled, (state, action) => {
        state.isLoading = false;
        state.user = action.payload.user;
        state.token = action.payload.token;
        state.error = null;
      })
      .addCase(registerUser.rejected, (state, action) => {
        state.isLoading = false;
        state.error = (action.payload as string) || "Đăng ký thất bại.";
      });

    // updateProfile
    builder
      .addCase(updateProfile.pending, (state) => {
        state.isLoading = true;
        state.error = null;
      })
      .addCase(updateProfile.fulfilled, (state, action) => {
        state.isLoading = false;
        state.user = action.payload;
        state.error = null;
      })
      .addCase(updateProfile.rejected, (state, action) => {
        state.isLoading = false;
        state.error = (action.payload as string) || "Cập nhật thất bại.";
      });

    // logoutUser
    builder.addCase(logoutUser.fulfilled, (state) => {
      state.user = null;
      state.token = null;
      state.error = null;
    });
  },
});

export const { clearError } = sessionSlice.actions;
export default sessionSlice.reducer;

=======
import { createSlice, createAsyncThunk } from "@reduxjs/toolkit";
import { api, message } from "../services/api";
import { tokenStorage } from "../utils/token";
import { User } from "../types";
export const restore = createAsyncThunk("session/restore", async () => {
  if (!(await tokenStorage.get())) return null;
  return (await api.get<User>("/me")).data;
});
export const authenticate = createAsyncThunk(
  "session/auth",
  async (
    d: { email: string; password: string; full_name?: string },
    { rejectWithValue },
  ) => {
    try {
      const r = await api.post(
        d.full_name ? "/auth/register" : "/auth/login",
        d,
      );
      await tokenStorage.set(r.data.token);
      return r.data.user as User;
    } catch (e) {
      return rejectWithValue(message(e));
    }
  },
);
const slice = createSlice({
  name: "session",
  initialState: {
    user: null as User | null,
    ready: false,
    pending: false,
    error: "",
  },
  reducers: {
    signedOut: (s) => {
      s.user = null;
      s.error = "";
    },
    updated: (s, a) => {
      s.user = a.payload;
    },
  },
  extraReducers: (b) => {
    b.addCase(restore.pending, (s) => {
      s.pending = true;
    })
      .addCase(restore.fulfilled, (s, a) => {
        s.user = a.payload;
        s.ready = true;
        s.pending = false;
      })
      .addCase(restore.rejected, (s) => {
        s.ready = true;
        s.pending = false;
      });
    b.addCase(authenticate.pending, (s) => {
      s.pending = true;
      s.error = "";
    })
      .addCase(authenticate.fulfilled, (s, a) => {
        s.pending = false;
        s.user = a.payload;
      })
      .addCase(authenticate.rejected, (s, a) => {
        s.pending = false;
        s.error = String(a.payload ?? "Không đăng nhập được.");
      });
  },
});
export const { signedOut, updated } = slice.actions;
export default slice.reducer;
>>>>>>> cc446db9c13ac552e16f20ddb00a054914ac4ff0
