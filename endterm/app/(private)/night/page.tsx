import type { Metadata } from "next";
import { Night } from "@/views/lazyViews";

export const metadata: Metadata = { title: "Night of horror" };

export default function Page() {
  return <Night />;
}
