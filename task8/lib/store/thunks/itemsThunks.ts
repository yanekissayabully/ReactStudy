import {
  createItem as createItemRequest,
  deleteItem as deleteItemRequest,
  getItem,
  updateItem as updateItemRequest,
} from "@/services/service";
import type { Item, ItemChanges, ItemInput } from "@/lib/types";
import { createAppThunk } from "../createAppThunk";
import { isFresh } from "../state";
import { fetchAllItems } from "./dashboardThunks";
import { fetchItemsPage } from "./listThunks";

export interface FetchItemResult {
  id: number;
  item: Item | null;
  fetchedAt: number;
}

export interface SavedItemResult {
  item: Item;
  fetchedAt: number;
}

export const fetchItem = createAppThunk<
  FetchItemResult,
  { id: number; force?: boolean }
>(
  "items/fetchOne",
  async ({ id }, { signal }) => {
    const item = await getItem(id, signal);
    return { id, item, fetchedAt: Date.now() };
  },
  {
    condition: ({ id, force }, { getState }) => {
      if (force) return true;
      const entry = getState().items.details[id];
      return !(entry?.status === "succeeded" && isFresh(entry.fetchedAt));
    },
  },
);

export const createItem = createAppThunk<SavedItemResult, ItemInput>(
  "items/create",
  async (input) => {
    const item = await createItemRequest(input);
    return { item, fetchedAt: Date.now() };
  },
);

export const updateItem = createAppThunk<
  SavedItemResult,
  { id: number; changes: ItemChanges }
>("items/update", async ({ id, changes }) => {
  const item = await updateItemRequest(id, changes);
  return { item, fetchedAt: Date.now() };
});

export const deleteItem = createAppThunk<
  { id: number; fetchedAt: number },
  number
>("items/delete", async (id) => {
  const { id: removedId } = await deleteItemRequest(id);
  return { id: removedId, fetchedAt: Date.now() };
});

export const refreshAfterReconnect = createAppThunk<void, void>(
  "items/refreshAfterReconnect",
  async (_arg, { dispatch, getState }) => {
    const { itemsList, dashboard, items } = getState();
    const jobs: Promise<unknown>[] = [];
    if (itemsList.query) {
      jobs.push(dispatch(fetchItemsPage({ query: itemsList.query, force: true })));
    }
    if (dashboard.fetchedAt !== null) {
      jobs.push(dispatch(fetchAllItems({ force: true })));
    }
    if (items.currentId !== null) {
      jobs.push(dispatch(fetchItem({ id: items.currentId, force: true })));
    }
    await Promise.all(jobs);
  },
);
