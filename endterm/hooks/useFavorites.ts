"use client";

import { useCallback, useMemo, useSyncExternalStore } from "react";
import { useAuth } from "@/context/AuthContext";
import { toggleFavorite } from "@/lib/agencyRules";
import { changeAgency } from "@/lib/store/slices/workspaceSlice";
import { useAppDispatch, useAppSelector } from "@/lib/store/store";
import { getGuestFavorites, getServerFavorites, setGuestFavorites, subscribeGuest } from "@/services/guestStorage";

/**
 * Favorites with one interface for both kinds of visitors:
 * guests keep them in the browser, signed-in users in Firestore.
 */
export function useFavorites() {
  const { user } = useAuth();
  const dispatch = useAppDispatch();
  const saved = useAppSelector((state) => state.workspace.agency?.favorites);
  const guest = useSyncExternalStore(subscribeGuest, getGuestFavorites, getServerFavorites);

  const ids = useMemo(() => (user ? (saved ?? []) : guest), [user, saved, guest]);
  const lookup = useMemo(() => new Set(ids), [ids]);
  const ready = !user || saved !== undefined;

  const isFavorite = useCallback((id: number) => lookup.has(id), [lookup]);

  const toggle = useCallback(
    async (ghostId: number) => {
      if (user) {
        await dispatch(changeAgency((agency) => toggleFavorite(agency, ghostId))).unwrap();
      } else {
        const current = getGuestFavorites();
        setGuestFavorites(
          current.includes(ghostId) ? current.filter((id) => id !== ghostId) : [...current, ghostId],
        );
      }
    },
    [user, dispatch],
  );

  return { ids, isFavorite, toggle, ready };
}
