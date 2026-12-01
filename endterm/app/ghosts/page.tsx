import type { Metadata } from "next";
import { Ghosts } from "@/views/lazyViews";

export const metadata: Metadata = { title: "Ghost catalog" };

export default function Page() {
  return <Ghosts />;
}
