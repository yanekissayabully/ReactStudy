import type { Metadata } from "next";
import { PlaceForm } from "@/views/lazyViews";

export const metadata: Metadata = { title: "Edit place" };

export default async function Page({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  return <PlaceForm id={id} />;
}
