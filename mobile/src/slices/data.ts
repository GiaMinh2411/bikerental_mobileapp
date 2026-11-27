import { createSlice, createAsyncThunk } from "@reduxjs/toolkit";
import api from "../services/api";
import {
  BikeModel,
  BikeType,
  Station,
  Rental,
  AvailabilityQuote,
  AdviceResponse,
  Coupon,
  SearchContext,
} from "../types";

interface DataState {
  models: BikeModel[];
  currentModel: BikeModel | null;
  types: BikeType[];
  stations: Station[];
  currentStation: Station | null;
  rentals: Rental[];
  currentRental: Rental | null;
  quote: AvailabilityQuote | null;
  favorites: BikeModel[];
  coupons: Coupon[];
  searchContext: SearchContext;
  advice: AdviceResponse | null;
  isLoadingModels: boolean;
  isLoadingStations: boolean;
  isLoadingRentals: boolean;
  isActionLoading: boolean;
  isLoadingAdvice: boolean;
  error: string | null;
  actionSuccessMessage: string | null;
}

const initialState: DataState = {
  models: [],
  currentModel: null,
  types: [],
  stations: [],
  currentStation: null,
  rentals: [],
  currentRental: null,
  quote: null,
  favorites: [],
  coupons: [],
  searchContext: {},
  advice: null,
  isLoadingModels: false,
  isLoadingStations: false,
  isLoadingRentals: false,
  isActionLoading: false,
  isLoadingAdvice: false,
  error: null,
  actionSuccessMessage: null,
};

export const fetchTypes = createAsyncThunk(
  "data/fetchTypes",
  async () => {
    const res = await api.get<BikeType[]>("/types");
    return res.data;
  },
  {
    condition: (_arg, { getState }) => {
      const state = getState() as { data: DataState };
      if (state.data?.types && state.data.types.length > 0) {
        return false;
      }
    },
  }
);

export const fetchModels = createAsyncThunk(
  "data/fetchModels",
  async (
    params?: {
      q?: string;
      type?: number;
      category?: "all" | "self" | "electric";
      station?: number;
      max?: number;
      sort?: "price_asc" | "price_desc" | "name";
    }
  ) => {
    const res = await api.get<BikeModel[]>("/models", { params: params || {} });
    return res.data;
  }
);

export const fetchModelDetail = createAsyncThunk(
  "data/fetchModelDetail",
  async (id: number) => {
    const res = await api.get<BikeModel>(`/models/${id}`);
    return res.data;
  }
);

export const fetchStations = createAsyncThunk(
  "data/fetchStations",
  async (force?: boolean) => {
    const res = await api.get<Station[]>("/stations");
    return res.data;
  },
  {
    condition: (force, { getState }) => {
      if (force) return true;
      const state = getState() as { data: DataState };
      if (state.data?.stations && state.data.stations.length > 0) {
        return false;
      }
    },
  }
);

export const fetchStationDetail = createAsyncThunk(
  "data/fetchStationDetail",
  async (id: number) => {
    const res = await api.get<Station>(`/stations/${id}`);
    return res.data;
  }
);

export const fetchCoupons = createAsyncThunk("data/fetchCoupons", async () => {
  const res = await api.get<Coupon[]>("/coupons");
  return res.data;
});

export const checkAvailability = createAsyncThunk(
  "data/checkAvailability",
  async (
    data: {
      model_id: number;
      station_id: number;
      start: string;
      end: string;
      coupon_code?: string;
    },
    { rejectWithValue }
  ) => {
    try {
      const res = await api.post<AvailabilityQuote>("/availability", data);
      return res.data;
    } catch (err: any) {
      return rejectWithValue(err.message || "Không thể kiểm tra lịch xe.");
    }
  }
);

export const fetchRentals = createAsyncThunk(
  "data/fetchRentals",
  async (_, { rejectWithValue }) => {
    try {
      const res = await api.get<Rental[]>("/rentals");
      return res.data;
    } catch (err: any) {
      return rejectWithValue(err.message || "Không thể tải danh sách đơn thuê.");
    }
  }
);

export const fetchRentalDetail = createAsyncThunk(
  "data/fetchRentalDetail",
  async (id: number, { rejectWithValue }) => {
    try {
      const res = await api.get<Rental>(`/rentals/${id}`);
      return res.data;
    } catch (err: any) {
      return rejectWithValue(err.message || "Không tìm thấy đơn thuê.");
    }
  }
);

export const createRental = createAsyncThunk(
  "data/createRental",
  async (
    data: {
      model_id: number;
      station_id: number;
      start: string;
      end: string;
      coupon_code?: string;
    },
    { rejectWithValue }
  ) => {
    try {
      const res = await api.post<Rental>("/rentals", data);
      return res.data;
    } catch (err: any) {
      return rejectWithValue(err.message || "Đặt xe thất bại.");
    }
  }
);

