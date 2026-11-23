"use client";

import { useCallback, useEffect } from "react";
import { useAppDispatch, useAppSelector } from "@/lib/store/hooks";
import { selectDetailEntry, selectItemById } from "@/lib/store/selectors";
import { fetchItem } from "@/lib/store/thunks/itemsThunks";

export function useItem(id: number) {
  const dispatch = useAppDispatch();
  const item = useAppSelector((state) => selectItemById(state, id));
  const entry = useAppSelector((state) => selectDetailEntry(state, id));

  useEffect(() => {
    const request = dispatch(fetchItem({ id }));
    return () => request.abort();
  }, [dispatch, id]);

  const retry = useCallback(
    () => void dispatch(fetchItem({ id, force: true })),
    [dispatch, id],
  );

  const missing = !item && entry?.missing === true;
  const failed = !item && entry?.status === "failed";

  return {
    item,
    error: entry?.error ?? null,
    isPending: !item && !missing && !failed,
    isError: failed,
    isMissing: missing,
    retry,
  };
}
