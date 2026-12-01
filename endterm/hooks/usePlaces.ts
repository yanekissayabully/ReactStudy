"use client";

import { useCallback } from "react";
import { removePlace, savePlace } from "@/lib/store/slices/workspaceSlice";
import { useAppDispatch, useAppSelector } from "@/lib/store/store";
import type { PlaceInput } from "@/lib/types";
import { SAMPLE_PLACES } from "@/lib/validation";
import { getLocale } from "@/lib/i18n";

export function usePlaces() {
  const dispatch = useAppDispatch();
  const places = useAppSelector((state) => state.workspace.places);

  const save = useCallback(
    (input: PlaceInput, id?: string) => dispatch(savePlace({ id, input })).unwrap(),
    [dispatch],
  );
  const remove = useCallback((id: string) => dispatch(removePlace(id)).unwrap(), [dispatch]);
  const addSamples = useCallback(async () => {
    // Newest first in the list, so the easiest place is saved last.
    for (const input of [...SAMPLE_PLACES[getLocale()]].reverse()) await save(input);
  }, [save]);

  return { places, save, remove, addSamples };
}
