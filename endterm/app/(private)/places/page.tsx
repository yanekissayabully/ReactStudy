import type { Metadata } from "next";
import { Places } from "@/views/lazyViews";

export const metadata: Metadata = { title: "My places" };

export default function Page() {
  return <Places />;
}
