/** The signed-in user's private data: agency, places and night history. */
import { createAction, createAsyncThunk, createSlice } from "@reduxjs/toolkit";
import { tr } from "@/lib/i18n";
import type { Agency, Ghost, Night, Place, PlaceInput } from "@/lib/types";
import * as service from "@/services/agencyService";
import { getGuestFavorites, setGuestFavorites } from "@/services/guestStorage";
import type { Status } from "./ghostsSlice";

interface WorkspaceState {
  ownerId: string | null;
  status: Status;
  /** Latest load request: answers of older ones are ignored. */
  loadId: string;
  error: string | null;
  agency: Agency | null;
  places: Place[];
  nights: Night[];
}

const initialState: WorkspaceState = {
  ownerId: null,
  status: "idle",
  loadId: "",
  error: null,
  agency: null,
  places: [],
  nights: [],
};

/** Fired on login and logout. Clears the previous user's data immediately. */
export const sessionChanged = createAction<string | null>("session/changed");

type Config = { state: { workspace: WorkspaceState } };

function ownerOf(state: { workspace: WorkspaceState }): string {
  const { ownerId } = state.workspace;
  if (!ownerId) throw new Error(tr("Sign in first.", "Сначала войдите в аккаунт."));
  return ownerId;
}

export const loadWorkspace = createAsyncThunk<
  { uid: string; agency: Agency; places: Place[]; nights: Night[] },
  void,
  Config
>(
  "workspace/load",
  async (_, { getState }) => {
    const uid = ownerOf(getState());
    const guest = getGuestFavorites();
    const [agency, places, nights] = await Promise.all([
      service.openAgency(uid, guest),
      service.listPlaces(uid),
      service.listNights(uid),
    ]);
    // Guest data is removed only after the account really contains it.
    if (guest.length > 0 && guest.every((id) => agency.favorites.includes(id))) setGuestFavorites([]);
    return { uid, agency, places, nights };
  },
  { condition: (_, { getState }) => getState().workspace.status !== "loading" },
);

export const changeAgency = createAsyncThunk<
  { uid: string; agency: Agency },
  (agency: Agency) => Agency,
  Config
>("workspace/changeAgency", async (change, { getState }) => {
  const uid = ownerOf(getState());
  return { uid, agency: await service.changeAgency(uid, change) };
});

export const savePlace = createAsyncThunk<{ uid: string; place: Place }, { id?: string; input: PlaceInput }, Config>(
  "workspace/savePlace",
  async ({ id, input }, { getState }) => {
    const uid = ownerOf(getState());
    if (!id) return { uid, place: await service.createPlace(uid, input) };
    const current = getState().workspace.places.find((place) => place.id === id);
    if (!current) throw new Error(tr("Place not found.", "Объект не найден."));
    return { uid, place: await service.updatePlace(uid, current, input) };
  },
);

export const removePlace = createAsyncThunk<{ uid: string; id: string }, string, Config>(
  "workspace/removePlace",
  async (id, { getState }) => {
    const uid = ownerOf(getState());
    await service.deletePlace(uid, id);
    return { uid, id };
  },
);

export const runNight = createAsyncThunk<
  service.NightReceipt & { uid: string },
  { placeId: string; ghosts: Ghost[] },
  Config
>("workspace/runNight", async ({ placeId, ghosts }, { getState }) => {
  const uid = ownerOf(getState());
  return { uid, ...(await service.runNight(uid, placeId, ghosts)) };
});

export const removeNight = createAsyncThunk<{ uid: string; id: string }, string, Config>(
  "workspace/removeNight",
  async (id, { getState }) => {
    const uid = ownerOf(getState());
    await service.deleteNight(uid, id);
    return { uid, id };
  },
);

const workspaceSlice = createSlice({
  name: "workspace",
  initialState,
  reducers: {},
  extraReducers: (builder) => {
    // Every fulfilled handler checks the owner: an answer that arrives after
    // logout or account switch must not leak into the new session.
    builder
      .addCase(sessionChanged, (state, { payload }) =>
        state.ownerId === payload ? state : { ...initialState, ownerId: payload },
      )
      .addCase(loadWorkspace.pending, (state, { meta }) => {
        state.loadId = meta.requestId;
        state.status = "loading";
        state.error = null;
      })
      .addCase(loadWorkspace.fulfilled, (state, { payload }) => {
        if (payload.uid !== state.ownerId) return;
        const { agency, places, nights } = payload;
        Object.assign(state, { agency, places, nights, status: "succeeded" });
      })
      .addCase(loadWorkspace.rejected, (state, { meta, error }) => {
        if (meta.requestId !== state.loadId) return;
        state.status = "failed";
        state.error = error.message ?? tr("Could not load the agency data.", "Не удалось загрузить данные агентства.");
      })
      .addCase(changeAgency.fulfilled, (state, { payload }) => {
        if (payload.uid === state.ownerId) state.agency = payload.agency;
      })
      .addCase(savePlace.fulfilled, (state, { payload }) => {
        if (payload.uid !== state.ownerId) return;
        const index = state.places.findIndex((place) => place.id === payload.place.id);
        if (index >= 0) state.places[index] = payload.place;
        else state.places.unshift(payload.place);
      })
      .addCase(removePlace.fulfilled, (state, { payload }) => {
        if (payload.uid === state.ownerId) state.places = state.places.filter((p) => p.id !== payload.id);
      })
      .addCase(runNight.fulfilled, (state, { payload }) => {
        if (payload.uid !== state.ownerId) return;
        state.agency = payload.agency;
        state.places = state.places.map((p) => (p.id === payload.place.id ? payload.place : p));
        state.nights.unshift(payload.night);
      })
      .addCase(removeNight.fulfilled, (state, { payload }) => {
        if (payload.uid === state.ownerId) state.nights = state.nights.filter((n) => n.id !== payload.id);
      });
  },
});

export default workspaceSlice.reducer;
