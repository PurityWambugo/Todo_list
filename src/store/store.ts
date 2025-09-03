"use client";
import { configureStore } from "@reduxjs/toolkit";
import { todosApi } from "@/features/api/todosApi";
import uiReducer from "../features/uiSlice";
import { loadState, saveState } from "@/utils/localStorage";

//checks local storage for any previously saved state in localStorage from previous sessions
const preloadedState = loadState();

export const store = configureStore({
  reducer: {
    [todosApi.reducerPath]: todosApi.reducer, // Tells store to use the todosApi reducer for managing API state
    ui: uiReducer,
  },
  //get default middleware and add the RTKQ middleware for handling caching, invalidation, polling, etc.
  middleware: (getDefaultMiddleware) => getDefaultMiddleware().concat(todosApi.middleware),
});
store.subscribe(() => {
  // persist only UI (filter). RTKQ cache is not persisted to avoid loading outdated data
  saveState({ ui: store.getState().ui });
});

export type RootState = ReturnType<typeof store.getState>;
export type AppDispatch = typeof store.dispatch;