export const transitionRental = createAsyncThunk(
  "data/transitionRental",
  async (
    {
      id,
      action,
      options,
    }: {
      id: number;
      action: "cancel" | "pickup" | "return";
      options?: { return_station_id?: number };
    },
    { rejectWithValue }
  ) => {
    try {
      const res = await api.post<Rental>(
        `/rentals/${id}/${action}`,
        options || {}
      );
      return { rental: res.data, action };
    } catch (err: any) {
      return rejectWithValue(err.message || "Thao tác không thành công.");
    }
  }
);

export const extendRentalThunk = createAsyncThunk(
  "data/extendRental",
  async (
    { id, hours }: { id: number; hours: number },
    { rejectWithValue }
  ) => {
    try {
      const res = await api.post<Rental>(`/rentals/${id}/extend`, { hours });
      return res.data;
    } catch (err: any) {
      return rejectWithValue(err.message || "Gia hạn không thành công.");
    }
  }
);

export const submitRentalReview = createAsyncThunk(
  "data/submitRentalReview",
  async (
    {
      id,
      rating,
      content,
    }: { id: number; rating: number; content: string },
    { rejectWithValue }
  ) => {
    try {
      const res = await api.post(`/rentals/${id}/review`, { rating, content });
      return res.data;
    } catch (err: any) {
      return rejectWithValue(err.message || "Gửi đánh giá thất bại.");
    }
  }
);

export const fetchFavorites = createAsyncThunk(
  "data/fetchFavorites",
  async (_, { rejectWithValue }) => {
    try {
      const res = await api.get<BikeModel[]>("/favorites");
      return res.data;
    } catch (err: any) {
      return rejectWithValue(err.message || "Không thể tải danh sách yêu thích.");
    }
  }
);

export const toggleFavorite = createAsyncThunk(
  "data/toggleFavorite",
  async (
    { model, isFavorite }: { model: BikeModel; isFavorite: boolean },
    { rejectWithValue }
  ) => {
    try {
      if (isFavorite) {
        await api.delete(`/favorites/${model.id}`);
        return { modelId: model.id, isFavorite: false };
      } else {
        await api.put(`/favorites/${model.id}`);
        return { model, isFavorite: true };
      }
    } catch (err: any) {
      return rejectWithValue(err.message || "Không thể cập nhật yêu thích.");
    }
  }
);

export const fetchAdvice = createAsyncThunk(
  "data/fetchAdvice",
  async (
    data: {
      budget: number;
      purpose: string;
      station_id: number;
      start: string;
      end: string;
      type_id?: number;
    },
    { rejectWithValue }
  ) => {
    try {
      const res = await api.post<AdviceResponse>("/advice", data);
      return res.data;
    } catch (err: any) {
      return rejectWithValue(err.message || "Không thể lấy gợi ý xe.");
    }
  }
);

