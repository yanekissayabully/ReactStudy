import type { Metadata } from "next";
import { PlaceForm } from "@/views/lazyViews";

export const metadata: Metadata = { title: "New place" };

export default function Page() {
  return <PlaceForm />;
}
