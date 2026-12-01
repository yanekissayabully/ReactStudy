"use client";

/** Data-fetching hooks: every one exposes data, loading and error states. */
import { useCallback, useEffect, useMemo } from "react";
import { useLocale, useLocaleReady } from "@/hooks/useLocale";
import { apiQueryString, ghostQueryString, parseGhostQuery } from "@/lib/ghostQuery";
import { selectGhostMap, selectListGhosts } from "@/lib/store/selectors";
import { fetchCatalogStats, fetchGhost, fetchGhostPage, fetchMissingGhosts } from "@/lib/store/slices/ghostsSlice";
import { useAppDispatch, useAppSelector } from "@/lib/store/store";
import type { Ghost, GhostQuery } from "@/lib/types";

export function useGhostList(query: GhostQuery) {
  const dispatch = useAppDispatch();
  const ghosts = useAppSelector(selectListGhosts);
  const list = useAppSelector((state) => state.ghosts.list);
  // The string is the dependency: equal queries never start a new request.
  const key = ghostQueryString(query);
  const stable = useMemo(() => parseGhostQuery(new URLSearchParams(key)), [key]);

  const locale = useLocale();
  // Waiting for the language avoids requesting the first page twice.
  const localeReady = useLocaleReady();

  useEffect(() => {
    if (!localeReady) return;
    const request = dispatch(fetchGhostPage({ query: stable, locale }));
    return () => request.abort();
  }, [dispatch, stable, locale, localeReady, list.epoch]);

  const retry = useCallback(
    () => void dispatch(fetchGhostPage({ query: stable, locale, force: true })),
    [dispatch, stable, locale],
  );

  const current = list.key === apiQueryString(stable, locale) && list.loadedAt > 0;

  return {
    ghosts,
    total: list.total,
    page: list.page,
    totalPages: list.totalPages,
    /** Nothing to show yet. */
    loading: !current && ghosts.length === 0 && list.status !== "failed",
    /** Old results are visible while newer ones are loading. */
    refreshing: !current && list.status === "loading" && ghosts.length > 0,
    error: list.status === "failed" ? list.error : null,
    current,
    retry,
  };
}

export function useGhost(id: number) {
  const dispatch = useAppDispatch();
  const ghost = useAppSelector((state) => state.ghosts.byId[id]);
  const entry = useAppSelector((state) => state.ghosts.details[id]);
  const invalid = !Number.isInteger(id) || id <= 0;

  useEffect(() => {
    // Details are requested separately from the list.
    if (!invalid) void dispatch(fetchGhost({ id }));
  }, [dispatch, id, invalid]);

  const retry = useCallback(() => void dispatch(fetchGhost({ id, force: true })), [dispatch, id]);
  const failed = entry?.status === "failed";

  return {
    ghost,
    notFound: invalid || Boolean(entry?.notFound),
    error: failed && !ghost && !entry.notFound ? entry.error : null,
    loading: !invalid && !ghost && !failed,
    retry,
  };
}

export function useGhostsByIds(ids: number[]) {
  const dispatch = useAppDispatch();
  const byId = useAppSelector(selectGhostMap);
  const batch = useAppSelector((state) => state.ghosts.batch);
  const key = ids.join(",");

  const load = useCallback(() => {
    if (key) void dispatch(fetchMissingGhosts(key.split(",").map(Number)));
  }, [dispatch, key]);

  useEffect(load, [load]);

  const ghosts = useMemo<Ghost[]>(
    () => (key ? key.split(",").flatMap((id) => byId[Number(id)] ?? []) : []),
    [byId, key],
  );
  const complete = ghosts.length === ids.length;

  return {
    ghosts,
    loading: !complete && batch.status !== "failed",
    error: !complete && batch.status === "failed" ? batch.error : null,
    retry: load,
  };
}

export function useCatalogStats() {
  const dispatch = useAppDispatch();
  const stats = useAppSelector((state) => state.ghosts.stats);

  const load = useCallback(() => void dispatch(fetchCatalogStats()), [dispatch]);
  useEffect(load, [load]);

  return { data: stats.data, error: stats.status === "failed" ? stats.error : null, retry: load };
}
