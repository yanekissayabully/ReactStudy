import type { ReactNode } from "react";
import { ProtectedRoute } from "@/components/layout/ProtectedRoute";

/** Shared layout of every page that needs an account. */
export default function PrivateLayout({ children }: { children: ReactNode }) {
  return <ProtectedRoute>{children}</ProtectedRoute>;
}
