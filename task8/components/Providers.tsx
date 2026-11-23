"use client";

import { useEffect, useState, type ReactNode } from "react";
import { Provider } from "react-redux";
import { AuthProvider } from "@/context/AuthContext";
import { makeStore } from "@/lib/store/store";
import { refreshAfterReconnect } from "@/lib/store/thunks/itemsThunks";

export default function Providers({ children }: { children: ReactNode }) {
  const [store] = useState(makeStore);

  useEffect(() => {
    const onOnline = () => void store.dispatch(refreshAfterReconnect());
    window.addEventListener("online", onOnline);
    return () => window.removeEventListener("online", onOnline);
  }, [store]);

  return (
    <Provider store={store}>
      <AuthProvider>{children}</AuthProvider>
    </Provider>
  );
}
