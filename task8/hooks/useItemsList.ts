"use client";

import { useCallback, useEffect } from "react";
import type { ItemsQuery } from "@/lib/types";
import { useAppDispatch, useAppSelector } from "@/lib/store/hooks";
import { selectListPage } from "@/lib/store/selectors";
import { fetchItemsPage, queryKeyOf } from "@/lib/store/thunks/listThunks";

export function useItemsList(query: ItemsQuery) {
  const dispatch = useAppDispatch();
  const data = useAppSelector(selectListPage);
  const status = useAppSelector((state) => state.itemsList.status);
  const error = useAppSelector((state) => state.itemsList.error);
  const loadedKey = useAppSelector((state) => state.itemsList.queryKey);

  useEffect(() => {
    const request = dispatch(fetchItemsPage({ query }));
    return () => request.abort();
  }, [dispatch, query]);

  const retry = useCallback(
    () => void dispatch(fetchItemsPage({ query, force: true })),
    [dispatch, query],
  );

  const showingCurrent = data !== null && loadedKey === queryKeyOf(query);

  return {
    data: data ?? undefined,
    error,
    isError: status === "failed" && !showingCurrent,
    isRefreshing: status === "loading" && data !== null && !showingCurrent,
    retry,
  };
}
