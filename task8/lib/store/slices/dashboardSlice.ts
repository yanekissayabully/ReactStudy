import { createSlice, isAnyOf } from "@reduxjs/toolkit";
import {
  createItem,
  deleteItem,
  updateItem,
} from "../thunks/itemsThunks";
import type { DashboardState } from "../state";
import { fetchAllItems } from "../thunks/dashboardThunks";

const initialState: DashboardState = {
  ids: [],
  status: "idle",
  error: null,
  requestId: null,
  fetchedAt: null,
};

const dashboardSlice = createSlice({
  name: "dashboard",
  initialState,
  reducers: {},
  extraReducers: (builder) => {
    builder
      .addCase(fetchAllItems.pending, (state, action) => {
        state.status = "loading";
        state.error = null;
        state.requestId = action.meta.requestId;
      })
      .addCase(fetchAllItems.fulfilled, (state, action) => {
        if (action.meta.requestId !== state.requestId) return;
        state.ids = action.payload.items.map((item) => item.id);
        state.fetchedAt = action.payload.fetchedAt;
        state.status = "succeeded";
      })
      .addCase(fetchAllItems.rejected, (state, action) => {
        if (action.meta.requestId !== state.requestId) return;
        if (action.meta.aborted) {
          state.status = "idle";
          return;
        }
        state.status = "failed";
        state.error = action.error.message ?? "Unknown error";
      })
      .addMatcher(
        isAnyOf(createItem.fulfilled, updateItem.fulfilled, deleteItem.fulfilled),
        (state) => {
          state.fetchedAt = null;
        },
      );
  },
});

export default dashboardSlice.reducer;
