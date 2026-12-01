"use client";

import { usePathname, useRouter } from "next/navigation";
import { useEffect, type ReactNode } from "react";
import { useAuth } from "@/context/AuthContext";
import { useT } from "@/hooks/useLocale";
import { useWorkspace } from "@/hooks/useWorkspace";
import { ErrorState, Loading } from "../ui/State";

/**
 * Redirects guests to Login and waits for the user's data. The data itself is
 * protected by Firestore security rules, not by this component.
 */
export function ProtectedRoute({ children }: { children: ReactNode }) {
  const { user, loading } = useAuth();
  const { ownerId, ready, status, error, retry } = useWorkspace();
  const router = useRouter();
  const t = useT();
  const pathname = usePathname();

  useEffect(() => {
    if (!loading && !user) {
      // Keep the query string, so "/night?place=..." survives the login.
      const next = `${pathname}${window.location.search}`;
      router.replace(`/login?next=${encodeURIComponent(next)}`);
    }
  }, [loading, user, router, pathname]);

  if (loading || !user) return <Loading label={t("Checking your session…", "Проверяем сессию…")} />;
  if (ownerId === user.uid && ready) return <>{children}</>;
  if (status === "failed" && error) return <ErrorState message={error} onRetry={retry} />;
  return <Loading label={t("Opening the agency vault…", "Открываем сейф агентства…")} />;
}
