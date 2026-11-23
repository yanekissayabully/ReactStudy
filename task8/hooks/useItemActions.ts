"use client";

import { useCallback } from "react";
import type { ItemChanges, ItemInput } from "@/lib/types";
import { useAppDispatch } from "@/lib/store/hooks";
import {
  createItem,
  deleteItem,
  updateItem,
} from "@/lib/store/thunks/itemsThunks";

export function useItemActions() {
  const dispatch = useAppDispatch();

  const create = useCallback(
    async (input: ItemInput) => {
      const { item } = await dispatch(createItem(input)).unwrap();
      return item;
    },
    [dispatch],
  );

  const update = useCallback(
    async (id: number, changes: ItemChanges) => {
      const { item } = await dispatch(updateItem({ id, changes })).unwrap();
      return item;
    },
    [dispatch],
  );

  const remove = useCallback(
    async (id: number) => {
      await dispatch(deleteItem(id)).unwrap();
    },
    [dispatch],
  );

  return { create, update, remove };
}
