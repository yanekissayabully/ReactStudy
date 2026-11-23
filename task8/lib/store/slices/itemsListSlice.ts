import { createSlice, isAnyOf } from "@reduxjs/toolkit";
import {
  createItem,
  deleteItem,
  updateItem,
} from "../thunks/itemsThunks";
import type { ItemsListState } from "../state";
import { fetchItemsPage } from "../thunks/listThunks";

const initialState: ItemsListState = {
  ids: [],
  total: 0,
  page: 1,
  pageSize: 6,
  totalPages: 1,
  query: null,
  queryKey: null,
  status: "idle",
  error: null,
  requestId: null,
  fetchedAt: null,
};

const itemsListSlice = createSlice({
  name: "itemsList",
  initialState,
  reducers: {},
  extraReducers: (builder) => {
    builder
      .addCase(fetchItemsPage.pending, (state, action) => {
        state.status = "loading";
        state.error = null;
        state.requestId = action.meta.requestId;
        state.query = action.meta.arg.query;
      })
      .addCase(fetchItemsPage.fulfilled, (state, action) => {
        if (action.meta.requestId !== state.requestId) return;
        const { page, queryKey, fetchedAt } = action.payload;
        state.ids = page.items.map((item) => item.id);
        state.total = page.total;
        state.page = page.page;
        state.pageSize = page.pageSize;
        state.totalPages = page.totalPages;
        state.queryKey = queryKey;
        state.fetchedAt = fetchedAt;
        state.status = "succeeded";
      })
      .addCase(fetchItemsPage.rejected, (state, action) => {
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

export default itemsListSlice.reducer;
