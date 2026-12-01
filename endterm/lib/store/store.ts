import { configureStore } from "@reduxjs/toolkit";
import { useDispatch, useSelector } from "react-redux";
import ghosts from "./slices/ghostsSlice";
import workspace from "./slices/workspaceSlice";

export function makeStore() {
  return configureStore({
    reducer: { ghosts, workspace },
    middleware: (defaults) =>
      defaults({
        // changeAgency receives a business rule (a function) as its argument.
        serializableCheck: { ignoredActionPaths: ["meta.arg"] },
      }),
  });
}

export type AppStore = ReturnType<typeof makeStore>;
export type RootState = ReturnType<AppStore["getState"]>;

export const useAppDispatch = useDispatch.withTypes<AppStore["dispatch"]>();
export const useAppSelector = useSelector.withTypes<RootState>();
