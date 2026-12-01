import type { Metadata } from "next";
import { NightReport } from "@/views/lazyViews";

export const metadata: Metadata = { title: "Night report" };

export default async function Page({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  return <NightReport id={id} />;
}
