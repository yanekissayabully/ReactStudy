import type { Metadata } from "next";
import OfflineView from "@/components/views/OfflineView";

export const metadata: Metadata = { title: "Offline" };

export default function OfflinePage() {
  return <OfflineView />;
}
