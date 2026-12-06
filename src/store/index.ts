import { configureStore } from '@reduxjs/toolkit';
import { baseApi } from './api/baseApi';
import { appReducer, sidebarReducer } from './slices';

export const store = configureStore({
  reducer: {
    app: appReducer,
    sidebar: sidebarReducer,
    [baseApi.reducerPath]: baseApi.reducer,
  },
  middleware: (getDefaultMiddleware) =>
    getDefaultMiddleware().concat(baseApi.middleware),
});

export type AppStore = typeof store;
export type RootState = ReturnType<typeof store.getState>;
export type AppDispatch = typeof store.dispatch;
