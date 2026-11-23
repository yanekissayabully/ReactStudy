import { useDispatch, useSelector, useStore } from "react-redux";
import type { AppDispatch } from "./createAppThunk";
import type { AppStore } from "./store";
import type { RootState } from "./state";

export const useAppDispatch = useDispatch.withTypes<AppDispatch>();
export const useAppSelector = useSelector.withTypes<RootState>();
export const useAppStore = useStore.withTypes<AppStore>();
