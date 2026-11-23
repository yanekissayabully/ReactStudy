import { configureStore } from "@reduxjs/toolkit";
import dashboard from "./slices/dashboardSlice";
import items from "./slices/itemsSlice";
import itemsList from "./slices/itemsListSlice";

export function makeStore() {
  return configureStore({
    reducer: { items, itemsList, dashboard },
  });
}

export type AppStore = ReturnType<typeof makeStore>;