export const dataSlice = createSlice({
  name: "data",
  initialState,
  reducers: {
    clearDataError: (state) => {
      state.error = null;
    },
    clearActionMessage: (state) => {
      state.actionSuccessMessage = null;
    },
    clearQuote: (state) => {
      state.quote = null;
    },
    setSearchContext: (state, action) => {
      state.searchContext = { ...state.searchContext, ...action.payload };
    },
  },
  extraReducers: (builder) => {
    // Coupons
    builder.addCase(fetchCoupons.fulfilled, (state, action) => {
      state.coupons = action.payload;
    });
    // Types
    builder.addCase(fetchTypes.fulfilled, (state, action) => {
      state.types = action.payload;
    });

    // Models
    builder
      .addCase(fetchModels.pending, (state) => {
        state.isLoadingModels = true;
        state.error = null;
      })
      .addCase(fetchModels.fulfilled, (state, action) => {
        state.isLoadingModels = false;
        state.models = action.payload;
      })
      .addCase(fetchModels.rejected, (state, action) => {
        state.isLoadingModels = false;
        state.error = (action.error.message as string) || "Lỗi tải xe.";
      });

    // Model detail
    builder
      .addCase(fetchModelDetail.pending, (state) => {
        state.isActionLoading = true;
      })
      .addCase(fetchModelDetail.fulfilled, (state, action) => {
        state.isActionLoading = false;
        state.currentModel = action.payload;
      })
      .addCase(fetchModelDetail.rejected, (state) => {
        state.isActionLoading = false;
      });

    // Stations
    builder
      .addCase(fetchStations.pending, (state) => {
        state.isLoadingStations = true;
      })
      .addCase(fetchStations.fulfilled, (state, action) => {
        state.isLoadingStations = false;
        state.stations = action.payload;
      })
      .addCase(fetchStations.rejected, (state) => {
        state.isLoadingStations = false;
      });

    // Station detail
    builder
      .addCase(fetchStationDetail.pending, (state) => {
        state.isActionLoading = true;
      })
      .addCase(fetchStationDetail.fulfilled, (state, action) => {
        state.isActionLoading = false;
        state.currentStation = action.payload;
      })
      .addCase(fetchStationDetail.rejected, (state) => {
        state.isActionLoading = false;
      });

    // Quote
    builder
      .addCase(checkAvailability.pending, (state) => {
        state.isActionLoading = true;
        state.error = null;
      })
      .addCase(checkAvailability.fulfilled, (state, action) => {
        state.isActionLoading = false;
        state.quote = action.payload;
        state.error = null;
      })
      .addCase(checkAvailability.rejected, (state, action) => {
        state.isActionLoading = false;
        state.quote = null;
        state.error = (action.payload as string) || "Không thể kiểm tra lịch xe.";
      });

    // Rentals list
    builder
      .addCase(fetchRentals.pending, (state) => {
        state.isLoadingRentals = true;
      })
      .addCase(fetchRentals.fulfilled, (state, action) => {
        state.isLoadingRentals = false;
        state.rentals = action.payload;
      })
      .addCase(fetchRentals.rejected, (state, action) => {
        state.isLoadingRentals = false;
        state.error = (action.payload as string) || "Lỗi tải đơn thuê.";
      });

    // Rental detail
    builder
      .addCase(fetchRentalDetail.pending, (state) => {
        state.isActionLoading = true;
      })
      .addCase(fetchRentalDetail.fulfilled, (state, action) => {
        state.isActionLoading = false;
        state.currentRental = action.payload;
      })
      .addCase(fetchRentalDetail.rejected, (state) => {
        state.isActionLoading = false;
      });

    // Create rental
    builder
      .addCase(createRental.pending, (state) => {
        state.isActionLoading = true;
        state.error = null;
      })
      .addCase(createRental.fulfilled, (state, action) => {
        state.isActionLoading = false;
        state.currentRental = action.payload;
        state.rentals.unshift(action.payload);
        state.actionSuccessMessage = "Đặt xe thành công!";
      })
      .addCase(createRental.rejected, (state, action) => {
        state.isActionLoading = false;
        state.error = (action.payload as string) || "Đặt xe thất bại.";
      });

    // Transition rental (cancel, pickup, return)
    builder
      .addCase(transitionRental.pending, (state) => {
        state.isActionLoading = true;
        state.error = null;
      })
      .addCase(transitionRental.fulfilled, (state, action) => {
        state.isActionLoading = false;
        const updated = action.payload.rental;
        state.currentRental = updated;
        state.rentals = state.rentals.map((r) =>
          r.id === updated.id ? updated : r
        );
        if (action.payload.action === "pickup") {
          state.actionSuccessMessage = "Nhận xe thành công!";
        } else if (action.payload.action === "return") {
          state.actionSuccessMessage = "Trả xe và hoàn tất thanh toán thành công!";
        } else if (action.payload.action === "cancel") {
          state.actionSuccessMessage = "Đã hủy đơn thuê.";
        }
      })
      .addCase(transitionRental.rejected, (state, action) => {
        state.isActionLoading = false;
        state.error = (action.payload as string) || "Thao tác thất bại.";
      })
      .addCase(extendRentalThunk.pending, (state) => {
        state.isActionLoading = true;
        state.error = null;
      })
      .addCase(extendRentalThunk.fulfilled, (state, action) => {
        state.isActionLoading = false;
        state.currentRental = action.payload;
        state.rentals = state.rentals.map((r) =>
          r.id === action.payload.id ? action.payload : r
        );
        state.actionSuccessMessage = "Gia hạn thời gian thuê thành công!";
      })
      .addCase(extendRentalThunk.rejected, (state, action) => {
        state.isActionLoading = false;
        state.error = (action.payload as string) || "Gia hạn thất bại.";
      })
      .addCase(submitRentalReview.pending, (state) => {
        state.isActionLoading = true;
        state.error = null;
      })
      .addCase(submitRentalReview.fulfilled, (state, action) => {
        state.isActionLoading = false;
        if (state.currentRental) {
          state.currentRental.review = action.payload;
        }
        state.actionSuccessMessage = "Gửi đánh giá thành công!";
      })
      .addCase(submitRentalReview.rejected, (state, action) => {
        state.isActionLoading = false;
        state.error = (action.payload as string) || "Gửi đánh giá thất bại.";
      });

    // Favorites
    builder
      .addCase(fetchFavorites.fulfilled, (state, action) => {
        state.favorites = action.payload;
      });

    builder
      .addCase(toggleFavorite.fulfilled, (state, action) => {
        if ("model" in action.payload && action.payload.model) {
          state.favorites.push(action.payload.model);
        } else if ("modelId" in action.payload) {
          state.favorites = state.favorites.filter(
            (m) => m.id !== action.payload.modelId
          );
        }
      });

    // Advice
    builder
      .addCase(fetchAdvice.pending, (state) => {
        state.isLoadingAdvice = true;
        state.error = null;
      })
      .addCase(fetchAdvice.fulfilled, (state, action) => {
        state.isLoadingAdvice = false;
        state.advice = action.payload;
      })
      .addCase(fetchAdvice.rejected, (state, action) => {
        state.isLoadingAdvice = false;
        state.error = (action.payload as string) || "Không thể tải gợi ý.";
      });
  },
});

export const {
  clearDataError,
  clearActionMessage,
  clearQuote,
  setSearchContext,
} = dataSlice.actions;
export default dataSlice.reducer;
