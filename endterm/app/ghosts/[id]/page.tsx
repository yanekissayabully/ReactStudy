import type { Metadata } from "next";
import { GhostDetails } from "@/views/lazyViews";

export const metadata: Metadata = { title: "Ghost file" };

export default async function Page({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  return <GhostDetails id={/^\d+$/.test(id) ? Number(id) : 0} />;
}
