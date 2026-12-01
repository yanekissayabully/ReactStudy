"use client";

import { useCallback, useMemo, useSyncExternalStore } from "react";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { DEFAULT_QUERY, ghostQueryString, parseGhostQuery } from "@/lib/ghostQuery";
import type { GhostQuery } from "@/lib/types";
import { getPreferredPageSize, setPreferredPageSize, subscribeGuest } from "@/services/guestStorage";

const FILTER_KEYS = [
  "search", "type", "rarity", "era", "temperament", "specialty", "weakness", "minSpook", "maxFee",
] as const;

/** The URL is the single source of truth for search, filters, sorting and paging. */
export function useGhostSearchParams() {
  const searchParams = useSearchParams();
  const router = useRouter();
  const pathname = usePathname();
  const preferred = useSyncExternalStore(subscribeGuest, getPreferredPageSize, () => null);

  const query = useMemo(() => {
    // The saved page size is used only when the URL does not set one.
    const fallback = parseGhostQuery(new URLSearchParams({ pageSize: preferred ?? "" })).pageSize;
    return parseGhostQuery(searchParams, fallback);
  }, [searchParams, preferred]);

  const update = useCallback(
    (patch: Partial<GhostQuery>, options: { replace?: boolean } = {}) => {
      // Any change except paging returns to the first page.
      const next = { ...query, page: 1, ...patch };
      if (patch.pageSize) setPreferredPageSize(patch.pageSize);
      // The page size is written relative to the global default, so a copied
      // link shows the same page to everybody.
      const qs = ghostQueryString(next, DEFAULT_QUERY.pageSize);
      const url = qs ? `${pathname}?${qs}` : pathname;
      if (options.replace) router.replace(url, { scroll: false });
      else router.push(url, { scroll: false });
    },
    [query, pathname, router],
  );

  const reset = useCallback(() => router.push(pathname, { scroll: false }), [router, pathname]);

  const activeFilters = useMemo(
    () => FILTER_KEYS.filter((key) => query[key] !== DEFAULT_QUERY[key]).length,
    [query],
  );

  return { query, update, reset, activeFilters };
}
