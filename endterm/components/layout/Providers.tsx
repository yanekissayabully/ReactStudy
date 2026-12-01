"use client";

import { useEffect, useState, type ReactNode } from "react";
import { Provider } from "react-redux";
import { AuthProvider, useAuth } from "@/context/AuthContext";
import { useLocale, useLocaleReady } from "@/hooks/useLocale";
import { preferredLocale, setLocale } from "@/lib/i18n";
import { getStoredLocale } from "@/services/guestStorage";
import { reconnected } from "@/lib/store/slices/ghostsSlice";
import { loadWorkspace, sessionChanged } from "@/lib/store/slices/workspaceSlice";
import { makeStore, useAppDispatch } from "@/lib/store/store";

/** Keeps the store in step with the signed-in user and the connection. */
function SessionSync() {
  const { user, loading } = useAuth();
  const dispatch = useAppDispatch();
  const uid = user?.uid ?? null;

  useEffect(() => {
    if (loading) return;
    dispatch(sessionChanged(uid));
    if (uid) void dispatch(loadWorkspace());
  }, [uid, loading, dispatch]);

  useEffect(() => {
    // Cache invalidation: data shown while offline may be old.
    const refresh = () => {
      dispatch(reconnected());
      if (uid) void dispatch(loadWorkspace());
    };
    window.addEventListener("online", refresh);
    return () => window.removeEventListener("online", refresh);
  }, [uid, dispatch]);

  return null;
}

/** Applies the saved or browser language after the first render. */
function LocaleSync() {
  const locale = useLocale();
  const ready = useLocaleReady();

  useEffect(() => {
    setLocale(preferredLocale(getStoredLocale(), navigator.language));
  }, []);

  useEffect(() => {
    if (ready) document.documentElement.lang = locale;
  }, [locale, ready]);

  return null;
}

export function Providers({ children }: { children: ReactNode }) {
  const [store] = useState(makeStore);

  return (
    <Provider store={store}>
      <LocaleSync />
      <AuthProvider>
        <SessionSync />
        {children}
      </AuthProvider>
    </Provider>
  );
}
