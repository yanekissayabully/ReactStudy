import type { Metadata } from "next";
import { NotFoundState } from "@/components/ui/NotFoundState";

export const metadata: Metadata = { title: "404" };

export default function NotFound() {
  return <NotFoundState />;
}
