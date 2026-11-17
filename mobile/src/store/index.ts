import { configureStore } from "@reduxjs/toolkit";
<<<<<<< HEAD
import { TypedUseSelectorHook, useDispatch, useSelector } from "react-redux";
import sessionReducer from "../slices/session";
import dataReducer from "../slices/data";

export const store = configureStore({
  reducer: {
    session: sessionReducer,
    data: dataReducer,
  },
  middleware: (getDefaultMiddleware) =>
    getDefaultMiddleware({
      serializableCheck: false,
    }),
});

export type RootState = ReturnType<typeof store.getState>;
export type AppDispatch = typeof store.dispatch;

export const useAppDispatch = () => useDispatch<AppDispatch>();
export const useAppSelector: TypedUseSelectorHook<RootState> = useSelector;

=======
import { useDispatch, useSelector } from "react-redux";
import session from "../slices/session";
import data from "../slices/data";
export const store = configureStore({ reducer: { session, data } });
export type RootState = ReturnType<typeof store.getState>;
export const useAppDispatch = useDispatch.withTypes<typeof store.dispatch>();
export const useAppSelector = useSelector.withTypes<RootState>();
>>>>>>> cc446db9c13ac552e16f20ddb00a054914ac4ff0
