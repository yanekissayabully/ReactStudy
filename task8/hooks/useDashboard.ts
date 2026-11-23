"use client";

import { useCallback, useEffect } from "react";
import type { Filters } from "@/lib/stats";
import { useAppDispatch, useAppSelector } from "@/lib/store/hooks";
import { selectDashboardStats } from "@/lib/store/selectors";
import { fetchAllItems } from "@/lib/store/thunks/dashboardThunks";

export function useDashboard(filters: Filters, today: Date) {
  const dispatch = useAppDispatch();
  const stats = useAppSelector((state) =>
    selectDashboardStats(state, filters, today.getTime()),
  );
  const status = useAppSelector((state) => state.dashboard.status);
  const error = useAppSelector((state) => state.dashboard.error);
  const hasData = useAppSelector(
    (state) =>
      state.dashboard.ids.length > 0 || state.dashboard.status === "succeeded",
  );

  useEffect(() => {
    const request = dispatch(fetchAllItems(undefined));
    return () => request.abort();
  }, [dispatch]);

  const reload = useCallback(
    () => void dispatch(fetchAllItems({ force: true })),
    [dispatch],
  );

  return {
    stats: hasData ? stats : null,
    error,
    isError: status === "failed" && !hasData,
    isFetching: status === "loading",
    reload,
  };
}
