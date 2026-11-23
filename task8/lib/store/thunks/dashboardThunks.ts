import { getAllItems } from "@/services/service";
import type { Item } from "@/lib/types";
import { createAppThunk } from "../createAppThunk";
import { isFresh } from "../state";

export interface FetchAllItemsResult {
  items: Item[];
  fetchedAt: number;
}

export const fetchAllItems = createAppThunk<
  FetchAllItemsResult,
  { force?: boolean } | undefined
>(
  "dashboard/fetchAll",
  async (_arg, { signal }) => {
    const items = await getAllItems(signal);
    return { items, fetchedAt: Date.now() };
  },
  {
    condition: (arg, { getState }) => {
      if (arg?.force) return true;
      const state = getState().dashboard;
      return !(state.status === "succeeded" && isFresh(state.fetchedAt));
    },
  },
);
