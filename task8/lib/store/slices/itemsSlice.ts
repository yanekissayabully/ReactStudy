import {
  createEntityAdapter,
  createSlice,
  isAnyOf,
  isPending,
  isRejected,
} from "@reduxjs/toolkit";
import type { Item } from "@/lib/types";
import type { DetailEntry, ItemsState } from "../state";
import { fetchAllItems } from "../thunks/dashboardThunks";
import {
  createItem,
  deleteItem,
  fetchItem,
  updateItem,
} from "../thunks/itemsThunks";
import { fetchItemsPage } from "../thunks/listThunks";

export const itemsAdapter = createEntityAdapter<Item>();

const initialState: ItemsState = itemsAdapter.getInitialState({
  details: {},
  currentId: null,
  mutation: { status: "idle", error: null },
});

function entryFor(state: ItemsState, id: number): DetailEntry {
  state.details[id] ??= {
    status: "idle",
    error: null,
    requestId: null,
    fetchedAt: null,
    missing: false,
  };
  return state.details[id];
}

const mutations = [createItem, updateItem, deleteItem] as const;

const itemsSlice = createSlice({
  name: "items",
  initialState,
  reducers: {},
  extraReducers: (builder) => {
    builder
      .addCase(fetchItem.pending, (state, action) => {
        const entry = entryFor(state, action.meta.arg.id);
        entry.status = "loading";
        entry.error = null;
        entry.requestId = action.meta.requestId;
        state.currentId = action.meta.arg.id;
      })
      .addCase(fetchItem.fulfilled, (state, action) => {
        const { id, item, fetchedAt } = action.payload;
        const entry = entryFor(state, id);
        if (entry.requestId !== action.meta.requestId) return;
        if (item) {
          itemsAdapter.upsertOne(state, item);
          entry.missing = false;
        } else {
          itemsAdapter.removeOne(state, id);
          entry.missing = true;
        }
        entry.status = "succeeded";
        entry.fetchedAt = fetchedAt;
      })
      .addCase(fetchItem.rejected, (state, action) => {
        const entry = entryFor(state, action.meta.arg.id);
        if (entry.requestId !== action.meta.requestId) return;
        if (action.meta.aborted) {
          entry.status = "idle";
          return;
        }
        entry.status = "failed";
        entry.error = action.error.message ?? "Unknown error";
      })
      .addCase(fetchItemsPage.fulfilled, (state, action) => {
        itemsAdapter.upsertMany(state, action.payload.page.items);
      })
      .addCase(fetchAllItems.fulfilled, (state, action) => {
        itemsAdapter.upsertMany(state, action.payload.items);
      })
      .addMatcher(isAnyOf(createItem.fulfilled, updateItem.fulfilled), (state, action) => {
        const { item, fetchedAt } = action.payload;
        itemsAdapter.upsertOne(state, item);
        state.details[item.id] = {
          status: "succeeded",
          error: null,
          requestId: null,
          fetchedAt,
          missing: false,
        };
        state.mutation = { status: "succeeded", error: null };
      })
      .addMatcher(deleteItem.fulfilled.match, (state, action) => {
        const { id, fetchedAt } = action.payload;
        itemsAdapter.removeOne(state, id);
        state.details[id] = {
          status: "succeeded",
          error: null,
          requestId: null,
          fetchedAt,
          missing: true,
        };
        state.mutation = { status: "succeeded", error: null };
      })
      .addMatcher(isPending(...mutations), (state) => {
        state.mutation = { status: "loading", error: null };
      })
      .addMatcher(isRejected(...mutations), (state, action) => {
        state.mutation = {
          status: "failed",
          error: action.error.message ?? "Unknown error",
        };
      });
  },
});

export default itemsSlice.reducer;
