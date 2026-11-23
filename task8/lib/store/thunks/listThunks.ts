import { getItems } from "@/services/service";
import type { ItemsPage, ItemsQuery } from "@/lib/types";
import { createAppThunk } from "../createAppThunk";
import { isFresh } from "../state";

export function queryKeyOf(query: ItemsQuery): string {
  return JSON.stringify(query);
}

interface FetchItemsPageArg {
  query: ItemsQuery;
  force?: boolean;
}

export interface FetchItemsPageResult {
  page: ItemsPage;
  queryKey: string;
  fetchedAt: number;
}

export const fetchItemsPage = createAppThunk<
  FetchItemsPageResult,
  FetchItemsPageArg
>(
  "itemsList/fetchPage",
  async ({ query }, { signal }) => {
    const page = await getItems(query, signal);
    return { page, queryKey: queryKeyOf(query), fetchedAt: Date.now() };
  },
  {
    condition: ({ query, force }, { getState }) => {
      if (force) return true;
      const state = getState().itemsList;
      const cached =
        state.status === "succeeded" &&
        state.queryKey === queryKeyOf(query) &&
        isFresh(state.fetchedAt);
      return !cached;
    },
  },
);
