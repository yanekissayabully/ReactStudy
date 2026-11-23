import type { EntityState } from "@reduxjs/toolkit";
import type { Item, ItemsQuery } from "@/lib/types";

export type RequestStatus = "idle" | "loading" | "succeeded" | "failed";

export const STALE_AFTER_MS = 30_000;

export function isFresh(fetchedAt: number | null, now = Date.now()): boolean {
  return fetchedAt !== null && now - fetchedAt < STALE_AFTER_MS;
}

export interface DetailEntry {
  status: RequestStatus;
  error: string | null;
  requestId: string | null;
  fetchedAt: number | null;
  missing: boolean;
}

export interface MutationState {
  status: RequestStatus;
  error: string | null;
}

export interface ItemsState extends EntityState<Item, number> {
  details: Record<number, DetailEntry>;
  currentId: number | null;
  mutation: MutationState;
}

export interface ItemsListState {
  ids: number[];
  total: number;
  page: number;
  pageSize: number;
  totalPages: number;
  query: ItemsQuery | null;
  queryKey: string | null;
  status: RequestStatus;
  error: string | null;
  requestId: string | null;
  fetchedAt: number | null;
}

export interface DashboardState {
  ids: number[];
  status: RequestStatus;
  error: string | null;
  requestId: string | null;
  fetchedAt: number | null;
}

export interface RootState {
  items: ItemsState;
  itemsList: ItemsListState;
  dashboard: DashboardState;
}
