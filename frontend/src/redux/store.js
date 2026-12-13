
import { configureStore } from "@reduxjs/toolkit";
import userReducer from "./userSlice";

import {
  persistReducer,
  persistStore,
} from "redux-persist";

import storageModule from "redux-persist/lib/storage";

// Fix Vite module default export wrapping
const storage = storageModule.default ?? storageModule;

const persistConfig = {
  key: "root",
  version: 1,
  storage,
};

const persistedReducer = persistReducer(
  persistConfig,
  userReducer
);

export const store = configureStore({
  reducer: {
    user: persistedReducer,
  },

  middleware: (getDefaultMiddleware) =>
    getDefaultMiddleware({
      serializableCheck: false,
    }),
});

export const persistor = persistStore(store);
