/** Server cache of the ghost catalog: one copy of each ghost, lists keep ids. */
import { createAsyncThunk, createSlice } from "@reduxjs/toolkit";
import { apiQueryString } from "@/lib/ghostQuery";
import { tr, type Locale } from "@/lib/i18n";
import type { CatalogStats, Ghost, GhostPage, GhostQuery } from "@/lib/types";
import { ApiError, getCatalogStats, getGhost, getGhostPage, getGhostsByIds } from "@/services/ghostService";

export const FRESH_MS = 60_000;

export type Status = "idle" | "loading" | "succeeded" | "failed";

interface DetailEntry {
  status: Status;
  error: string | null;
  notFound: boolean;
  requestId: string;
}

interface GhostsState {
  byId: Record<number, Ghost>;
  list: {
    ids: number[];
    total: number;
    page: number;
    totalPages: number;
    /** Query string of the latest request. */
    key: string | null;
    status: Status;
    error: string | null;
    requestId: string;
    /** 0 while the stored ids do not belong to `key`. */
    loadedAt: number;
    /** Grows on cache invalidation, so the visible list is requested again. */
    epoch: number;
  };
  details: Record<number, DetailEntry>;
  batch: { status: Status; error: string | null };
  stats: { data: CatalogStats | null; status: Status; error: string | null };
}

const initialState: GhostsState = {
  byId: {},
  list: { ids: [], total: 0, page: 1, totalPages: 1, key: null, status: "idle", error: null, requestId: "", loadedAt: 0, epoch: 0 },
  details: {},
  batch: { status: "idle", error: null },
  stats: { data: null, status: "idle", error: null },
};

type Config = { state: { ghosts: GhostsState } };

export const fetchGhostPage = createAsyncThunk<
  GhostPage,
  { query: GhostQuery; locale: Locale; force?: boolean },
  Config
>(
  "ghosts/fetchPage",
  ({ query, locale }, { signal }) => getGhostPage(query, locale, signal),
  {
    // No second request for an unchanged query whose answer is still fresh.
    // A loading query is not skipped: its request may have just been aborted.
    condition: ({ query, locale, force }, { getState }) => {
      const { list } = getState().ghosts;
      if (force || list.key !== apiQueryString(query, locale)) return true;
      return !(list.status === "succeeded" && Date.now() - list.loadedAt < FRESH_MS);
    },
  },
);

export const fetchGhost = createAsyncThunk<Ghost, { id: number; force?: boolean }, Config & { rejectValue: 404 }>(
  "ghosts/fetchOne",
  async ({ id }, { signal, rejectWithValue }) => {
    try {
      return await getGhost(id, signal);
    } catch (error) {
      if (error instanceof ApiError && error.status === 404) return rejectWithValue(404);
      throw error;
    }
  },
  {
    // The catalog never changes, so a successfully loaded ghost is not requested again.
    condition: ({ id, force }, { getState }) =>
      force === true || getState().ghosts.details[id]?.status !== "succeeded",
  },
);

export const fetchMissingGhosts = createAsyncThunk<Ghost[], number[], Config>(
  "ghosts/fetchMany",
  (ids, { getState, signal }) => {
    const { byId } = getState().ghosts;
    return getGhostsByIds(ids.filter((id) => !byId[id]), signal);
  },
  { condition: (ids, { getState }) => ids.some((id) => !getState().ghosts.byId[id]) },
);

export const fetchCatalogStats = createAsyncThunk<CatalogStats, void, Config>(
  "ghosts/fetchStats",
  (_, { signal }) => getCatalogStats(signal),
  { condition: (_, { getState }) => !["loading", "succeeded"].includes(getState().ghosts.stats.status) },
);

function remember(state: GhostsState, ghosts: Ghost[]) {
  for (const ghost of ghosts) state.byId[ghost.id] = ghost;
}

const ghostsSlice = createSlice({
  name: "ghosts",
  initialState,
  reducers: {
    /** Cache invalidation: after reconnect the visible list is requested again. */
    reconnected(state) {
      state.list.loadedAt = 0;
      state.list.epoch += 1;
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(fetchGhostPage.pending, (state, { meta }) => {
        const key = apiQueryString(meta.arg.query, meta.arg.locale);
        // Old results stay visible, but they no longer count as this query.
        if (state.list.key !== key) state.list.loadedAt = 0;
        Object.assign(state.list, { key, status: "loading", error: null, requestId: meta.requestId });
      })
      .addCase(fetchGhostPage.fulfilled, (state, { meta, payload }) => {
        // A late answer of an older request is ignored.
        if (state.list.requestId !== meta.requestId) return;
        remember(state, payload.items);
        Object.assign(state.list, {
          ids: payload.items.map((ghost) => ghost.id),
          total: payload.total,
          page: payload.page,
          totalPages: payload.totalPages,
          status: "succeeded",
          loadedAt: Date.now(),
        });
      })
      .addCase(fetchGhostPage.rejected, (state, { meta, error }) => {
        if (state.list.requestId !== meta.requestId) return;
        if (meta.aborted) {
          state.list.status = "idle";
          return;
        }
        state.list.status = "failed";
        state.list.error = error.message ?? tr("Could not load the list.", "Не удалось загрузить список.");
      })
      .addCase(fetchGhost.pending, (state, { meta }) => {
        state.details[meta.arg.id] = { status: "loading", error: null, notFound: false, requestId: meta.requestId };
      })
      .addCase(fetchGhost.fulfilled, (state, { meta, payload }) => {
        if (state.details[meta.arg.id]?.requestId !== meta.requestId) return;
        remember(state, [payload]);
        state.details[meta.arg.id].status = "succeeded";
      })
      .addCase(fetchGhost.rejected, (state, { meta, payload, error }) => {
        const entry = state.details[meta.arg.id];
        if (entry?.requestId !== meta.requestId) return;
        entry.status = meta.aborted ? "idle" : "failed";
        entry.notFound = payload === 404;
        entry.error = error.message ?? tr("Could not load the file.", "Не удалось загрузить досье.");
      })
      .addCase(fetchMissingGhosts.pending, (state) => {
        state.batch = { status: "loading", error: null };
      })
      .addCase(fetchMissingGhosts.fulfilled, (state, { payload }) => {
        remember(state, payload);
        state.batch = { status: "succeeded", error: null };
      })
      .addCase(fetchMissingGhosts.rejected, (state, { meta, error }) => {
        state.batch = meta.aborted
          ? { status: "idle", error: null }
          : { status: "failed", error: error.message ?? tr("Could not load the ghosts.", "Не удалось загрузить призраков.") };
      })
      .addCase(fetchCatalogStats.pending, (state) => {
        state.stats.status = "loading";
        state.stats.error = null;
      })
      .addCase(fetchCatalogStats.fulfilled, (state, { payload }) => {
        state.stats = { data: payload, status: "succeeded", error: null };
      })
      .addCase(fetchCatalogStats.rejected, (state, { meta, error }) => {
        state.stats.status = meta.aborted ? "idle" : "failed";
        state.stats.error = error.message ?? tr("Could not load the statistics.", "Не удалось загрузить статистику.");
      });
  },
});

export const { reconnected } = ghostsSlice.actions;
export default ghostsSlice.reducer;
