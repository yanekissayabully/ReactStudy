import type { Metadata } from "next";
import { Dashboard } from "@/views/lazyViews";

export const metadata: Metadata = { title: "Dashboard" };

export default function Page() {
  return <Dashboard />;
}
