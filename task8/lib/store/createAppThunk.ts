import { createAsyncThunk, type ThunkDispatch, type UnknownAction } from "@reduxjs/toolkit";
import type { RootState } from "./state";

export type AppDispatch = ThunkDispatch<RootState, unknown, UnknownAction>;

export const createAppThunk = createAsyncThunk.withTypes<{
  state: RootState;
  dispatch: AppDispatch;
}>();
