import { createSelector } from "@reduxjs/toolkit";
import { applyFilters, computeStats, type Filters } from "@/lib/stats";
import type { Item, ItemsPage } from "@/lib/types";
import { itemsAdapter } from "./slices/itemsSlice";
import type { DetailEntry, RootState } from "./state";

const itemSelectors = itemsAdapter.getSelectors<RootState>(
  (state) => state.items,
);

export const selectItemEntities = itemSelectors.selectEntities;

export const selectItemById = (state: RootState, id: number): Item | undefined =>
  state.items.entities[id];

export const selectDetailEntry = (
  state: RootState,
  id: number,
): DetailEntry | undefined => state.items.details[id];

export const selectMutation = (state: RootState) => state.items.mutation;

const selectListIds = (state: RootState) => state.itemsList.ids;
const selectListMeta = (state: RootState) => state.itemsList;

export const selectListItems = createSelector(
  [selectListIds, selectItemEntities],
  (ids, entities) =>
    ids.map((id) => entities[id]).filter((item): item is Item => item !== undefined),
);

export const selectListPage = createSelector(
  [selectListItems, selectListMeta],
  (items, meta): ItemsPage | null =>
    meta.queryKey === null
      ? null
      : {
          items,
          total: meta.total,
          page: meta.page,
          pageSize: meta.pageSize,
          totalPages: meta.totalPages,
        },
);

const selectDashboardIds = (state: RootState) => state.dashboard.ids;

export const selectDashboardItems = createSelector(
  [selectDashboardIds, selectItemEntities],
  (ids, entities) =>
    ids.map((id) => entities[id]).filter((item): item is Item => item !== undefined),
);

export const selectDashboardStats = createSelector(
  [
    selectDashboardItems,
    (_state: RootState, filters: Filters) => filters.category,
    (_state: RootState, filters: Filters) => filters.status,
    (_state: RootState, _filters: Filters, todayMs: number) => todayMs,
  ],
  (items, category, status, todayMs) =>
    computeStats(applyFilters(items, { category, status }), new Date(todayMs)),
);
