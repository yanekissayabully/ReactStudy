import { createSelector } from "@reduxjs/toolkit";
import type { Ghost } from "@/lib/types";
import type { RootState } from "./store";

export const selectGhostMap = (state: RootState) => state.ghosts.byId;

/** Joins the ids of the current page with the cached ghosts. */
export const selectListGhosts = createSelector(
  [(state: RootState) => state.ghosts.list.ids, selectGhostMap],
  (ids, byId): Ghost[] => ids.flatMap((id) => byId[id] ?? []),
);
